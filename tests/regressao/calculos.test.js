/**
 * Regressão: contas que o app faz pela pessoa (vencimento da fatura, previsão dos próximos dias,
 * parcelas adiantadas, estornos e dívida do cartão). Cada teste nasceu de um valor errado na tela.
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const AppDatabase = require('../../src/database/db');
const { cardInvoiceDueDate, cardPurchaseDueDate, monthParams, shiftMonth, toLocalDateString } = require('../../src/database/helpers/dates');

const inDays = (n) => { const d = new Date(); return toLocalDateString(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };

describe('Cálculos que a pessoa vê', () => {
  const file = path.join(__dirname, '..', '..', 'scratch', `test-calculos-${Date.now()}.db`);
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  let db;
  let seq = 0;

  before(() => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    db = new AppDatabase(file);
    db.initialize();
  });
  after(() => {
    db.db.close();
    for (const s of ['', '-wal', '-shm']) fs.rmSync(file + s, { force: true });
  });

  /** Família nova a cada teste, para um não mudar o saldo do outro. */
  function family() {
    const { userId } = db.register({ name: 'Nina', username: `nina_${Date.now()}_${seq++}`, password: 'password123', familyName: `Calc ${seq}` });
    db.db.prepare('UPDATE families SET quota_accounts = 99').run();
    const bank = db.createAccount({ user_id: userId, name: 'Banco', type: 'checking', balance: 1000 }).id;
    const card = db.createAccount({ user_id: userId, name: 'Cartão', type: 'credit', credit_limit: 5000, closing_day: 5, due_day: 15, balance: 0 }).id;
    const spend = (account_id, amount, date, extra = {}) => db.createTransaction({
      user_id: userId, account_id, type: 'expense', amount, description: 'Gasto', date, is_paid: 0, is_avulso: 1, ...extra,
    });
    const balance = () => db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(bank).balance;
    return { userId, bank, card, spend, balance };
  }
  const forecast = (userId, days = 90) => db.getPredictiveCashflowForecast({ userId, days });
  const spent = (f) => Math.round(f.timeline.reduce((sum, d) => sum + d.dailyExpense, 0) * 100) / 100;

  test('fatura que fecha no fim do mês vence no mês seguinte', () => {
    assert.strictEqual(cardInvoiceDueDate(28, 5, 12, 2026), '2027-01-05');
    assert.strictEqual(cardInvoiceDueDate(10, 20, 12, 2026), '2026-12-20');
    assert.strictEqual(cardPurchaseDueDate(10, 20, '2026-12-10'), '2026-12-20');
    assert.strictEqual(cardPurchaseDueDate(10, 20, '2026-12-11'), '2027-01-20');
  });

  test('compra no cartão pesa uma vez só, no vencimento da fatura', () => {
    const { userId, card, spend } = family();
    spend(card, 100, inDays(0));
    const next = shiftMonth(year, month);
    db.getCardInvoices(userId, month, year);
    db.getCardInvoices(userId, next.month, next.year);
    const f = forecast(userId);
    assert.strictEqual(spent(f), 100);
    assert.strictEqual(f.timeline.find(d => d.dailyExpense > 0).date, cardPurchaseDueDate(5, 15, inDays(0)));
  });

  test('conta atrasada entra na previsão; entrada atrasada não', () => {
    const { userId, bank, spend } = family();
    spend(bank, 250, inDays(-40));
    db.createTransaction({ user_id: userId, account_id: bank, type: 'income', amount: 900, description: 'Venda', date: inDays(-3), is_paid: 0, is_avulso: 1 });
    const f = forecast(userId, 30);
    assert.strictEqual(f.overdueExpense, 250);
    assert.strictEqual(f.finalProjectedBalance, 750);
  });

  test('parcelamento que acabou não aparece nos próximos meses', () => {
    const { userId, bank } = family();
    db.createRecurringItem({ user_id: userId, name: 'Curso', type: 'expense', amount: 80, account_id: bank, due_day: 1, repeat_months: 1 });
    assert.ok(spent(forecast(userId)) <= 80);
  });

  function installments(f, name) {
    const { id } = db.createRecurringItem({ user_id: f.userId, name, type: 'expense', amount: 100, account_id: f.card, due_day: 3, repeat_months: 4 });
    for (let k = 0; k < 4; k++) { const at = shiftMonth(year, month, k); db.generateMonthlyRecurrences(at.month, at.year); }
    const total = () => {
      for (let k = 0; k < 6; k++) { const at = shiftMonth(year, month, k); db.generateMonthlyRecurrences(at.month, at.year); }
      return db.db.prepare('SELECT SUM(amount) v FROM transactions WHERE account_id = ?').get(f.card).v;
    };
    return { id, total };
  }

  test('adiantar uma parcela lançada não faz o app cobrar de novo', () => {
    const f = family();
    const { id, total } = installments(f, 'Geladeira');
    const last = db.db.prepare('SELECT id FROM transactions WHERE recurring_item_id = ? ORDER BY date DESC').get(id).id;
    assert.ok(db.anticipateCardInstallments({ cardAccountId: f.card, transactionIds: [last], targetMonth: month, targetYear: year, userId: f.userId }).success);
    assert.strictEqual(total(), 400);
  });

  test('adiantar pela série remove as parcelas futuras já lançadas', () => {
    const f = family();
    const { id, total } = installments(f, 'Sofá');
    assert.ok(db.advanceInstallments({ cardAccountId: f.card, recurringItemId: id, countToAdvance: 2, currentMonth: month, currentYear: year, userId: f.userId }).success);
    assert.strictEqual(total(), 400);
  });

  test('recalcular fatura paga não muda o valor; reabrir devolve o que saiu', () => {
    const f = family();
    const buy = f.spend(f.card, 500, inDays(0));
    const at = [0, 1].map(k => shiftMonth(year, month, k)).find(m => db.getCardInvoices(f.userId, m.month, m.year).length);
    const inv = db.getCardInvoices(f.userId, at.month, at.year)[0];
    assert.ok(db.payCardInvoice({ invoiceId: inv.id, paymentAccountId: f.bank, userId: f.userId }).success);
    assert.strictEqual(f.balance(), 500);
    db.refundTransaction({ transactionId: buy.id, userId: f.userId });
    db.recalculateCardInvoice({ invoiceId: inv.id });
    db.reopenCardInvoice({ invoiceId: inv.id, userId: f.userId });
    assert.strictEqual(f.balance(), 1000);
  });

  test('excluir conta de todo mês já paga com multa devolve o valor inteiro', () => {
    const f = family();
    const { id } = db.createRecurringItem({ user_id: f.userId, name: 'Luz', type: 'expense', amount: 100, account_id: f.bank, due_day: 1 });
    db.generateMonthlyRecurrences(month, year);
    const tx = db.db.prepare('SELECT * FROM transactions WHERE recurring_item_id = ?').get(id);
    db.updateTransaction({ ...tx, is_paid: 1, penalty_amount: 10 });
    assert.strictEqual(f.balance(), 890);
    db.deleteRecurringItem(id, `${year}-${monthParams(month, year)[0]}-01`);
    assert.strictEqual(f.balance(), 1000);
  });

  test('acordo com mês inválido é recusado, sem travar o app', () => {
    const f = family();
    f.spend(f.card, 300, inDays(0));
    const at = [0, 1].map(k => shiftMonth(year, month, k)).find(m => db.getCardInvoices(f.userId, m.month, m.year).length);
    const inv = db.getCardInvoices(f.userId, at.month, at.year)[0];
    const r = db.renegotiateCardInvoice({ invoiceId: inv.id, installmentsCount: 3, installmentAmount: 110, firstInstallmentMonth: 'abc', firstInstallmentYear: year - 1, userId: f.userId });
    assert.strictEqual(r.success, false);
  });

  test('dívida do cartão é a mesma em Análises e em Bancos & Cartões', () => {
    const f = family();
    f.spend(f.card, 70, inDays(-60));
    f.spend(f.card, 30, inDays(0));
    const used = db.getAccounts(f.userId).find(a => a.id === f.card).credit_used;
    assert.strictEqual(used, 100);
    assert.strictEqual(db.getPatrimonyAllocation(f.userId).totalLiabilities, used);
  });

  test('repetidos: "são dois gastos" não volta a perguntar e fica no histórico', () => {
    const f = family();
    const familyId = db.db.prepare('SELECT family_id FROM users WHERE id = ?').get(f.userId).family_id;
    const [a, b] = [1, 2].map(() => f.spend(f.bank, 42.5, inDays(0)).id);
    assert.strictEqual(db.findPotentialDuplicates({ familyId }).length, 1);
    db.dismissDuplicateConflict({ primaryTxId: b, duplicateTxId: a });
    assert.strictEqual(db.findPotentialDuplicates({ familyId }).length, 0);
    assert.strictEqual(db.getDeduplicationHistory({ familyId })[0].status, 'dismissed');
  });

  test('atrasados: compras antigas do cartão viram uma fatura; a que ainda vai vencer fica de fora', () => {
    const f = family();
    const old = shiftMonth(year, month, -3);
    const mm = monthParams(old.month, old.year)[0];
    f.spend(f.card, 60, `${old.year}-${mm}-01`);
    f.spend(f.card, 40, `${old.year}-${mm}-02`);
    f.spend(f.bank, 15, `${old.year}-${mm}-03`);
    // Cartão que fechou no último dia do mês passado e só vence no fim deste mês
    const later = db.createAccount({ user_id: f.userId, name: 'Outro', type: 'credit', credit_limit: 900, closing_day: 1, due_day: 31, balance: 0 }).id;
    const last = shiftMonth(year, month, -1);
    f.spend(later, 99, `${last.year}-${monthParams(last.month, last.year)[0]}-02`);
    const items = db.getDashboardSummary(f.userId, month, year).overduePreviousItems;
    assert.deepStrictEqual(items.map(i => [i.description, i.amount, i.invoice_month]).sort(), [['Fatura do Cartão', 100, old.month], ['Gasto', 15, undefined]]);
  });
});
