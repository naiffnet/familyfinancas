/** Lançamentos, contas fixas e faturas: cada operação deixa saldo, fatura e limite com o valor certo. */
const { test, describe } = require('node:test');
const assert = require('node:assert');
const { createApp, ok, day, month, year } = require('../apoio');
const { getCardBillingCycle } = require('../../src/database/helpers/dates');

describe('Lançamentos, contas fixas e faturas', () => {
  const app = createApp();
  const ana = app.user('Ana');
  app.db.db.prepare('UPDATE families SET quota_accounts = 99').run();
  const novaConta = async (extra = {}) => (await ok(ana.call('accounts:create', { user_id: ana.id, name: 'Conta', type: 'checking', bank: 'nubank', balance: 1000, ...extra }))).id;
  const lancar = async (account_id, extra = {}) => (await ok(ana.call('transactions:create', { user_id: ana.id, account_id, type: 'expense', amount: 100, description: 'Compra', date: day(10), is_paid: 0, ...extra }))).id;
  const fixa = async (account_id, extra = {}) => (await ok(ana.call('recurring:create', { user_id: ana.id, account_id, name: 'Internet', type: 'expense', amount: 100, due_day: 10, category_id: app.category('Moradia'), ...extra }))).id;
  const doMes = async (id, off = 0) => {
    const d = new Date(year, month - 1 + off, 1);
    return (await ana.call('recurring:getMonthly', { userId: ana.id, month: d.getMonth() + 1, year: d.getFullYear() })).filter(t => t.recurring_item_id === id);
  };

  test('pagar, desfazer, editar e excluir mantêm o saldo certo', async () => {
    const conta = await novaConta();
    const id = await lancar(conta);
    assert.strictEqual(app.balance(conta), 1000, 'pendente não mexe no saldo');
    await ana.call('transactions:togglePaid', id);
    assert.strictEqual(app.balance(conta), 900);
    await ana.call('transactions:togglePaid', id);
    assert.strictEqual(app.balance(conta), 1000);
    await ana.call('transactions:togglePaidWithDate', id, day(12));
    assert.deepStrictEqual([app.balance(conta), app.tx(id).payment_date], [900, day(12)]);
    await ok(ana.call('transactions:update', { ...app.tx(id), amount: 250.5 }));
    assert.strictEqual(app.balance(conta), 749.5);
    await ok(ana.call('transactions:delete', id));
    assert.strictEqual(app.balance(conta), 1000);
  });

  test('dados inválidos são recusados antes de gravar', async () => {
    const base = { user_id: ana.id, type: 'expense', amount: 10, date: day(1), description: 'x' };
    for (const ruim of [{ amount: -1 }, { amount: 'abc' }, { date: '10/12/2026' }, { user_id: null }]) {
      assert.ok((await ana.call('transactions:create', { ...base, ...ruim })).invalid, JSON.stringify(ruim));
    }
    assert.ok((await ana.call('transactions:update', { id: 1, amount: 0 })).invalid);
    assert.ok((await ana.call('transactions:delete', 'abc')).invalid);
  });

  test('ordem escolhida na tela fica gravada (lançamentos e contas fixas)', async () => {
    const conta = await novaConta();
    const txs = [await lancar(conta), await lancar(conta)];
    await ok(ana.call('transactions:updatePositions', { userId: ana.id, positions: [{ id: txs[0], position: 7 }, { id: txs[1], position: 3 }] }));
    assert.deepStrictEqual(txs.map(id => app.tx(id).position), [7, 3]);
    const item = await fixa(conta);
    await ok(ana.call('recurring:updatePositions', { userId: ana.id, positions: [{ id: item, position: 4 }] }));
    assert.strictEqual(app.db.db.prepare('SELECT position p FROM recurring_items WHERE id = ?').get(item).p, 4);
  });

  test('editar a conta fixa atualiza o que está em aberto e preserva o que foi pago', async () => {
    const conta = await novaConta();
    const id = await fixa(conta);
    const [atual] = await doMes(id);
    assert.deepStrictEqual([atual.amount, atual.date], [100, day(10)]);
    await ana.call('transactions:togglePaid', atual.id);
    const [proxima] = await doMes(id, 1);
    await ok(ana.call('recurring:update', { id, amount: 130, due_day: 15 }));
    assert.strictEqual(app.tx(atual.id).amount, 100);
    assert.deepStrictEqual([app.tx(proxima.id).amount, app.tx(proxima.id).date], [130, day(15, 1)]);
    const lista = await ana.call('recurring:getAll', { userId: { userId: ana.id, type: 'expense', month, year } });
    assert.strictEqual(lista.find(i => i.id === id).amount, 130);
  });

  test('prioridade alterna; excluir a partir do próximo mês preserva o atual', async () => {
    const id = await fixa(await novaConta());
    const item = () => app.db.db.prepare('SELECT * FROM recurring_items WHERE id = ?').get(id);
    const antes = item().is_priority;
    await ok(ana.call('recurring:togglePriority', id));
    assert.notStrictEqual(item().is_priority, antes);
    await doMes(id); await doMes(id, 1);
    await ok(ana.call('recurring:delete', { id, fromDate: day(1, 1) }));
    assert.strictEqual((await doMes(id)).length, 1);
    assert.strictEqual((await doMes(id, 1)).length, 0);
    await ok(ana.call('recurring:delete', { id }));
    assert.strictEqual(item().is_active, 0);
  });

  test('postergar leva a parcela para o mês seguinte com o mesmo valor', async () => {
    const id = await fixa(await novaConta());
    const [t] = await doMes(id);
    await ok(ana.call('recurring:postponeInstallment', { txId: t.id, itemId: id }));
    assert.strictEqual(app.tx(t.id).amount, 0);
    const nova = app.db.db.prepare("SELECT * FROM transactions WHERE date = ? AND notes LIKE 'Parcela postergada%'").get(day(10, 1));
    assert.strictEqual(nova.amount, 100);
  });

  test('radar de assinaturas soma o mês, o ano e avisa reajuste', async () => {
    const bia = app.user('Bia');
    const id = (await ok(bia.call('recurring:create', { user_id: bia.id, account_id: null, name: 'Streaming', type: 'expense', amount: 50, due_day: 5 }))).id;
    const conta = (await ok(bia.call('accounts:create', { user_id: bia.id, name: 'C', type: 'checking', bank: 'nubank', balance: 0 }))).id;
    for (const [amount, off] of [[40, -1], [50, 0]]) {
      await ok(bia.call('transactions:create', { user_id: bia.id, account_id: conta, recurring_item_id: id, type: 'expense', amount, description: 'S', date: day(5, off), is_paid: 1 }));
    }
    const radar = await bia.call('recurring:getSubscriptionRadar', { userId: bia.id });
    assert.deepStrictEqual([radar.count, radar.totalMonthly, radar.totalAnnual], [1, 50, 600]);
    assert.match(radar.subscriptions[0].price_change_alert, /R\$ 10\.00 \(\+25\.0%\)/);
  });

  const cartaoComFatura = async (valor) => {
    const cartao = await novaConta({ name: 'Master', type: 'credit', balance: 0, credit_limit: 5000, closing_day: 10, due_day: 20 });
    const compra = await lancar(cartao, { amount: valor, date: getCardBillingCycle(10, 20, month, year).start });
    const faturaDe = async (off = 0) => {
      const d = new Date(year, month - 1 + off, 1);
      return (await ana.call('invoices:getMonthly', { userId: ana.id, month: d.getMonth() + 1, year: d.getFullYear() })).find(i => i.card_account_id === cartao);
    };
    return { cartao, compra, faturaDe, inv: await faturaDe() };
  };

  test('pagar parte da fatura: o resto vai com encargo para a próxima', async () => {
    const conta = await novaConta();
    const { inv, faturaDe } = await cartaoComFatura(300);
    await ok(ana.call('cards:payInvoicePartial', { invoiceId: inv.id, paymentAccountId: conta, paidAmount: 100, nextMonthRevolvingRate: 10, userId: ana.id }));
    assert.strictEqual(app.balance(conta), 900);
    assert.strictEqual((await faturaDe(1)).amount, 220);
  });

  const renegociar = async () => {
    const conta = await novaConta();
    const { inv, faturaDe } = await cartaoComFatura(300);
    await ok(ana.call('invoices:renegotiate', { invoiceId: inv.id, downPayment: 60, downPaymentAccountId: conta, downPaymentDate: day(20), installmentsCount: 3, installmentAmount: 90, userId: ana.id }));
    assert.strictEqual(app.balance(conta), 940);
    assert.notStrictEqual((await faturaDe()).is_paid, 0);
    const valores = [];
    for (const off of [1, 2, 3, 4, 5]) {
      const d = new Date(year, month - 1 + off, 1);
      await ana.call('recurring:getMonthly', { userId: ana.id, month: d.getMonth() + 1, year: d.getFullYear() });
      valores.push((await faturaDe(off))?.amount || 0);
    }
    return valores;
  };

  test('renegociar a fatura: a entrada sai da conta e cada parcela entra em uma fatura', async () => {
    assert.deepStrictEqual((await renegociar()).filter(Boolean), [90, 90, 90]);
  });

  test('recalcular a fatura aberta e antecipar parcela com desconto', async () => {
    const { cartao, compra, inv, faturaDe } = await cartaoComFatura(300);
    app.db.db.prepare('UPDATE transactions SET amount = 280 WHERE id = ?').run(compra);
    assert.strictEqual((await ok(ana.call('invoices:recalculate', { invoiceId: inv.id, userId: ana.id }))).amount, 280);
    const futura = await lancar(cartao, { amount: 100, date: day(25, 1) });
    await ok(ana.call('cards:anticipateInstallments', { cardAccountId: cartao, transactionIds: [futura], targetMonth: month, targetYear: year, discountAmount: 5, userId: ana.id }));
    assert.strictEqual((await faturaDe()).amount, 375);
  });

  test('compra parcelada: mostra o que falta e adianta', async () => {
    const { cartao } = await cartaoComFatura(10);
    const item = await fixa(cartao, { name: 'Geladeira', repeat_months: 5 });
    const [aberta] = await ana.call('cards:getAdvanceableInstallments', { cardAccountId: cartao });
    assert.deepStrictEqual([aberta.id, aberta.current_installment, aberta.remaining_installments], [item, 1, 4]);
    const res = await ok(ana.call('cards:advanceInstallments', { cardAccountId: cartao, recurringItemId: item, countToAdvance: 2, discountRateMonthly: 0, userId: ana.id }));
    assert.strictEqual(res.finalChargeAmount, 200);
    const [depois] = await ana.call('cards:getAdvanceableInstallments', { cardAccountId: cartao });
    assert.strictEqual(depois.remaining_installments, 2);
  });

  test('estornar devolve o valor à conta', async () => {
    const conta = await novaConta();
    const id = await lancar(conta, { is_paid: 1 });
    assert.strictEqual((await ok(ana.call('transactions:refund', { transactionId: id, userId: ana.id }))).refundedAmount, 100);
    assert.strictEqual(app.balance(conta), 1000);
  });

  test('a primeira parcela da renegociação cai no mês escolhido', async () => {
    assert.deepStrictEqual(await renegociar(), [90, 90, 90, 0, 0]);
  });
  test('estornar duas vezes não devolve em dobro, nem ao excluir depois', async () => {
    const conta = await novaConta();
    const id = await lancar(conta, { is_paid: 1 });
    for (let i = 0; i < 2; i++) await ana.call('transactions:refund', { transactionId: id, userId: ana.id });
    assert.strictEqual(app.balance(conta), 1000);
    await ana.call('transactions:delete', id);
    assert.strictEqual(app.balance(conta), 1000);
  });
  test('estornar transferência não cria dinheiro', async () => {
    const [de, para] = [await novaConta(), await novaConta()];
    await ok(ana.call('accounts:transfer', { user_id: ana.id, from_account_id: de, to_account_id: para, amount: 100, date: day(3) }));
    const { id } = app.db.db.prepare("SELECT id FROM transactions WHERE type = 'transfer' AND account_id = ?").get(de);
    await ana.call('transactions:refund', { transactionId: id, userId: ana.id });
    assert.deepStrictEqual([app.balance(de), app.balance(para)], [1000, 1000]);
  });

  test('fatura: pagar com multa e desconto debita uma vez; reabrir devolve', async () => {
    const conta = await novaConta();
    const cartao = await novaConta({ name: 'Visa', type: 'credit', balance: 0, credit_limit: 1000, closing_day: 10, due_day: 20 });
    const { start } = getCardBillingCycle(10, 20, month, year);
    const compra = await lancar(cartao, { amount: 300, date: start });
    const usado = async () => (await ana.call('accounts:getAll', { userId: ana.id })).find(a => a.id === cartao).credit_used;
    assert.deepStrictEqual([await usado(), app.balance(conta)], [300, 1000], 'compra prende limite e não debita a conta');

    const fatura = async () => (await ana.call('invoices:getMonthly', { userId: ana.id, month, year })).find(i => i.card_account_id === cartao);
    const inv = await fatura();
    assert.strictEqual(inv.amount, 300);
    const pagar = () => ana.call('invoices:pay', { invoiceId: inv.id, paymentAccountId: conta, paymentDate: day(20), penaltyAmount: 10, discountAmount: 4, userId: ana.id });
    await ok(pagar());
    assert.deepStrictEqual([app.balance(conta), app.tx(compra).is_paid, await usado()], [694, 1, 0]);
    assert.strictEqual((await pagar()).success, false, 'não paga duas vezes');
    assert.strictEqual(app.balance(conta), 694);
    await ok(ana.call('invoices:reopen', { invoiceId: inv.id, userId: ana.id }));
    assert.deepStrictEqual([app.balance(conta), app.tx(compra).is_paid, await usado()], [1000, 0, 300]);
    assert.ok((await ana.call('invoices:pay', {})).invalid);
    assert.ok((await ana.call('invoices:reopen', {})).invalid);
  });
});
