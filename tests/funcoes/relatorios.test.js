/** Painel, relatórios, orçamento e cofrinhos: o mesmo número tem de aparecer igual em todo lugar. */
const { test, describe, before } = require('node:test');
const assert = require('node:assert');
const XLSX = require('xlsx');
const { createApp, ok, day, month, year } = require('../apoio');

describe('Dados iguais em todas as telas', () => {
  const app = createApp();
  const ana = app.user('Ana');
  const bia = app.user('Bia', { familyId: ana.familyId });
  // Bia lança na conta conjunta da Ana: só quem pode ver a família consegue
  app.db.updateUserPermissions({ targetUserId: bia.id, can_view_all: 1 });
  const p = { userId: ana.id, month, year };
  let corrente; let cartao; let moradia; let lazer;
  const lancar = (quem, account_id, type, amount, category_id, extra = {}) => ok(quem.call('transactions:create', {
    user_id: quem.id, account_id, type, amount, category_id, description: 'L', date: day(5), is_paid: 1, ...extra,
  }));

  before(async () => {
    const criar = async (extra) => (await ok(ana.call('accounts:create', { user_id: ana.id, name: 'C', type: 'checking', bank: 'nubank', balance: 0, ...extra }))).id;
    corrente = await criar({ balance: 1000 });
    moradia = app.category('Moradia');
    lazer = app.category('Lazer');
    app.db.db.prepare("UPDATE categories SET budget_group = 'essential' WHERE id = ?").run(moradia);
    app.db.db.prepare("UPDATE categories SET budget_group = 'lifestyle' WHERE id = ?").run(lazer);
    await lancar(ana, corrente, 'income', 6000, null);
    await lancar(bia, corrente, 'income', 2000, null);
    await lancar(ana, corrente, 'expense', 1000, moradia);
    await lancar(ana, corrente, 'expense', 600, lazer);
    await lancar(bia, corrente, 'expense', 400, moradia);
    cartao = await criar({ name: 'Visa', type: 'credit', credit_limit: 1000, closing_day: 28, due_day: 5 });
  });

  test('entradas (8.000) e saídas (2.000) do mês', async () => {
    const soma = (lista, type) => lista.filter(t => t.type === type).reduce((s, t) => s + t.amount, 0);
    const extrato = await ana.call('transactions:getAll', p);
    const resumo = await ana.call('dashboard:getSummary', p);
    const caixa = await ana.call('reports:getCashflow', p);
    const grafico = (await ana.call('dashboard:getMonthlyChart', { userId: ana.id, months: 3 })).at(-1);
    const regra = await ana.call('reports:getBudget503020', p);
    const dre = await ana.call('reports:getPersonalDRE', p);
    const rateio = await ana.call('reports:getFamilyFairShare', p);
    const conta = await ana.call('accounts:getAnalytics', { accountId: corrente, month, year });
    const excel = await ok(ana.call('backup:exportExcel', { ...p, type: 'monthly' }));
    const aba = XLSX.utils.sheet_to_json(XLSX.read(excel.content, { type: 'base64' }).Sheets.Resumo, { header: 1 });
    const linha = (nome) => aba.find(l => l[0] === nome)[1];

    for (const [tela, entrou, saiu] of [
      ['lançamentos', soma(extrato, 'income'), soma(extrato, 'expense')],
      ['painel', resumo.income, resumo.expense],
      ['fluxo de caixa', soma(caixa, 'income'), soma(caixa, 'expense')],
      ['gráfico mensal', grafico.income, grafico.expense],
      ['regra 50-30-20', regra.totalIncome, regra.totalExpense],
      ['resultado do mês', dre.grossIncome, dre.totalEssential + dre.totalLifestyle],
      ['rateio', rateio.totalIncome, rateio.totalExpenses],
      ['conta', conta.totalIncome, conta.totalExpense],
      ['Excel', linha('Total de Receitas'), linha('Total de Despesas')],
    ]) assert.deepStrictEqual([entrou, saiu], [8000, 2000], tela);

    const categorias = await ana.call('dashboard:getCategoryChart', p);
    assert.strictEqual(categorias.reduce((s, c) => s + c.total, 0), 2000);
    assert.strictEqual(dre.netResult, 6000);
    assert.strictEqual(dre.savingsRatePct, 75);
  });

  test('saldo (7.000) igual em contas, painel, patrimônio e alocação', async () => {
    const contas = await ana.call('accounts:getAll', { userId: ana.id });
    const geral = await ana.call('dashboard:getGeneralSummary', { userId: ana.id });
    const evolucao = await ana.call('reports:getPatrimony', { userId: ana.id });
    const alocacao = await ana.call('reports:getPatrimonyAllocation', { userId: ana.id });
    assert.strictEqual(contas.find(a => a.id === corrente).balance, 7000);
    assert.deepStrictEqual([geral.netWorth, evolucao.at(-1).net, alocacao.netWorth], [7000, 7000, 7000]);
    assert.strictEqual(evolucao.at(-2).net, 1000, 'mês anterior = saldo antes dos lançamentos');
    assert.deepStrictEqual(alocacao.distribution.map(d => [d.key, d.percentage]), [['checking', 100]]);
  });

  test('previsão de caixa parte do saldo atual', async () => {
    const previsao = await ana.call('reports:getPredictiveCashflow', { userId: ana.id });
    assert.ok(JSON.stringify(previsao).includes('7000'), JSON.stringify(previsao).slice(0, 300));
  });

  test('regra 50-30-20 separa os grupos e o rateio fecha a conta', async () => {
    const regra = await ana.call('reports:getBudget503020', p);
    assert.deepStrictEqual(regra.groups.map(g => g.spent), [1400, 600, 0]);
    const rateio = await ana.call('reports:getFamilyFairShare', p);
    assert.deepStrictEqual(rateio.members.map(m => m.balance), [100, -100]);
    assert.deepStrictEqual(rateio.settlements.map(s => [s.fromUserId, s.toUserId, s.amount]), [[bia.id, ana.id, 100]]);
    const igual = await ana.call('reports:getFamilyFairShare', { ...p, mode: 'equal' });
    assert.deepStrictEqual(igual.members.map(m => m.targetFairShare), [1000, 1000]);
  });

  test('simulação de aperto parte dos números reais', async () => {
    const s = await ana.call('reports:simulateStressScenarios', { userId: ana.id, incomeShockPct: 90 });
    assert.deepStrictEqual([s.base.income, s.base.liquidReserve, s.simulated.income, s.simulated.netMonthly], [8000, 7000, 800, -1200]);
    assert.deepStrictEqual([s.simulated.emergencyRunwayMonths, s.stressStatus], [5.8, 'warning']);
  });

  test('orçamento mostra o gasto real da família na categoria', async () => {
    const definir = (amount) => ok(ana.call('budgets:set', { user_id: ana.id, category_id: moradia, month, year, amount }));
    await definir(1500); await definir(1800);
    const lista = await ana.call('budgets:getAll', p);
    assert.deepStrictEqual(lista.map(b => [b.amount, b.spent]), [[1800, 1400]]);
  });

  test('compra no cartão: mesmo limite usado em contas, painel e fatura; saldo não muda', async () => {
    await lancar(ana, cartao, 'expense', 250, lazer, { is_paid: 0 });
    const conta = (await ana.call('accounts:getAll', { userId: ana.id, month, year })).find(a => a.id === cartao);
    const resumo = await ana.call('dashboard:getSummary', p);
    const geral = await ana.call('dashboard:getGeneralSummary', { userId: ana.id });
    assert.deepStrictEqual([conta.credit_used, resumo.cardSpending[cartao], geral.creditCardBalance], [250, 250, 250]);
    assert.deepStrictEqual([resumo.pending, geral.totalPending], [250, 250]);
    assert.strictEqual(app.balance(corrente), 7000);
    const faturas = [];
    for (const off of [0, 1]) {
      const d = new Date(year, month - 1 + off, 1);
      faturas.push(...await ana.call('invoices:getMonthly', { userId: ana.id, month: d.getMonth() + 1, year: d.getFullYear() }));
    }
    assert.strictEqual(faturas.reduce((s, f) => s + f.amount, 0), 250, 'a compra aparece em uma única fatura');
  });
});

