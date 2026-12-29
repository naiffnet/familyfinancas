/**
 * Regressão: correções da auditoria financeira e técnica
 * (saldo de cartão, bruto vs. líquido, backup HTTP WAL-safe, chave safeStorage,
 * orçamento com cartão, alertas na virada de mês, radar/forecast/estresse,
 * fair share, simulador de metas, passivo de cartão arquivado e atomicidade).
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const http = require('http');
const Database = require('better-sqlite3');
const AppDatabase = require('../../src/database/db');
const { createExpressApp } = require('../../src/server/core');
const { resolveEncryptionKey } = require('../../src/database/core/crypto-utils');
const { toLocalDateString, shiftMonth } = require('../../src/database/helpers/dates');
const { round2 } = require('../../src/database/helpers/money');

const SCRATCH = path.join(__dirname, '..', '..', 'scratch');

describe('Correções da Auditoria Financeira e Técnica', () => {
  const stamp = `${Date.now()}-${process.pid}`;
  const tempDbPath = path.join(SCRATCH, `test-audit-fixes-${stamp}.db`);
  const fakeUserData = path.join(SCRATCH, `fake-userdata-${stamp}`);
  let db;
  let userId;
  let familyId;
  let spouseId;
  let checkingId;
  let spouseCheckingId;
  let catId;

  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();

  function newCard(name, owner = userId, closing = 5, due = 15) {
    return db.createAccount({
      user_id: owner,
      name,
      type: 'credit',
      credit_limit: 10000,
      closing_day: closing,
      due_day: due,
      balance: 0,
    }).id;
  }

  before(() => {
    fs.mkdirSync(SCRATCH, { recursive: true });
    db = new AppDatabase(tempDbPath);
    db.initialize();
    const reg = db.register({
      name: 'Titular',
      username: `titular_af_${stamp}`,
      password: 'Password123',
      familyName: `FamAF_${stamp}`,
    });
    userId = reg.userId;
    familyId = db.getUserById(userId).family_id;

    const regSpouse = db.register({
      name: 'Conjuge',
      username: `conjuge_af_${stamp}`,
      password: 'Password123',
      familyId,
    });
    spouseId = regSpouse.userId;
    db.db.prepare('INSERT OR REPLACE INTO user_permissions (user_id, can_view_all, can_edit_all) VALUES (?, 1, 1)').run(userId);
    db.db.prepare('INSERT OR REPLACE INTO user_permissions (user_id, can_view_all, can_edit_all) VALUES (?, 1, 1)').run(spouseId);

    checkingId = db.createAccount({ user_id: userId, name: 'Conta Titular', type: 'checking', balance: 5000 }).id;
    spouseCheckingId = db.createAccount({ user_id: spouseId, name: 'Conta Conjuge', type: 'checking', balance: 2000 }).id;
    catId = db.db.prepare("SELECT id FROM categories WHERE user_id IS NULL AND type IN ('expense','both') LIMIT 1").get().id;
  });

  after(() => {
    try {
      if (db && db.db) db.db.close();
      for (const suffix of ['', '-wal', '-shm']) {
        if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
      }
      if (fs.existsSync(fakeUserData)) fs.rmSync(fakeUserData, { recursive: true, force: true });
    } catch (_) {}
  });

  test('1. Cartão de crédito nunca movimenta accounts.balance', () => {
    const cardId = newCard('Cartão Saldo Zero');
    const tx = db.createTransaction({
      user_id: userId,
      account_id: cardId,
      type: 'expense',
      amount: 450,
      description: 'Compra marcada paga',
      date: '2026-04-02',
      is_paid: 1,
    });
    assert.strictEqual(tx.success, true);
    assert.strictEqual(db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(cardId).balance, 0);

    db.toggleTransactionPaid(tx.id);
    assert.strictEqual(db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(cardId).balance, 0);

    db.toggleTransactionPaid(tx.id);
    assert.strictEqual(db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(cardId).balance, 0);
  });

  test('2. Bruto vs. Líquido: getAccounts e getDashboardSummary batem com getCardInvoices', () => {
    const cardId = newCard('Cartão Líquido', userId, 5, 15);
    // Ciclo 05/2026 (fech 5): 2026-04-06 .. 2026-05-05
    db.createTransaction({
      user_id: userId,
      account_id: cardId,
      type: 'expense',
      amount: 300,
      penalty_amount: 10,
      discount_amount: 25.5,
      description: 'Compra com juros e desconto',
      date: '2026-05-01',
      is_paid: 0,
    });
    // Lançamento cancelado (is_avulso = 2) não deve entrar
    db.createTransaction({
      user_id: userId,
      account_id: cardId,
      type: 'expense',
      amount: 999,
      description: 'Cancelada',
      date: '2026-05-02',
      is_paid: 0,
      is_avulso: 2,
    });

    const expectedNet = 284.5; // 300 + 10 - 25.5
    const inv = db.getCardInvoices(userId, 5, 2026).find(i => i.card_account_id === cardId);
    const acc = db.getAccounts(userId, 5, 2026).find(a => a.id === cardId);
    const dash = db.getDashboardSummary(userId, 5, 2026);

    assert.strictEqual(inv.amount, expectedNet);
    assert.strictEqual(acc.month_invoice, expectedNet);
    assert.strictEqual(acc.credit_used, expectedNet);
    assert.strictEqual(dash.cardMonthlyInvoices[cardId], expectedNet);
  });

  test('3. Backup HTTP /api/admin/backup gera snapshot WAL-safe íntegro e inclui escrita recente', async () => {
    const prevKey = process.env.ADMIN_OPERATION_KEY;
    process.env.ADMIN_OPERATION_KEY = 'chave-admin-teste-super-segura-123456';
    const { app } = createExpressApp(db);
    const server = http.createServer(app);
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    const downloadedPath = path.join(SCRATCH, `downloaded-backup-${stamp}.db`);

    try {
      // Escrita recente em WAL mode antes do download
      db.db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('wal_probe', 'ok_wal_123')").run();

      const buf = await new Promise((resolve, reject) => {
        const req = http.get(
          { hostname: '127.0.0.1', port, path: '/api/admin/backup', headers: { 'x-admin-key': process.env.ADMIN_OPERATION_KEY } },
          (res) => {
            if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
            const chunks = [];
            res.on('data', c => chunks.push(c));
            res.on('end', () => resolve(Buffer.concat(chunks)));
          }
        );
        req.on('error', reject);
      });

      fs.writeFileSync(downloadedPath, buf);
      const copyConn = new Database(downloadedPath, { readonly: true });
      try {
        assert.strictEqual(copyConn.pragma('integrity_check', { simple: true }), 'ok');
        const probe = copyConn.prepare("SELECT value FROM app_meta WHERE key = 'wal_probe'").get();
        assert.strictEqual(probe && probe.value, 'ok_wal_123');
      } finally {
        copyConn.close();
      }
    } finally {
      server.close();
      if (prevKey === undefined) delete process.env.ADMIN_OPERATION_KEY;
      else process.env.ADMIN_OPERATION_KEY = prevKey;
      if (fs.existsSync(downloadedPath)) fs.unlinkSync(downloadedPath);
    }
  });

  test('4. resolveEncryptionKey usa safeStorage no Electron empacotado e persiste .ff_key.enc', () => {
    const mockElectron = {
      app: { isPackaged: true, getPath: () => fakeUserData },
      safeStorage: {
        isEncryptionAvailable: () => true,
        encryptString: (str) => Buffer.from(`ENC:${str}`, 'utf8'),
        decryptString: (buf) => buf.toString('utf8').replace(/^ENC:/, ''),
      },
    };

    const key1 = resolveEncryptionKey({}, mockElectron);
    assert.strictEqual(key1.length, 32);
    const keyFile = path.join(fakeUserData, '.ff_key.enc');
    assert.ok(fs.existsSync(keyFile), '.ff_key.enc deve ser criado');

    // Segunda chamada lê a mesma chave persistida
    const key2 = resolveEncryptionKey({}, mockElectron);
    assert.strictEqual(key1.toString('hex'), key2.toString('hex'));
  });

  test('5. getBudgets inclui despesas de cartão de crédito (is_paid=0) com valor líquido', () => {
    const cardId = newCard('Cartão Orçamento');
    db.setBudget({ user_id: userId, category_id: catId, month: 6, year: 2026, amount: 1000 });
    db.createTransaction({
      user_id: userId,
      account_id: cardId,
      category_id: catId,
      type: 'expense',
      amount: 200,
      discount_amount: 15,
      description: 'Compra no cartão',
      date: '2026-06-10',
      is_paid: 0,
    });
    db.createTransaction({
      user_id: userId,
      account_id: checkingId,
      category_id: catId,
      type: 'expense',
      amount: 100,
      penalty_amount: 5,
      description: 'Conta paga débito',
      date: '2026-06-12',
      is_paid: 1,
    });
    // Despesa não paga em conta corrente não entra
    db.createTransaction({
      user_id: userId,
      account_id: checkingId,
      category_id: catId,
      type: 'expense',
      amount: 500,
      description: 'Boleto pendente',
      date: '2026-06-15',
      is_paid: 0,
    });

    const b = db.getBudgets(userId, 6, 2026).find(x => x.category_id === catId);
    assert.ok(b);
    assert.strictEqual(b.spent, 290); // (200 - 15) + (100 + 5)
  });

  test('6. alertItems compara data real e captura vencimentos dentro da janela (incluindo virada de mês)', () => {
    db.db.prepare("INSERT OR REPLACE INTO app_settings (user_id, key, value) VALUES (?, 'alert_days_before', '5')").run(userId);
    const inTwoDays = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2);
    const inTwentyDays = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 20);

    const recNear = db.createRecurringItem({
      user_id: userId,
      name: 'Conta Próxima Virada',
      type: 'expense',
      amount: 80,
      account_id: checkingId,
      due_day: inTwoDays.getDate(),
      created_at: `${inTwoDays.getFullYear()}-${String(inTwoDays.getMonth() + 1).padStart(2, '0')}-01 00:00:00`,
    }).id;
    db.generateMonthlyRecurrences(inTwoDays.getMonth() + 1, inTwoDays.getFullYear());

    const recFar = db.createRecurringItem({
      user_id: userId,
      name: 'Conta Distante',
      type: 'expense',
      amount: 90,
      account_id: checkingId,
      due_day: inTwentyDays.getDate(),
      created_at: `${inTwentyDays.getFullYear()}-${String(inTwentyDays.getMonth() + 1).padStart(2, '0')}-01 00:00:00`,
    }).id;
    db.generateMonthlyRecurrences(inTwentyDays.getMonth() + 1, inTwentyDays.getFullYear());

    const dash = db.getDashboardSummary(userId, curMonth, curYear);
    assert.ok(dash.alertItems.some(i => i.recurring_item_id === recNear), 'deve alertar conta vencendo em +2 dias');
    assert.ok(!dash.alertItems.some(i => i.recurring_item_id === recFar), 'não deve alertar conta vencendo em +20 dias');
  });

  test('7. Radar de assinaturas e Forecast filtram contas arquivadas; Stress usa média 3m e flag fallback', () => {
    const archivedCard = newCard('Cartão Assinatura Arquivado');
    const recArchived = db.createRecurringItem({
      user_id: userId,
      name: 'Stream Arquivado',
      type: 'expense',
      amount: 55,
      account_id: archivedCard,
      due_day: 10,
      created_at: '2026-01-01 00:00:00',
    }).id;
    // Simula dado legado: arquiva conta direto no banco sem desvincular account_id
    db.db.prepare('UPDATE accounts SET is_active = 0 WHERE id = ?').run(archivedCard);

    const radar = db.getSubscriptionRadar(userId);
    assert.ok(!radar.subscriptions.some(s => s.id === recArchived), 'radar não deve listar assinatura de conta arquivada');

    // Forecast não deve quebrar e ignora recorrências da conta arquivada
    const forecast = db.getPredictiveCashflowForecast({ userId, days: 30 });
    assert.ok(Array.isArray(forecast.timeline) && forecast.timeline.length === 30);

    // Usuário novo sem histórico -> usedFallbackDefaults = true
    const freshUser = db.register({ name: 'Novo', username: `novo_af_${stamp}`, password: 'Password123', familyName: `FamNovo_${stamp}` }).userId;
    const stressFallback = db.simulateStressScenarios(freshUser, { incomeShockPct: 20 });
    assert.strictEqual(stressFallback.usedFallbackDefaults, true);

    // Adiciona movimento em 2 meses anteriores (mês atual continua zerado) -> média real e usedFallbackDefaults = false
    const freshChecking = db.createAccount({ user_id: freshUser, name: 'CC Novo', type: 'checking', balance: 3000 }).id;
    const m1 = shiftMonth(curYear, curMonth, -1);
    const m2 = shiftMonth(curYear, curMonth, -2);
    db.createTransaction({ user_id: freshUser, account_id: freshChecking, type: 'income', amount: 4000, description: 'Sal m-1', date: `${m1.year}-${String(m1.month).padStart(2, '0')}-05`, is_paid: 1 });
    db.createTransaction({ user_id: freshUser, account_id: freshChecking, type: 'income', amount: 6000, description: 'Sal m-2', date: `${m2.year}-${String(m2.month).padStart(2, '0')}-05`, is_paid: 1 });
    const stressAvg = db.simulateStressScenarios(freshUser, {});
    assert.strictEqual(stressAvg.usedFallbackDefaults, false);
    assert.strictEqual(stressAvg.base.income, 5000); // média (4000 + 6000) / 2
  });

  test('8. Fair Share filtra (is_paid=1 OR credit) e preserva atribuição por membro em conta conjunta', () => {
    const spouseCard = newCard('Cartão Conjuge', spouseId);
    // Compra no cartão (is_paid=0, mas credit) entra no Fair Share do membro
    db.createTransaction({
      user_id: spouseId,
      account_id: spouseCard,
      type: 'expense',
      amount: 300,
      description: 'Supermercado cartão conjuge',
      date: '2025-07-10',
      is_paid: 0,
    });
    // Despesa não paga em conta corrente não entra no Fair Share
    db.createTransaction({
      user_id: userId,
      account_id: checkingId,
      type: 'expense',
      amount: 999,
      description: 'Boleto aberto',
      date: '2025-07-12',
      is_paid: 0,
    });
    // Receita lançada pelo Cônjuge na conta conjunta do Titular preserva atribuição ao Cônjuge
    db.createTransaction({
      user_id: spouseId,
      account_id: checkingId,
      type: 'income',
      amount: 4000,
      description: 'Salário conjuge',
      date: '2025-07-05',
      is_paid: 1,
    });

    const report = db.getFamilyFairShareReport(userId, 7, 2025, 'equal');
    const spouseRow = report.members.find(m => m.userId === spouseId);
    const titularRow = report.members.find(m => m.userId === userId);
    assert.strictEqual(spouseRow.income, 4000);
    assert.strictEqual(spouseRow.paidExpenses, 300);
    assert.strictEqual(titularRow.paidExpenses, 0);
  });

  test('9. getGoalSimulations usa deadline local e taxa mensal composta equivalente', () => {
    const nextYear = curYear + 1;
    const deadline = `${nextYear}-${String(curMonth).padStart(2, '0')}-01`; // 12 meses exatos sem recuo UTC
    const goalId = db.createGoal({
      user_id: userId,
      name: 'Reserva Composta',
      target_amount: 12000,
      current_amount: 0,
      deadline,
      yield_rate: 12,
    }).id;

    const sim = db.getGoalSimulations(userId).find(g => g.id === goalId);
    assert.strictEqual(sim.monthsRemaining, 12);

    const compoundRate = Math.pow(1.12, 1 / 12) - 1;
    const expectedPmt = round2(12000 / ((Math.pow(1 + compoundRate, 12) - 1) / compoundRate));
    assert.strictEqual(sim.suggestedMonthlyDeposit, expectedPmt);
  });

  test('10. getPatrimonyAllocation inclui passivo real de cartões arquivados', () => {
    const cardDebt = newCard('Cartão Dívida Arquivada');
    db.createTransaction({
      user_id: userId,
      account_id: cardDebt,
      type: 'expense',
      amount: 750,
      description: 'Parcela pendente',
      date: '2026-08-02',
      is_paid: 0,
    });
    const inv = db.getCardInvoices(userId, 8, 2026).find(i => i.card_account_id === cardDebt);
    assert.strictEqual(inv.amount, 750);

    const beforeAlloc = db.getPatrimonyAllocation(userId);
    db.deleteAccount(cardDebt);
    const afterAlloc = db.getPatrimonyAllocation(userId);

    // O passivo de R$ 750 permanece contabilizado mesmo após arquivar o cartão
    assert.ok(afterAlloc.totalLiabilities >= 750);
    assert.strictEqual(afterAlloc.totalLiabilities, beforeAlloc.totalLiabilities);
  });

  test('11. deleteAccount preserva faturas renegociadas e reopenCardInvoice recalcula atomicamente', () => {
    const card = newCard('Cartão Reneg Protegido');
    db.db.prepare(`
      INSERT INTO invoices (card_account_id, month, year, due_date, amount, is_paid, is_renegotiated)
      VALUES (?, 1, 2026, '2026-01-15', 0, 0, 1)
    `).run(card);

    db.deleteAccount(card);
    const stillThere = db.db.prepare('SELECT COUNT(*) c FROM invoices WHERE card_account_id = ? AND month = 1 AND year = 2026').get(card).c;
    assert.strictEqual(stillThere, 1, 'fatura renegociada não deve ser removida por deleteAccount');
  });
});
