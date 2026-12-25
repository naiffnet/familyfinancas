/**
 * tests/quick-wins-regression.test.js
 * Regressão do lote de correções rápidas da revisão 2 do RELATORIO_TECNICO_CORRECOES.md:
 * 1.3 categoria conferida · 1.5 paginação da auditoria · 2.4 PIX com CRC · 2.10 links externos
 * 3.4b invoice_id na antecipação · 3.9 fatura após mesclar · 3.12 ROUND no saldo · datas locais
 * 4.8 cópia pré-restauração mantida · 5.2 máscara de dados pessoais · 5.4 perfil atual na sessão
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

const AppDatabase = require('../../src/database/db');
const { getCardBillingCycle } = require('../../src/database/core/db-core');
const { createRpcRegistry, applyArgScope } = require('../../src/server/rpc-registry');
const { computeEmvCrc16, parsePixPayload, extractInfoFromText } = require('../../src/renderer/features/scanner/nfce-parser');
const { isTrustedExternalUrl } = require('../../src/desktop/electron-security');
const { maskCpf, maskEmail, maskPhone } = require('../../src/shared/pii-mask');
const { exportDatabaseBackup, restoreDatabaseBackup } = require('../../src/domains/backup/backup-manager');

const field = (tag, value) => `${tag}${String(value.length).padStart(2, '0')}${value}`;
function buildPix({ key, amount, name, city }) {
  const mai = field('26', field('00', 'br.gov.bcb.pix') + field('01', key));
  const body = field('00', '01') + mai + field('52', '0000') + field('53', '986')
    + field('54', amount) + field('58', 'BR') + field('59', name) + field('60', city)
    + field('62', field('05', 'TX1')) + '6304';
  return body + computeEmvCrc16(body);
}

describe('Regressão do lote rápido (revisão 2)', () => {
  const tempDbPath = path.join(__dirname, '..', '..', 'scratch', `test-quick-${Date.now()}.db`);
  let db;
  let registry;
  let famA; let famB; let respA; let kidA; let userB;
  let accA; let cardA; let catB;
  let sessionA;

  const call = async (channel, session, ...args) => {
    const check = registry.ownershipChecks[channel];
    if (!check || !check(session, ...args)) return { denied: true };
    return registry.handlers[channel](...applyArgScope(registry.argScopers, channel, session, args));
  };

  before(() => {
    const scratchDir = path.join(__dirname, '..', '..', 'scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
    db = new AppDatabase(tempDbPath);
    db.initialize();
    registry = createRpcRegistry(db);

    respA = db.register({ name: 'Rita Resp', username: 'rita_quick', password: 'Password123!', familyName: 'Familia Quick A', cpf: '123.456.789-12', email: 'rita@example.com', phone: '(51) 99876-1234' }).userId;
    famA = db.getUserById(respA).family_id;
    kidA = db.register({ name: 'Leo Filho', username: 'leo_quick', password: 'Password123!', familyId: famA }).userId;
    db.db.prepare('UPDATE users SET profile_type = 3 WHERE id = ?').run(kidA);
    userB = db.register({ name: 'Otto B', username: 'otto_quick', password: 'Password123!', familyName: 'Familia Quick B' }).userId;
    famB = db.getUserById(userB).family_id;
    sessionA = { userId: respA, familyId: famA, profileType: 2, isSystemAdmin: 0 };

    accA = db.createAccount({ user_id: respA, name: 'Corrente', type: 'checking', bank: 'nubank', balance: 1000 }).id;
    cardA = db.createAccount({ user_id: respA, name: 'Cartão', type: 'credit', bank: 'nubank', balance: 0, credit_limit: 5000, closing_day: 10, due_day: 20 }).id;
    catB = db.db.prepare("INSERT INTO categories (user_id, name, type, color, icon, is_default) VALUES (?, 'Privada B', 'expense', '#000', 'x', 0)").run(userB).lastInsertRowid;
  });

  after(() => {
    try {
      if (db && db.db) db.db.close();
      const dir = path.dirname(tempDbPath);
      for (const name of fs.readdirSync(dir)) {
        if (name.startsWith(path.basename(tempDbPath))) fs.unlinkSync(path.join(dir, name));
      }
    } catch (_) {}
  });

  test('2.4 PIX: CRC inválido é rejeitado e o BR Code é achado pelo TLV no texto', () => {
    const pix = buildPix({ key: '+5554999995959', amount: '42.50', name: 'LOJA 54 59', city: 'CAXIAS' });
    const ok = parsePixPayload(pix);
    assert.ok(ok);
    assert.strictEqual(ok.amount, 42.5);
    assert.strictEqual(ok.receiver, 'LOJA 54 59');
    assert.strictEqual(parsePixPayload(pix.slice(0, -4) + '0000'), null, 'CRC errado');
    assert.strictEqual(parsePixPayload(pix.slice(0, -8)), null, 'sem CRC');

    const found = extractInfoFromText(`Pague com PIX:\n${pix}\nObrigado 000201 lixo`);
    assert.strictEqual(found.isPix, true);
    assert.strictEqual(found.pixCode, pix);
    assert.strictEqual(found.amount, 42.5);
  });

  test('2.10 só domínios confiáveis abrem sem confirmação', () => {
    assert.strictEqual(isTrustedExternalUrl('https://github.com/naiffnet/familyfinancas/releases'), true);
    assert.strictEqual(isTrustedExternalUrl('https://pag.ae/81ZdpUAX7'), true);
    assert.strictEqual(isTrustedExternalUrl('https://evil.example/?d=segredo'), false);
    assert.strictEqual(isTrustedExternalUrl('http://github.com'), false);
    assert.strictEqual(isTrustedExternalUrl('https://user:pw@github.com'), false);
    assert.strictEqual(isTrustedExternalUrl('https://github.com.evil.io'), false);
  });

  test('1.3 categoria de outra família é negada em transações, recorrências e orçamentos', () => {
    const chk = registry.ownershipChecks;
    assert.strictEqual(chk['transactions:create'](sessionA, { user_id: respA, account_id: accA, category_id: catB, amount: 1, type: 'expense' }), false);
    assert.strictEqual(chk['recurring:create'](sessionA, { user_id: respA, category_id: catB, amount: 1 }), false);
    assert.strictEqual(chk['budgets:set'](sessionA, { user_id: respA, category_id: catB, amount: 1, month: 1, year: 2027 }), false);
    const globalCat = db.db.prepare('SELECT id FROM categories WHERE user_id IS NULL LIMIT 1').get().id;
    assert.strictEqual(chk['budgets:set'](sessionA, { user_id: respA, category_id: globalCat, amount: 1, month: 1, year: 2027 }), true);
  });

  test('1.5 auditoria paginada traz a página cheia da própria família', async () => {
    for (let i = 0; i < 3; i++) db.logAudit({ userId: respA, familyId: famA, action: 'TEST_A', entityType: 'test', description: `A${i}` });
    for (let i = 0; i < 10; i++) db.logAudit({ userId: userB, familyId: famB, action: 'TEST_B', entityType: 'test', description: `B${i}` });
    const logs = await call('audit:getLogs', sessionA, { limit: 3 });
    assert.strictEqual(logs.length, 3);
    assert.ok(logs.every(l => Number(l.family_id) === Number(famA)));
  });

  test('5.4 sessão reflete o perfil atual (rebaixamento vale na hora)', () => {
    const token = db.createSession(db.getUserById(respA));
    assert.strictEqual(db.getSession(token).profileType, 2);
    db.db.prepare('UPDATE users SET profile_type = 3 WHERE id = ?').run(respA);
    assert.strictEqual(db.getSession(token).profileType, 3);
    db.db.prepare('UPDATE users SET profile_type = 2 WHERE id = ?').run(respA);
  });

  test('5.2 dados de outros membros saem mascarados, não nulos', () => {
    assert.strictEqual(maskCpf('123.456.789-12'), '***.***.***-12');
    assert.strictEqual(maskEmail('rita@example.com'), 'r***@example.com');
    assert.strictEqual(maskPhone('(51) 99876-1234'), '(**) *****-1234');
    assert.deepStrictEqual(db.exportMyData(kidA).data.family_members.map(m => m.id), [kidA], 'sem "ver tudo", só a própria pessoa');
    const before = db.getUserPermissions(kidA);
    db.updateUserPermissions({ targetUserId: kidA, can_view_all: 1 });
    const kidExport = db.exportMyData(kidA);
    db.updateUserPermissions({ ...before, targetUserId: kidA });
    const rita = kidExport.data.family_members.find(m => m.id === respA);
    assert.strictEqual(rita.cpf, '***.***.***-12');
    assert.strictEqual(rita.email, 'r***@example.com');
  });

  test('3.4b antecipar tira a parcela da fatura antiga e recalcula as duas', () => {
    const cycleJun = getCardBillingCycle(10, 20, 6, 2027);
    const tx = db.createTransaction({ user_id: respA, account_id: cardA, type: 'expense', amount: 100, description: 'Parcela 3/3', date: cycleJun.end, is_paid: 0 });
    db.createTransaction({ user_id: respA, account_id: cardA, type: 'expense', amount: 50, description: 'Outra compra', date: cycleJun.end, is_paid: 0 });
    db.getCardInvoices(respA, 6, 2027);
    const invJun = db.db.prepare('SELECT id, amount FROM invoices WHERE card_account_id = ? AND month = 6 AND year = 2027').get(cardA);
    assert.strictEqual(invJun.amount, 150);

    const res = db.anticipateCardInstallments({ cardAccountId: cardA, transactionIds: [tx.id], targetMonth: 4, targetYear: 2027, discountAmount: 0, userId: respA });
    assert.ok(res.success);
    assert.strictEqual(db.db.prepare('SELECT invoice_id FROM transactions WHERE id = ?').get(tx.id).invoice_id, null);
    assert.strictEqual(db.db.prepare('SELECT amount FROM invoices WHERE id = ?').get(invJun.id).amount, 50);
  });

  test('3.9 mesclar duplicata de cartão recalcula a fatura na hora', () => {
    const cycleAug = getCardBillingCycle(10, 20, 8, 2027);
    const a = db.createTransaction({ user_id: respA, account_id: cardA, type: 'expense', amount: 30, description: 'Farmácia', date: cycleAug.end, is_paid: 0 });
    const b = db.createTransaction({ user_id: respA, account_id: cardA, type: 'expense', amount: 30, description: 'Farmácia', date: cycleAug.end, is_paid: 0 });
    db.getCardInvoices(respA, 8, 2027);
    const inv = () => db.db.prepare('SELECT amount FROM invoices WHERE card_account_id = ? AND month = 8 AND year = 2027').get(cardA).amount;
    assert.strictEqual(inv(), 60);
    assert.ok(db.mergeDuplicateTransactions({ primaryTxId: a.id, duplicateTxId: b.id, userId: respA }).success);
    assert.strictEqual(inv(), 30);
  });

  test('3.12 e datas: nenhum UPDATE de saldo sem ROUND e nenhuma data local via toISOString', () => {
    const dbDir = path.join(__dirname, '..', '..', 'src', 'database');
    const files = fs.readdirSync(dbDir, { recursive: true }).filter(f => f.endsWith('.js')).map(f => path.join(dbDir, f));
    for (const f of files) {
      const src = fs.readFileSync(f, 'utf8');
      assert.doesNotMatch(src, /balance\s*=\s*balance\s*[+-]\s*\?/, `${path.basename(f)} tem UPDATE de saldo sem ROUND`);
      assert.doesNotMatch(src, /toISOString\(\)\.(split\('T'\)\[0\]|slice\(0,\s*10\))/, `${path.basename(f)} usa toISOString para data local`);
    }
  });

  test('gráficos do dashboard não somam lançamentos de outra família', () => {
    const accB = db.createAccount({ user_id: userB, name: 'Conta B', type: 'checking', bank: 'itau', balance: 0 }).id;
    const now = new Date();
    const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    const before = db.getMonthlyChart(respA, 1)[0];
    db.createTransaction({ user_id: userB, account_id: accB, type: 'income', amount: 99999, description: 'Renda B', date: day, is_paid: 1 });
    db.createTransaction({ user_id: userB, account_id: accB, type: 'expense', amount: 77777, description: 'Gasto B', date: day, is_paid: 1, category_id: catB });
    const after = db.getMonthlyChart(respA, 1)[0];
    assert.strictEqual(after.income, before.income);
    assert.strictEqual(after.expense, before.expense);
    const cats = db.getCategoryChart(respA, now.getMonth() + 1, now.getFullYear());
    assert.ok(!cats.some(c => c.name === 'Privada B'));
  });

  test('"Resultado do mês" conta gastos por grupo, só o pago, sem juros em dobro', () => {
    const u = db.register({ name: 'Dora DRE', username: 'dora_dre', password: 'Password123!', familyName: 'Familia DRE' }).userId;
    const acc = db.createAccount({ user_id: u, name: 'Conta', type: 'checking', bank: 'nubank', balance: 0 }).id;
    const catId = name => db.db.prepare('SELECT id FROM categories WHERE user_id IS NULL AND name = ?').get(name).id;
    const now = new Date();
    const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-02`;
    db.createTransaction({ user_id: u, account_id: acc, type: 'income', amount: 1000, description: 'Salário', date: day, is_paid: 1 });
    const rent = db.createTransaction({ user_id: u, account_id: acc, type: 'expense', amount: 300, description: 'Aluguel', date: day, is_paid: 1, category_id: catId('Moradia') });
    db.db.prepare('UPDATE transactions SET penalty_amount = 10 WHERE id = ?').run(rent.id);
    db.createTransaction({ user_id: u, account_id: acc, type: 'expense', amount: 100, description: 'Cinema', date: day, is_paid: 1, category_id: catId('Lazer') });
    db.createTransaction({ user_id: u, account_id: acc, type: 'expense', amount: 500, description: 'Ainda não paga', date: day, is_paid: 0, category_id: catId('Moradia') });

    const dre = db.getPersonalDRE(u, now.getMonth() + 1, now.getFullYear());
    assert.strictEqual(dre.grossIncome, 1000);
    assert.strictEqual(dre.totalEssential, 300);
    assert.strictEqual(dre.totalLifestyle, 100);
    assert.strictEqual(dre.financialResult.net, -10);
    assert.strictEqual(dre.netResult, 590);
  });

  test('compra em 3x no cartão (lançamento rápido) gera uma parcela por mês, a pagar, cada uma na sua fatura', async () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const usedNow = () => db.getAccounts(respA, m, y).find(a => a.id === cardA).credit_used;
    const usedBefore = usedNow();
    // Mesmo payload que o lançamento rápido envia ao escolher "3x"
    const res = await call('recurring:create', sessionA, {
      user_id: respA, name: 'TV parcelada', type: 'expense', amount: 100, category_id: null,
      account_id: cardA, due_day: 5, is_priority: 0, notes: 'Compra de R$ 300,00 em 3x (lançamento rápido)',
      repeat_months: 3, start_installment: 1, competence_offset: 0,
      created_at: `${y}-${String(m).padStart(2, '0')}-01 00:00:00`, is_paid: 0,
    });
    assert.ok(res && res.success, JSON.stringify(res));
    // O limite usado do cartão sobe pelo valor TOTAL da compra (como no banco), não só pela parcela do mês
    assert.strictEqual(Math.round((usedNow() - usedBefore) * 100) / 100, 300);

    const months = [0, 1, 2, 3].map(k => { const d = new Date(y, m - 1 + k, 1); return { m: d.getMonth() + 1, y: d.getFullYear() }; });
    for (const p of months) db.generateMonthlyRecurrences(p.m, p.y);

    const parcels = db.db.prepare('SELECT description, amount, date, is_paid FROM transactions WHERE recurring_item_id = ? ORDER BY date').all(res.id);
    assert.deepStrictEqual(parcels.map(t => t.description), ['TV parcelada 1/3', 'TV parcelada 2/3', 'TV parcelada 3/3']);
    assert.ok(parcels.every(t => t.amount === 100 && t.is_paid === 0), 'todas as parcelas ficam a pagar (quem paga é a fatura)');
    assert.deepStrictEqual(parcels.map(t => t.date.slice(0, 7)), months.slice(0, 3).map(p => `${p.y}-${String(p.m).padStart(2, '0')}`));
    // Depois de os meses seguintes serem abertos (parcelas geradas), o total continua o mesmo — sem contar em dobro
    assert.strictEqual(Math.round((usedNow() - usedBefore) * 100) / 100, 300);

    // Cada parcela entra em uma fatura diferente do cartão
    const invoiceIds = db.db.prepare('SELECT DISTINCT invoice_id FROM transactions WHERE recurring_item_id = ? AND invoice_id IS NOT NULL').all(res.id);
    for (const p of months) db.getCardInvoices(respA, p.m, p.y);
    const linked = db.db.prepare('SELECT COUNT(DISTINCT invoice_id) AS n FROM transactions WHERE recurring_item_id = ? AND invoice_id IS NOT NULL').get(res.id).n;
    assert.ok(linked >= invoiceIds.length && linked === 3, `esperava 3 faturas, achei ${linked}`);
  });

  test('4.8 restaurar backup mantém a cópia do banco anterior', async () => {
    const exported = await exportDatabaseBackup(db);
    assert.ok(exported.success);
    const restored = await restoreDatabaseBackup(db, { fileData: exported.fileData });
    assert.ok(restored.success, restored.error);
    assert.ok(restored.previousCopy, 'deve informar a cópia mantida');
    assert.ok(fs.existsSync(path.join(path.dirname(tempDbPath), restored.previousCopy)));
  });
});