describe('Cofrinhos, juros e exportações', () => {
  const app = createApp();
  const ana = app.user('Ana');
  const meta = { user_id: ana.id, name: 'Viagem', target_amount: 1200, deadline: day(15, 12) };

  test('cofrinho: sugestão mensal, depósitos, conclusão, edição e exclusão', async () => {
    const { id } = await ok(ana.call('goals:create', meta));
    const lida = async () => (await ana.call('goals:getAll', ana.id)).find(g => g.id === id);
    const [plano] = await ana.call('goals:getSimulations', { userId: ana.id });
    assert.deepStrictEqual([plano.monthsRemaining, plano.suggestedMonthlyDeposit, plano.progressPct], [12, 100, 0]);
    const guardar = (amount) => ok(ana.call('goals:addDeposit', { goal_id: id, amount, note: null, date: day(2) }));
    await guardar(300);
    assert.deepStrictEqual([(await lida()).current_amount, (await lida()).is_completed], [300, 0]);
    const regra = await ana.call('reports:getBudget503020', { userId: ana.id, month, year });
    assert.strictEqual(regra.groups[2].spent, 300, 'depósito conta como poupança');
    await guardar(900);
    assert.strictEqual((await lida()).is_completed, 1);
    await ok(ana.call('goals:update', { ...meta, id, name: 'Praia', yield_rate: 12 }));
    assert.strictEqual((await lida()).name, 'Praia');
    await ok(ana.call('goals:delete', id));
    assert.strictEqual(await lida(), undefined);
  });

  test('relatório de juros soma multa, desconto e dias de atraso', async () => {
    const conta = (await ok(ana.call('accounts:create', { user_id: ana.id, name: 'C', type: 'checking', bank: 'nubank', balance: 500 }))).id;
    await ok(ana.call('transactions:create', { user_id: ana.id, account_id: conta, type: 'expense', amount: 100, penalty_amount: 10, discount_amount: 4, description: 'Luz; "casa"', date: day(5), payment_date: day(8), is_paid: 1 }));
    assert.strictEqual(app.balance(conta), 394);
    for (const periodo of [{ month, year }, { year }, {}]) {
      const r = await ana.call('reports:getInterestAudit', { userId: ana.id, ...periodo });
      assert.deepStrictEqual([r.summary.totalPenalty, r.summary.totalDiscount, r.transactions[0].days_late], [10, 4, 3]);
    }
  });

  test('exportações CSV, Excel anual e JSON trazem o lançamento', async () => {
    const texto = (r) => Buffer.from(r.content, 'base64').toString('utf8');
    for (const type of ['monthly', 'annual']) {
      const csv = texto(await ok(ana.call('backup:exportCsv', { userId: ana.id, month, year, type })));
      assert.match(csv, /"Luz; ""casa"""/);
      assert.match(csv, /100,00;Pago/);
    }
    await ok(ana.call('recurring:create', { user_id: ana.id, account_id: null, name: 'Internet', type: 'expense', amount: 90, due_day: 3 }));
    const excel = await ok(ana.call('backup:exportExcel', { userId: ana.id, year, type: 'annual' }));
    const wb = XLSX.read(excel.content, { type: 'base64' });
    const total = XLSX.utils.sheet_to_json(wb.Sheets['Resumo Anual'], { header: 1 }).at(-1);
    assert.deepStrictEqual(total.slice(1), [0, 106, -106]);
    assert.strictEqual(XLSX.utils.sheet_to_json(wb.Sheets['Planejamento Recorrente'])[0].Nome, 'Internet');
    const json = JSON.parse(texto(await ok(ana.call('backup:exportJson', { userId: ana.id }))));
    assert.deepStrictEqual([json.transactions.length, json.recurringItems.length], [1, 1]);
  });
});
