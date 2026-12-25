/**
 * tests/corrections-regression.test.js
 * Regressão das correções das Etapas 2–5 do RELATORIO_TECNICO_CORRECOES.md:
 * - Parser PIX EMVCo TLV + CRC16
 * - Parsers OFX/CSV (números BR/US, aspas RFC 4180, D/C, datas inválidas)
 * - Merge de duplicatas (guard is_deleted + efeito de saldo)
 * - Sync (timestamps ISO/SQLite + não sobrescrever balance)
 * - Forecast preditivo (sem dupla contagem de recorrência já gerada)
 * - Conciliação OFX (atualiza saldo ao quitar pendente)
 * - Criptografia AES-256-GCM de agência/conta
 * - Backup WAL-safe e validação de integridade no restore
 * - Exportação Excel (valor líquido + rótulo Transferência)
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');

const AppDatabase = require('../../src/database/db');
const { computeEmvCrc16, parsePixPayload } = require('../../src/renderer/features/scanner/nfce-parser');
const { parseOfx, parseMonetaryNumber } = require('../../src/database/importers/ofxParser');
const { parseCsv } = require('../../src/database/importers/csvParser');
const { exportDatabaseBackup, restoreDatabaseBackup } = require('../../src/domains/backup/backup-manager');
const { exportFinancialWorkbook } = require('../../src/domains/exports/excel-exporter');
const { validateRpcArgs } = require('../../src/server/rpc-validators');
const logger = require('../../src/server/logger');
const { createRpcRegistry } = require('../../src/server/rpc-registry');

function buildEmvField(tag, value) {
  return `${tag}${String(value.length).padStart(2, '0')}${value}`;
}

describe('Regressão das Correções Técnicas (Etapas 2-5)', () => {
  const tempDbPath = path.join(__dirname, '..', '..', 'scratch', `test-corrections-${Date.now()}.db`);
  let db;
  let userId;
  let familyId;
  let accId;
  let accId2;

  before(() => {
    const scratchDir = path.join(__dirname, '..', '..', 'scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
    db = new AppDatabase(tempDbPath);
    db.initialize();

    userId = db.register({
      name: 'Carlos Teste',
      username: 'carlos_corr',
      password: 'Password123!',
      familyName: 'Familia Correcoes',
    }).userId;
    familyId = db.getUserById(userId).family_id;

    accId = db.createAccount({
      user_id: userId,
      name: 'Conta Principal',
      type: 'checking',
      bank: 'nubank',
      balance: 1000,
      agency: '0001',
      account_number: '123456-7',
    }).id;

    accId2 = db.createAccount({
      user_id: userId,
      name: 'Poupança',
      type: 'savings',
      bank: 'itau',
      balance: 500,
    }).id;
  });

  after(() => {
    try {
      if (db && db.db) db.db.close();
      for (const suffix of ['', '-wal', '-shm']) {
        if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
      }
    } catch (_) {}
  });

  test('PIX EMVCo TLV + CRC16 decodifica corretamente nome com números e valida CRC', () => {
    const mai = buildEmvField('00', 'br.gov.bcb.pix') + buildEmvField('01', 'chave@teste.com');
    const addData = buildEmvField('05', 'TXID9988');
    const body =
      buildEmvField('00', '01') +
      buildEmvField('26', mai) +
      buildEmvField('52', '0000') +
      buildEmvField('53', '986') +
      buildEmvField('54', '149.90') +
      buildEmvField('58', 'BR') +
      buildEmvField('59', 'LOJA 24H LTDA') +
      buildEmvField('60', 'PORTO ALEGRE') +
      buildEmvField('62', addData) +
      '6304';
    const crc = computeEmvCrc16(body);
    const full = body + crc;

    const parsed = parsePixPayload(full);
    assert.ok(parsed);
    assert.strictEqual(parsed.isPix, true);
    assert.strictEqual(parsed.amount, 149.9);
    assert.strictEqual(parsed.receiver, 'LOJA 24H LTDA');
    assert.strictEqual(parsed.city, 'PORTO ALEGRE');
    assert.strictEqual(parsed.txid, 'TXID9988');
    assert.strictEqual(parsed.crcValid, true);

    // CRC divergente = código adulterado/truncado: rejeitado (Etapa 2.4)
    assert.strictEqual(parsePixPayload(body + '0000'), null);
  });

  test('parseMonetaryNumber, parseOfx e parseCsv suportam BR/US, aspas RFC 4180, D/C e rejeitam datas inválidas', () => {
    assert.strictEqual(parseMonetaryNumber('1.250,50'), 1250.5);
    assert.strictEqual(parseMonetaryNumber('-1.250,50'), -1250.5);
    assert.strictEqual(parseMonetaryNumber('1,250.50'), 1250.5);
    assert.strictEqual(parseMonetaryNumber('R$ 89,90D'), -89.9);
    assert.strictEqual(parseMonetaryNumber('(45,25)'), -45.25);

    const ofx = `
      <OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>
        <STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20260410<TRNAMT>-1.250,50<FITID>FIT-1<MEMO>Mercado</STMTTRN>
        <STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20260231<TRNAMT>-10.00<FITID>FIT-BAD<MEMO>Data invalida</STMTTRN>
      </BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>
    `;
    const ofxRes = parseOfx(ofx);
    assert.strictEqual(ofxRes.totalTransactions, 1);
    assert.strictEqual(ofxRes.transactions[0].amount, 1250.5);
    assert.strictEqual(ofxRes.transactions[0].type, 'expense');
    assert.strictEqual(ofxRes.transactions[0].date, '2026-04-10');

    const csv = [
      'Data,Descrição,Valor,D/C',
      '10/04/2026,"Mercado, Bom Preço","1.250,50",D',
      '11/04/2026,"Salário ""Abril""",5000.00,C',
      '99/99/2026,"Linha Invalida",100.00,D',
    ].join('\n');
    const csvRes = parseCsv(csv);
    assert.strictEqual(csvRes.totalTransactions, 2);
    assert.strictEqual(csvRes.transactions[0].description, 'Mercado, Bom Preço');
    assert.strictEqual(csvRes.transactions[0].type, 'expense');
    assert.strictEqual(csvRes.transactions[0].amount, 1250.5);
    assert.strictEqual(csvRes.transactions[1].description, 'Salário "Abril"');
    assert.strictEqual(csvRes.transactions[1].type, 'income');
    assert.strictEqual(csvRes.transactions[1].amount, 5000);
  });

  test('agência e número da conta são criptografados no SQLite e descriptografados em getAccounts', () => {
    const raw = db.db.prepare('SELECT agency, account_number FROM accounts WHERE id = ?').get(accId);
    assert.notStrictEqual(raw.agency, '0001', 'agency deve estar criptografada em repouso');
    assert.notStrictEqual(raw.account_number, '123456-7', 'account_number deve estar criptografada em repouso');

    const accounts = db.getAccounts(userId);
    const acc = accounts.find(a => a.id === accId);
    assert.strictEqual(acc.agency, '0001');
    assert.strictEqual(acc.account_number, '123456-7');
  });

  test('mergeDuplicateTransactions bloqueia já deletado e preserva saldo ao promover primário pendente', () => {
    const beforeBal = db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(accId).balance;
    const p = db.createTransaction({
      user_id: userId, account_id: accId, type: 'expense', amount: 100,
      description: 'Compra A', date: '2026-04-10', is_paid: 0,
    });
    const d = db.createTransaction({
      user_id: userId, account_id: accId, type: 'expense', amount: 100,
      description: 'Compra A dup', date: '2026-04-10', is_paid: 1,
    });
    const midBal = db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(accId).balance;
    assert.strictEqual(midBal, beforeBal - 100);

    const res = db.mergeDuplicateTransactions({ primaryTxId: p.id, duplicateTxId: d.id, userId });
    assert.strictEqual(res.success, true);

    const afterBal = db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(accId).balance;
    assert.strictEqual(afterBal, beforeBal - 100, 'Saldo deve refletir exatamente 1 pagamento após merge');

    // Segunda tentativa deve ser rejeitada
    const retry = db.mergeDuplicateTransactions({ primaryTxId: p.id, duplicateTxId: d.id, userId });
    assert.strictEqual(retry.success, false);
  });

  test('syncPushPull não sobrescreve balance de conta existente', () => {
    const syncId = 'acc-sync-balance-test';
    db.db.prepare("UPDATE accounts SET sync_id = ?, updated_at = '2026-01-01 00:00:00' WHERE id = ?").run(syncId, accId);
    const currentBal = db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(accId).balance;

    const res = db.syncPushPull({
      familyId,
      userId,
      changes: {
        accounts: [{
          sync_id: syncId,
          user_id: userId,
          name: 'Conta Principal Renomeada',
          type: 'checking',
          balance: 999999,
          updated_at: '2026-12-01T12:00:00.000Z',
        }],
      },
    });
    assert.strictEqual(res.applied.accounts, 1);
    const updated = db.db.prepare('SELECT name, balance FROM accounts WHERE id = ?').get(accId);
    assert.strictEqual(updated.name, 'Conta Principal Renomeada');
    assert.strictEqual(updated.balance, currentBal, 'Sync não pode sobrescrever balance existente');
  });

  test('executeReconciliation atualiza saldo ao conciliar lançamento pendente como pago', () => {
    const beforeBal = db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(accId).balance;
    const tx = db.createTransaction({
      user_id: userId, account_id: accId, type: 'expense', amount: 75,
      description: 'Energia Pendente', date: '2026-04-12', is_paid: 0,
    });

    const res = db.executeReconciliation({
      accountId: accId,
      userId,
      reconciliations: [{ action: 'match', candidateId: tx.id, date: '2026-04-12', fitid: 'OFX-75' }],
    });
    assert.strictEqual(res.success, true);
    const afterBal = db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(accId).balance;
    assert.strictEqual(afterBal, beforeBal - 75);
  });

  test('getPredictiveCashflowForecast não duplica recorrência já materializada no mês', () => {
    const today = new Date();
    const targetDay = today.getDate();
    const rec = db.createRecurringItem({
      user_id: userId, account_id: accId, type: 'expense', amount: 200,
      name: 'Internet Fibra', due_day: targetDay,
    });
    db.generateMonthlyRecurrences(today.getMonth() + 1, today.getFullYear());

    const forecast = db.getPredictiveCashflowForecast({ userId, days: 7 });
    const day0 = forecast.timeline[0];
    // Deve contabilizar 200 (da transação pendente), nunca 400 (transação + recorrência)
    assert.strictEqual(day0.dailyExpense, 200);
    // Limpa para não afetar outros testes
    db.db.prepare('DELETE FROM transactions WHERE recurring_item_id = ?').run(rec.id);
    db.db.prepare('DELETE FROM recurring_items WHERE id = ?').run(rec.id);
  });

  test('exportFinancialWorkbook usa valor líquido (multa/desconto) e rotula transferências corretamente', async () => {
    db.createTransaction({
      user_id: userId, account_id: accId, type: 'expense', amount: 100,
      penalty_amount: 10, discount_amount: 5, description: 'Boleto c/ multa',
      date: '2026-06-15', is_paid: 1,
    });
    db.transferBetweenAccounts({
      from_account_id: accId, to_account_id: accId2, amount: 250,
      date: '2026-06-16', description: 'Transf Poupança', user_id: userId,
    });

    const res = await exportFinancialWorkbook(db, { userId, month: 6, year: 2026, type: 'monthly' });
    assert.strictEqual(res.success, true);

    const wb = XLSX.read(Buffer.from(res.content, 'base64'), { type: 'buffer' });
    const rows = XLSX.utils.sheet_to_json(wb.Sheets['Lançamentos']);
    const boleto = rows.find(r => r['Descrição'] === 'Boleto c/ multa');
    const transf = rows.find(r => r['Descrição'] === 'Transf Poupança');
    assert.strictEqual(boleto['Valor (R$)'], 105);
    assert.strictEqual(transf['Tipo'], 'Transferência');
  });

  test('exportDatabaseBackup gera snapshot WAL válido e restoreDatabaseBackup rejeita arquivo corrompido', async () => {
    const exp = await exportDatabaseBackup(db);
    assert.strictEqual(exp.success, true);
    assert.ok(Buffer.from(exp.fileData, 'base64').subarray(0, 15).toString('utf8').startsWith('SQLite format 3'));

    // Buffer com cabeçalho SQLite mas corpo corrompido deve ser rejeitado sem fechar o banco
    const fakeCorrupt = Buffer.concat([Buffer.from('SQLite format 3\0'), Buffer.alloc(1024, 0xFF)]);
    const badRestore = await restoreDatabaseBackup(db, { fileData: fakeCorrupt.toString('base64') });
    assert.strictEqual(badRestore.success, false);
    // Banco ativo continua operacional
    assert.ok(db.getUserById(userId));
  });

  test('view active_transactions oculta lançamentos com is_deleted=1', () => {
    const t = db.createTransaction({
      user_id: userId, account_id: accId, type: 'expense', amount: 42,
      description: 'Tx Para Deletar', date: '2026-07-01', is_paid: 0,
    });
    assert.ok(db.db.prepare('SELECT 1 FROM active_transactions WHERE id = ?').get(t.id));
    db.db.prepare('UPDATE transactions SET is_deleted = 1 WHERE id = ?').run(t.id);
    assert.strictEqual(db.db.prepare('SELECT 1 FROM active_transactions WHERE id = ?').get(t.id), undefined);
  });

  test('validateRpcArgs rejeita payloads inválidos antes de chegar ao handler', () => {
    assert.ok(validateRpcArgs('auth:login', 'nao-array'));
    assert.ok(validateRpcArgs('auth:login', [{ username: '' }]));
    assert.strictEqual(validateRpcArgs('auth:login', [{ username: 'ana', password: '123' }]), null);
    assert.ok(validateRpcArgs('transactions:create', [{ user_id: userId, amount: -10, date: '2026-01-01' }]));
    assert.ok(validateRpcArgs('transactions:create', [{ user_id: userId, amount: 10, date: 'invalida' }]));
    assert.strictEqual(validateRpcArgs('transactions:create', [{ user_id: userId, amount: 10, date: '2026-01-01' }]), null);
  });

  test('logger.redactPii remove campos sensíveis e CPFs/e-mails em texto livre', () => {
    const clean = logger.redactPii({
      cpf: '123.456.789-00',
      password: 'secret',
      agency: '0001',
      account_number: '99999-0',
      note: 'Contato joao@exemplo.com CPF 111.222.333-44',
    });
    assert.strictEqual(clean.cpf, '[REDACTED]');
    assert.strictEqual(clean.password, '[REDACTED]');
    assert.strictEqual(clean.agency, '[REDACTED]');
    assert.strictEqual(clean.account_number, '[REDACTED]');
    assert.ok(!clean.note.includes('joao@exemplo.com'));
    assert.ok(!clean.note.includes('111.222.333-44'));
  });

  test('parsePixPayload rejeita payload acima de 512 caracteres', () => {
    const huge = '000201' + '0'.repeat(520);
    assert.strictEqual(parsePixPayload(huge), null);
  });

  test('server:setLanEnabled persiste opt-in de rede local e app.html usa CSP estrita sem Google Fonts', async () => {
    const reg = createRpcRegistry(db);
    const info0 = await reg.handlers['server:getInfo']();
    assert.strictEqual(info0.lanEnabled, false);

    const set1 = await reg.handlers['server:setLanEnabled']({ enabled: true });
    assert.strictEqual(set1.success, true);
    assert.strictEqual(set1.lanEnabled, true);
    const info1 = await reg.handlers['server:getInfo']();
    assert.strictEqual(info1.lanEnabled, true);

    const html = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'renderer', 'app.html'), 'utf8');
    assert.ok(!html.includes('fonts.googleapis.com'), 'app.html não deve referenciar Google Fonts');
    assert.ok(html.includes("script-src 'self';"), 'app.html deve usar CSP estrita script-src self');
    assert.ok(!/\bonclick=/.test(html), 'app.html não deve ter onclick inline');
  });
});
