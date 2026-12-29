/**
 * Regressão: lógica financeira de cartões (ciclo, vencimento, antecipações, renegociação,
 * pagamento parcial) e de recorrências/parcelamentos (postergar, cancelar, reparo legado).
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const AppDatabase = require('../../src/database/db');
const { getCardBillingCycle, roundMoney, toLocalDateString, toLocalDateTimeString } = require('../../src/database/core/db-core');
const { repairLegacyShiftedPayments } = require('../../src/database/seeds/default-seed');

function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

function shiftMonth(month, year, delta) {
  const idx = year * 12 + (month - 1) + delta;
  return { month: (idx % 12) + 1, year: Math.floor(idx / 12) };
}

describe('Ciclo de fatura contíguo e sem sobreposição', () => {
  test('fechamentos 28..31 em fevereiro (bissexto e não), meses de 30 dias e virada de ano', () => {
    for (const closing of [1, 5, 15, 27, 28, 29, 30, 31]) {
      for (const startYear of [2023, 2024, 2025, 2027]) {
        // 26 faturas consecutivas atravessando dois fevereiros e duas viradas de ano
        let prev = null;
        for (let i = 0; i < 26; i++) {
          const { month, year } = shiftMonth(11, startYear, i);
          const cycle = getCardBillingCycle(closing, 10, month, year);
          const lastDay = new Date(year, month, 0).getDate();
          const expectedEnd = `${year}-${String(month).padStart(2, '0')}-${String(Math.min(closing, lastDay)).padStart(2, '0')}`;
          assert.strictEqual(cycle.end, expectedEnd, `fim do ciclo ${month}/${year} (fech. ${closing})`);
          assert.ok(cycle.start <= cycle.end, `início <= fim em ${month}/${year}`);
          if (prev) {
            assert.strictEqual(cycle.start, addDays(prev.end, 1),
              `ciclo ${month}/${year} (fech. ${closing}) deve começar no dia seguinte ao fim do anterior (${prev.end})`);
          }
          prev = cycle;
        }
      }
    }
  });

  test('casos explícitos: fech. 31 em maio começa 01/05; fech. 30 em março (2026) começa 01/03', () => {
    assert.deepStrictEqual(getCardBillingCycle(31, 10, 5, 2026), { start: '2026-05-01', end: '2026-05-31' });
    assert.deepStrictEqual(getCardBillingCycle(30, 10, 3, 2026), { start: '2026-03-01', end: '2026-03-30' });
    assert.deepStrictEqual(getCardBillingCycle(30, 10, 2, 2026), { start: '2026-01-31', end: '2026-02-28' });
    assert.deepStrictEqual(getCardBillingCycle(29, 10, 3, 2024), { start: '2024-03-01', end: '2024-03-29' });
    assert.deepStrictEqual(getCardBillingCycle(10, 20, 1, 2027), { start: '2026-12-11', end: '2027-01-10' });
  });
});

describe('Datas locais (sem UTC)', () => {
  test('toLocalDateString usa o calendário local, não UTC', () => {
    // 31/01/2026 23:30 local: toISOString() poderia virar 01/02 em fusos negativos
    const d = new Date(2026, 0, 31, 23, 30, 0);
    assert.strictEqual(toLocalDateString(d), '2026-01-31');
    assert.strictEqual(toLocalDateTimeString(d), '2026-01-31 23:30:00');
  });
});

describe('Cartões e recorrências: regressões financeiras', () => {
  const tempDbPath = path.join(__dirname, '..', '..', 'scratch', `test-cards-recurring-${Date.now()}.db`);
  let db;
  let userId;
  let checkingId;
  let otherCheckingId;

  const now = new Date();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();

  function newCard(name, closing = 5, due = 15) {
    return db.createAccount({ user_id: userId, name, type: 'credit', credit_limit: 50000, closing_day: closing, due_day: due, balance: 0 }).id;
  }
  function balanceOf(id) {
    return db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(id).balance;
  }
  function txsOfItem(itemId) {
    return db.db.prepare('SELECT * FROM transactions WHERE recurring_item_id = ? ORDER BY date, id').all(itemId);
  }

  before(() => {
    const scratchDir = path.join(__dirname, '..', '..', 'scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
    db = new AppDatabase(tempDbPath);
    db.initialize();
    userId = db.register({ name: 'Rita', username: `rita_reg_${Date.now()}`, password: 'password123', familyName: 'Familia Reg' }).userId;
    checkingId = db.createAccount({ user_id: userId, name: 'Corrente', type: 'checking', balance: 10000 }).id;
    otherCheckingId = db.createAccount({ user_id: userId, name: 'Poupança Aluguel', type: 'checking', balance: 0 }).id;
  });

  after(() => {
    try {
      if (db && db.db) db.db.close();
      for (const suffix of ['', '-wal', '-shm']) {
        if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
      }
    } catch (e) {}
  });

  test('vencimento da fatura é limitado ao último dia do mês (dia 31 em fevereiro)', () => {
    const card = newCard('Cartão Venc31', 20, 31);
    db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 50, description: 'Compra fev', date: '2026-02-10', is_paid: 0 });
    const inv = db.getCardInvoices(userId, 2, 2026).find(i => i.card_account_id === card);
    assert.ok(inv);
    assert.strictEqual(inv.due_date, '2026-02-28');
  });

  test('total da fatura é arredondado em centavos (0.1 + 0.2)', () => {
    const card = newCard('Cartão Centavos');
    db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 0.1, description: 'A', date: '2026-03-01', is_paid: 0 });
    db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 0.2, description: 'B', date: '2026-03-02', is_paid: 0 });
    const inv = db.getCardInvoices(userId, 3, 2026).find(i => i.card_account_id === card);
    assert.strictEqual(inv.amount, 0.3);
    const rec = db.recalculateCardInvoice({ invoiceId: inv.id, userId });
    assert.strictEqual(rec.amount, 0.3);
  });

  test('antecipação de parcelas distribui o desconto sem perder centavos (10 / 3)', () => {
    const card = newCard('Cartão Antecipa');
    const ids = [];
    for (let i = 0; i < 3; i++) {
      ids.push(db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 100, description: `Parc ${i}`, date: `2026-0${5 + i}-01`, is_paid: 0 }).id);
    }
    const res = db.anticipateCardInstallments({ cardAccountId: card, transactionIds: ids, targetMonth: 4, targetYear: 2026, discountAmount: 10, userId });
    assert.strictEqual(res.success, true);
    const discounts = ids.map(id => db.db.prepare('SELECT discount_amount FROM transactions WHERE id = ?').get(id).discount_amount);
    assert.deepStrictEqual(discounts, [3.33, 3.33, 3.34]);
    assert.strictEqual(roundMoney(discounts.reduce((a, b) => a + b, 0)), 10);
  });

  test('antecipar mais parcelas que as restantes limita às restantes, nunca zera repeat_months, e o líquido = valor presente', () => {
    const card = newCard('Cartão Adianta');
    // Item 10x criado há 2 meses: parcela atual = 3, restantes = 7
    const start = shiftMonth(curMonth, curYear, -2);
    const r = db.db.prepare(`
      INSERT INTO recurring_items (user_id, name, type, amount, account_id, due_day, repeat_months, start_installment, created_at)
      VALUES (?, 'Notebook', 'expense', 100, ?, 10, 10, 1, ?)
    `).run(userId, card, `${start.year}-${String(start.month).padStart(2, '0')}-01 00:00:00`);
    const itemId = r.lastInsertRowid;

    const adv = db.getAdvanceableInstallments(card).find(i => i.id === itemId);
    assert.strictEqual(adv.current_installment, 3);
    assert.strictEqual(adv.remaining_installments, 7);

    const res = db.advanceInstallments({ cardAccountId: card, recurringItemId: itemId, countToAdvance: 10, discountRateMonthly: 2, currentMonth: curMonth, currentYear: curYear, userId });
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.countAdvanced, 7);

    const item = db.db.prepare('SELECT * FROM recurring_items WHERE id = ?').get(itemId);
    assert.ok(item.repeat_months > 0, 'repeat_months nunca pode virar 0 (= recorrência infinita)');
    assert.strictEqual(item.repeat_months, 3, 'série encerra na parcela atual');

    let pv = 0;
    for (let k = 1; k <= 7; k++) pv += 100 / Math.pow(1.02, k);
    const tx = db.db.prepare(`SELECT * FROM transactions WHERE account_id = ? AND description LIKE '%Antecipação 7x%'`).get(card);
    assert.ok(tx);
    assert.strictEqual(tx.amount, 700, 'amount guarda o valor nominal');
    const net = roundMoney(tx.amount + (tx.penalty_amount || 0) - (tx.discount_amount || 0));
    assert.strictEqual(net, roundMoney(pv), 'líquido (amount - desconto) deve ser o valor presente');
    assert.strictEqual(res.finalChargeAmount, roundMoney(pv));

    // Não sobra nada a antecipar e meses futuros não geram novas parcelas
    assert.ok(!db.getAdvanceableInstallments(card).find(i => i.id === itemId));
    const next = shiftMonth(curMonth, curYear, 1);
    db.generateMonthlyRecurrences(next.month, next.year);
    const future = db.db.prepare(`SELECT COUNT(*) c FROM transactions WHERE recurring_item_id = ? AND date >= ?`)
      .get(itemId, `${next.year}-${String(next.month).padStart(2, '0')}-01`).c;
    assert.strictEqual(future, 0);
  });

  test('postergar a última parcela de um 3x (jan) gera jan 1/3, fev 2/3, abr 3/3 — total de 3 cobranças', () => {
    const { id: itemId } = db.createRecurringItem({ user_id: userId, name: 'Geladeira', type: 'expense', amount: 300, account_id: checkingId, due_day: 10, repeat_months: 3, created_at: '2026-01-01 00:00:00' });
    let txs = txsOfItem(itemId);
    assert.deepStrictEqual(txs.map(t => [t.date, t.description]), [
      ['2026-01-10', 'Geladeira 1/3'], ['2026-02-10', 'Geladeira 2/3'], ['2026-03-10', 'Geladeira 3/3'],
    ]);
    const march = txs[2];
    db.postponeRecurringInstallment({ txId: march.id, itemId });
    for (let m = 1; m <= 12; m++) db.generateMonthlyRecurrences(m, 2026);

    const charges = db.db.prepare(`
      SELECT date, description, amount FROM transactions
      WHERE user_id = ? AND description LIKE 'Geladeira%' AND is_avulso != 2 ORDER BY date
    `).all(userId);
    assert.deepStrictEqual(charges.map(t => [t.date, t.description, t.amount]), [
      ['2026-01-10', 'Geladeira 1/3', 300], ['2026-02-10', 'Geladeira 2/3', 300], ['2026-04-10', 'Geladeira 3/3', 300],
    ]);
    // A série não ganhou uma 4ª cobrança e o item continua com 3 parcelas
    assert.strictEqual(db.db.prepare('SELECT repeat_months FROM recurring_items WHERE id = ?').get(itemId).repeat_months, 3);
    // Planejamento: não aparece em março (postergado), nem em maio
    assert.ok(!db.getRecurringItems(userId, 'expense', 3, 2026).find(i => i.id === itemId));
    assert.ok(!db.getRecurringItems(userId, 'expense', 5, 2026).find(i => i.id === itemId));
  });

  test('postergar parcela do meio move só ela: fev 2/3 vai para março junto com a 3/3', () => {
    const { id: itemId } = db.createRecurringItem({ user_id: userId, name: 'Sofa', type: 'expense', amount: 200, account_id: checkingId, due_day: 5, repeat_months: 3, created_at: '2026-01-01 00:00:00' });
    const feb = txsOfItem(itemId).find(t => t.date === '2026-02-05');
    db.postponeRecurringInstallment({ txId: feb.id, itemId });
    for (let m = 1; m <= 12; m++) db.generateMonthlyRecurrences(m, 2026);
    const charges = db.db.prepare(`
      SELECT date, description FROM transactions
      WHERE user_id = ? AND description LIKE 'Sofa%' AND is_avulso != 2 ORDER BY date, description
    `).all(userId);
    assert.deepStrictEqual(charges.map(t => [t.date, t.description]), [
      ['2026-01-05', 'Sofa 1/3'], ['2026-03-05', 'Sofa 2/3'], ['2026-03-05', 'Sofa 3/3'],
    ]);
  });

  test('cancelar/estornar uma parcela não estende a série (3x com fev cancelada = 2 cobranças, termina em março)', () => {
    const { id: itemId } = db.createRecurringItem({ user_id: userId, name: 'Curso', type: 'expense', amount: 150, account_id: checkingId, due_day: 15, repeat_months: 3, created_at: '2026-01-01 00:00:00' });
    const txs = txsOfItem(itemId);
    db.deleteTransaction(txs[1].id);
    for (let m = 1; m <= 12; m++) db.generateMonthlyRecurrences(m, 2026);
    const live = db.db.prepare(`SELECT date, description FROM transactions WHERE recurring_item_id = ? AND is_avulso != 2 ORDER BY date`).all(itemId);
    assert.deepStrictEqual(live.map(t => [t.date, t.description]), [['2026-01-15', 'Curso 1/3'], ['2026-03-15', 'Curso 3/3']]);

    const { id: item2 } = db.createRecurringItem({ user_id: userId, name: 'Fone', type: 'expense', amount: 80, account_id: checkingId, due_day: 15, repeat_months: 3, created_at: '2026-01-01 00:00:00' });
    db.refundTransaction({ transactionId: txsOfItem(item2)[0].id, refundReason: 'devolvido', userId });
    for (let m = 1; m <= 12; m++) db.generateMonthlyRecurrences(m, 2026);
    const live2 = db.db.prepare(`SELECT date, description FROM transactions WHERE recurring_item_id = ? AND is_avulso != 2 ORDER BY date`).all(item2);
    assert.deepStrictEqual(live2.map(t => [t.date, t.description]), [['2026-02-15', 'Fone 2/3'], ['2026-03-15', 'Fone 3/3']]);
  });

  test('reabrir fatura renegociada remove só o acordo dela, não recorrências não relacionadas', () => {
    const card = newCard('Cartão Reneg');
    db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 1000, description: 'Compra grande', date: '2026-04-20', is_paid: 0 });
    const inv = db.getCardInvoices(userId, 5, 2026).find(i => i.card_account_id === card);
    assert.strictEqual(inv.amount, 1000);

    // Item não relacionado cujas notas mencionam "05/2026"
    const unrelated = db.createRecurringItem({ user_id: userId, name: 'Aluguel', type: 'expense', amount: 900, account_id: otherCheckingId, due_day: 5, notes: 'Reajuste em 05/2026', created_at: '2026-01-01 00:00:00' }).id;

    const reneg = db.renegotiateCardInvoice({ invoiceId: inv.id, installmentsCount: 3, installmentAmount: 360, firstInstallmentMonth: 6, firstInstallmentYear: 2026, userId });
    assert.strictEqual(reneg.success, true);
    const details = JSON.parse(db.db.prepare('SELECT renegotiation_details FROM invoices WHERE id = ?').get(inv.id).renegotiation_details);
    assert.strictEqual(details.recurringItemId, reneg.recurringItemId);

    // Paga uma parcela do acordo: nunca deve ser apagada na reabertura
    const paidInst = db.db.prepare('SELECT id FROM transactions WHERE recurring_item_id = ? ORDER BY date LIMIT 1').get(reneg.recurringItemId);
    db.db.prepare('UPDATE transactions SET is_paid = 1 WHERE id = ?').run(paidInst.id);

    const reopen = db.reopenCardInvoice({ invoiceId: inv.id, userId });
    assert.strictEqual(reopen.success, true);
    assert.ok(db.db.prepare('SELECT id FROM recurring_items WHERE id = ?').get(unrelated), 'recorrência não relacionada deve continuar existindo');
    assert.ok(!db.db.prepare('SELECT id FROM recurring_items WHERE id = ?').get(reneg.recurringItemId), 'item do acordo deve ser removido');
    assert.ok(db.db.prepare('SELECT id FROM transactions WHERE id = ?').get(paidInst.id), 'parcela paga não pode ser apagada');
    assert.ok(db.db.prepare('SELECT COUNT(*) c FROM transactions WHERE recurring_item_id = ?').get(unrelated).c > 0);
  });

  test('reabertura legada (sem id no JSON) usa casamento estrito e não apaga itens com "MM/AAAA" nas notas', () => {
    const card = newCard('Cartão Legado');
    db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 500, description: 'Compra', date: '2026-04-20', is_paid: 0 });
    const inv = db.getCardInvoices(userId, 5, 2026).find(i => i.card_account_id === card);
    const unrelated = db.createRecurringItem({ user_id: userId, name: 'Academia', type: 'expense', amount: 99, account_id: otherCheckingId, due_day: 5, notes: 'Plano revisto 05/2026', created_at: '2026-01-01 00:00:00' }).id;
    const reneg = db.renegotiateCardInvoice({ invoiceId: inv.id, installmentsCount: 2, installmentAmount: 260, firstInstallmentMonth: 6, firstInstallmentYear: 2026, userId });
    // Simula registro legado sem o id do item recorrente
    db.db.prepare(`UPDATE invoices SET renegotiation_details = '{"originalAmount":500}' WHERE id = ?`).run(inv.id);
    db.reopenCardInvoice({ invoiceId: inv.id, userId });
    assert.ok(db.db.prepare('SELECT id FROM recurring_items WHERE id = ?').get(unrelated));
    assert.ok(!db.db.prepare('SELECT id FROM recurring_items WHERE id = ?').get(reneg.recurringItemId));
  });

  test('reabrir fatura com pagamento parcial remove o saldo rotativo e estorna o pago', () => {
    const card = newCard('Cartão Rotativo');
    db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 1000, description: 'Compras', date: '2026-06-20', is_paid: 0 });
    const inv = db.getCardInvoices(userId, 7, 2026).find(i => i.card_account_id === card);
    const before = balanceOf(checkingId);
    const pay = db.payCardInvoicePartial({ invoiceId: inv.id, paymentAccountId: checkingId, paidAmount: 400, nextMonthRevolvingRate: 10, userId });
    assert.strictEqual(pay.success, true);
    assert.strictEqual(balanceOf(checkingId), before - 400);
    const rotCount = () => db.db.prepare(`SELECT COUNT(*) c FROM transactions WHERE account_id = ? AND description LIKE 'Saldo Rotativo%'`).get(card).c;
    assert.strictEqual(rotCount(), 1);

    const reopen = db.reopenCardInvoice({ invoiceId: inv.id, userId });
    assert.strictEqual(reopen.success, true);
    assert.strictEqual(rotCount(), 0, 'saldo rotativo deve ser removido na reabertura');
    assert.strictEqual(balanceOf(checkingId), before);
    const aug = db.getCardInvoices(userId, 8, 2026).find(i => i.card_account_id === card);
    assert.ok(!aug || aug.amount === 0, 'fatura seguinte não pode manter o rotativo');
    const reopened = db.db.prepare('SELECT * FROM invoices WHERE id = ?').get(inv.id);
    assert.strictEqual(reopened.is_paid, 0);
    assert.strictEqual(reopened.amount, 1000);
  });

  test('reparo legado roda uma vez, só casa sufixo exato no fim, ignora is_avulso=2 e nunca apaga pagos', () => {
    const raw = db.db;
    const itemId = raw.prepare(`
      INSERT INTO recurring_items (user_id, name, type, amount, account_id, due_day, repeat_months, start_installment, created_at, is_active)
      VALUES (?, 'TV', 'expense', 100, ?, 10, 10, 1, '2026-01-01 00:00:00', 0)
    `).run(userId, checkingId).lastInsertRowid;
    const ins = raw.prepare(`INSERT INTO transactions (user_id, account_id, recurring_item_id, type, amount, description, date, is_paid, is_avulso) VALUES (?, ?, ?, 'expense', 100, ?, ?, ?, ?)`);
    const paidA = ins.run(userId, checkingId, itemId, 'TV 3/10', '2026-03-10', 1, 0).lastInsertRowid;
    const paidB = ins.run(userId, checkingId, itemId, 'TV 3/10', '2026-03-12', 1, 0).lastInsertRowid;
    const postponed = ins.run(userId, checkingId, itemId, '[POSTERGADA] TV 4/10', '2026-04-10', 0, 2).lastInsertRowid;
    const regen = ins.run(userId, checkingId, itemId, 'TV 4/10', '2026-05-10', 0, 0).lastInsertRowid;
    const named = ins.run(userId, checkingId, itemId, 'Aluguel 1/2 casa', '2026-01-10', 0, 0).lastInsertRowid;
    const unpaidDup = ins.run(userId, checkingId, itemId, 'TV 5/10', '2026-05-10', 0, 0).lastInsertRowid;
    const paidFive = ins.run(userId, checkingId, itemId, 'TV 5/10', '2026-05-10', 1, 0).lastInsertRowid;

    // Já rodou no initialize(); sem limpar a marca, nada muda
    repairLegacyShiftedPayments(raw);
    assert.ok(raw.prepare('SELECT id FROM transactions WHERE id = ?').get(unpaidDup), 'não deve rodar de novo após a marca');
    assert.ok(raw.prepare("SELECT value FROM app_meta WHERE key = 'repair_legacy_shifted_payments_v1'").get());

    raw.prepare("DELETE FROM app_meta WHERE key = 'repair_legacy_shifted_payments_v1'").run();
    repairLegacyShiftedPayments(raw);
    const exists = (id) => !!raw.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
    assert.ok(exists(paidA) && exists(paidB), 'transações pagas nunca são apagadas');
    assert.ok(exists(postponed), 'linha postergada (is_avulso=2) é ignorada');
    assert.ok(exists(regen), 'parcela regenerada não é duplicata da postergada');
    assert.ok(exists(named), '"Aluguel 1/2 casa" não casa com o sufixo de parcela');
    assert.ok(!exists(unpaidDup), 'duplicata não paga de parcela paga é removida');
    assert.ok(exists(paidFive));
  });

  test('createRecurringItem grava created_at em horário local', () => {
    const before = toLocalDateString(new Date());
    const { id } = db.createRecurringItem({ user_id: userId, name: 'Streaming', type: 'expense', amount: 30, account_id: checkingId, due_day: 1 });
    const after = toLocalDateString(new Date());
    const created = db.db.prepare('SELECT created_at FROM recurring_items WHERE id = ?').get(id).created_at;
    assert.ok(created.slice(0, 10) === before || created.slice(0, 10) === after, `created_at ${created} deve ser a data local`);
  });

  test('cartão excluído com fatura em aberto R$ 0,00 não aparece em getCardInvoices e registro vazio é limpo', () => {
    const card = newCard('NU PJ Zerado', 5, 15);
    const txId = db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 120, description: 'Compra removida', date: '2026-09-01', is_paid: 0 }).id;
    let inv = db.getCardInvoices(userId, 9, 2026).find(i => i.card_account_id === card);
    assert.ok(inv && inv.amount === 120);

    // Exclui a compra -> fatura fica sem compras no ciclo; ao consultar getCardInvoices o registro vazio é limpo
    db.deleteTransaction(txId);
    const invsAfterTxDelete = db.getCardInvoices(userId, 9, 2026).filter(i => i.card_account_id === card);
    assert.strictEqual(invsAfterTxDelete.length, 0);
    assert.strictEqual(db.db.prepare('SELECT COUNT(*) c FROM invoices WHERE card_account_id = ? AND month = 9 AND year = 2026').get(card).c, 0);

    // Insere manualmente uma fatura legada R$ 0,00 em aberto e exclui o cartão: deleteAccount limpa na hora
    db.db.prepare(`
      INSERT INTO invoices (card_account_id, month, year, due_date, amount, is_paid)
      VALUES (?, 10, 2026, '2026-10-15', 0, 0)
    `).run(card);
    db.deleteAccount(card);
    assert.strictEqual(db.db.prepare('SELECT COUNT(*) c FROM invoices WHERE card_account_id = ? AND month = 10 AND year = 2026').get(card).c, 0);
    assert.strictEqual(db.getCardInvoices(userId, 10, 2026).filter(i => i.card_account_id === card).length, 0);
  });

  test('cartão excluído não gera novas faturas em meses futuros', () => {
    const card = newCard('NU PJ Arquivado', 5, 15);
    // Compra futura já registrada antes do arquivamento
    db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 250, description: 'Compra futura', date: '2026-11-02', is_paid: 0 });
    db.deleteAccount(card);

    const novInvs = db.getCardInvoices(userId, 11, 2026).filter(i => i.card_account_id === card);
    assert.strictEqual(novInvs.length, 0, 'cartão arquivado não deve gerar nova fatura em mês futuro');
    assert.strictEqual(db.db.prepare('SELECT COUNT(*) c FROM invoices WHERE card_account_id = ? AND month = 11 AND year = 2026').get(card).c, 0);
  });

  test('faturas passadas já pagas (is_paid = 1) do cartão excluído continuam visíveis no histórico', () => {
    const card = newCard('NU PJ Histórico', 5, 15);
    db.createTransaction({ user_id: userId, account_id: card, type: 'expense', amount: 300, description: 'Compra paga', date: '2026-08-01', is_paid: 0 });
    const inv = db.getCardInvoices(userId, 8, 2026).find(i => i.card_account_id === card);
    assert.ok(inv);
    const payRes = db.payCardInvoice({ invoiceId: inv.id, paymentAccountId: checkingId, paymentDate: '2026-08-15', userId });
    assert.strictEqual(payRes.success, true);

    db.deleteAccount(card);

    const history = db.getCardInvoices(userId, 8, 2026).filter(i => i.card_account_id === card);
    assert.strictEqual(history.length, 1);
    assert.strictEqual(history[0].is_paid, 1);
    assert.strictEqual(history[0].amount, 300);
  });

  test('recorrência ativa vinculada ao cartão excluído é desvinculada (account_id = NULL)', () => {
    const card = newCard('NU PJ Recorrente', 5, 15);
    const recId = db.createRecurringItem({
      user_id: userId,
      name: 'Assinatura Nuvem',
      type: 'expense',
      amount: 49.9,
      account_id: card,
      due_day: 3,
      created_at: '2026-01-01 00:00:00'
    }).id;

    db.deleteAccount(card);

    const rec = db.db.prepare('SELECT account_id, is_active FROM recurring_items WHERE id = ?').get(recId);
    assert.strictEqual(rec.is_active, 1);
    assert.strictEqual(rec.account_id, null, 'recorrência ativa deve ter account_id = NULL ao excluir o cartão');

    // Gerar recorrências para um mês futuro não cria lançamentos no cartão arquivado
    const future = shiftMonth(curMonth, curYear, 1);
    const futurePrefix = `${future.year}-${String(future.month).padStart(2, '0')}`;
    db.generateMonthlyRecurrences(future.month, future.year);
    const futureCount = db.db.prepare(`
      SELECT COUNT(*) c FROM transactions
      WHERE recurring_item_id = ? AND date >= ? AND date <= ?
    `).get(recId, `${futurePrefix}-01`, `${futurePrefix}-31`).c;
    assert.strictEqual(futureCount, 0);
  });
});
