/** Contas, categorias, transferências, importação e conciliação de extrato. */
const { test, describe } = require('node:test');
const assert = require('node:assert');
const { createApp, ok, day, month, year } = require('../apoio');

describe('Contas e categorias', () => {
  const app = createApp();
  const ana = app.user('Ana');
  const beto = app.user('Beto');
  const conta = async (name, balance, extra = {}) => (await ok(ana.call('accounts:create', { user_id: ana.id, name, type: 'checking', bank: 'nubank', balance, ...extra }))).id;
  const listada = async (id) => (await ana.call('accounts:getAll', { userId: ana.id })).find(a => a.id === id);
  const gasto = (account_id, amount, extra = {}) => ok(ana.call('transactions:create', { user_id: ana.id, account_id, type: 'expense', amount, description: 'Gasto', date: day(10), is_paid: 1, ...extra }));

  test('criar guarda agência e número cifrados, mas a tela lê os valores certos', async () => {
    const id = await conta('Corrente', 1000, { agency: '0001', account_number: '12345-6' });
    const lida = await listada(id);
    assert.deepStrictEqual([lida.agency, lida.account_number, lida.balance], ['0001', '12345-6', 1000]);
    assert.notStrictEqual(app.db.db.prepare('SELECT account_number v FROM accounts WHERE id = ?').get(id).v, '12345-6');
    assert.ok((await ana.call('accounts:create', { user_id: ana.id, name: '' })).invalid);
  });

  test('editar muda só o que veio; excluir tira da lista', async () => {
    const id = await conta('Antiga', 300, { agency: '77' });
    await ok(ana.call('accounts:update', { id, name: 'Nova', agency: '88' }));
    const lida = await listada(id);
    assert.deepStrictEqual([lida.name, lida.balance, lida.agency], ['Nova', 300, '88']);
    await ok(ana.call('accounts:delete', id));
    assert.strictEqual(await listada(id), undefined);
  });

  test('transferir conserva o dinheiro total e recusa dados inválidos', async () => {
    const [de, para] = [await conta('Origem', 500), await conta('Destino', 10)];
    const mover = (amount, to = para) => ana.call('accounts:transfer', { user_id: ana.id, from_account_id: de, to_account_id: to, amount, date: day(3) });
    await ok(mover(120.55));
    assert.deepStrictEqual([app.balance(de), app.balance(para)], [379.45, 130.55]);
    assert.ok((await mover(-5)).invalid);
    assert.strictEqual((await mover(5, de)).success, false);
  });

  test('gráfico e extrato da conta batem com os lançamentos', async () => {
    const id = await conta('Gráfico', 0);
    await gasto(id, 120.5);
    await gasto(id, 500, { type: 'income', date: day(20) });
    for (const periodMode of ['month', 'year']) {
      const g = await ana.call('accounts:getAnalytics', { accountId: id, periodMode, month, year });
      assert.deepStrictEqual([g.totalIncome, g.totalExpense], [500, 120.5], periodMode);
      assert.strictEqual(g.netFlow.reduce((s, v) => s + v, 0), 379.5);
      if (periodMode === 'year') assert.strictEqual(g.labels.length, 12);
    }
    for (const filtro of [{ month, year }, { year }, {}]) {
      assert.strictEqual((await ana.call('accounts:getTransactions', { accountId: id, ...filtro })).length, 2);
    }
    assert.strictEqual((await ana.call('accounts:getTransactions', { accountId: id, year: year - 1 })).length, 0);
  });

  test('limite de contas da família é respeitado', async () => {
    const caio = app.user('Caio');
    app.db.db.prepare('UPDATE families SET quota_accounts = 1 WHERE id = ?').run(caio.familyId);
    const criar = async () => caio.call('accounts:create', { user_id: caio.id, name: 'C', type: 'checking', bank: 'nubank', balance: 0 });
    await ok(criar());
    await assert.rejects(criar, /Quota de contas/);
  });

  test('gráfico do cartão mostra o gasto e nenhuma entrada', async () => {
    const id = await conta('Cartão', 0, { type: 'credit', credit_limit: 1000, closing_day: 28, due_day: 5 });
    await gasto(id, 90, { is_paid: 0 });
    const g = await ana.call('accounts:getAnalytics', { accountId: id, month, year });
    assert.deepStrictEqual([g.totalIncome, g.totalExpense, g.netFlow], [0, 90, g.expenses]);
  });

  test('categorias: criar, repetir, editar, excluir e proteger as padrão', async () => {
    const nova = { user_id: ana.id, name: 'Pets', type: 'expense', color: '#111111', icon: '🐶' };
    const { id } = await ok(ana.call('categories:create', nova));
    assert.strictEqual((await ana.call('categories:create', { ...nova, name: ' pets ' })).success, false);
    await ok(ana.call('categories:update', { ...nova, id, name: 'Bichos' }));
    const nomes = async (quem) => (await quem.call('categories:getAll', quem.id)).map(c => c.name);
    assert.ok((await nomes(ana)).includes('Bichos'));
    assert.ok(!(await nomes(beto)).includes('Bichos'), 'categoria não aparece em outra família');
    await ok(ana.call('categories:delete', id));
    assert.ok(!(await nomes(ana)).includes('Bichos'));
    const padrao = app.category('Alimentação');
    assert.ok((await ana.call('categories:delete', padrao)).denied);
    assert.ok((await ana.call('categories:update', { ...nova, id: padrao })).denied);
  });

  test('importar extrato OFX e CSV: saldo certo e nada duplicado ao repetir', async () => {
    const id = await conta('Extrato', 100);
    const data = day(10).replace(/-/g, '');
    const item = (fitid, valor, memo) => `<STMTTRN><TRNTYPE>OTHER<DTPOSTED>${data}<TRNAMT>${valor}<FITID>${fitid}<MEMO>${memo}</STMTTRN>`;
    const ofx = await ana.call('importer:parseOfx', { ofxString: `<OFX><BANKTRANLIST>${item('A1', '-30.25', 'PADARIA')}${item('A2', '80.00', 'PIX RECEBIDO')}</BANKTRANLIST></OFX>` });
    assert.strictEqual(ofx.totalTransactions, 2);
    const enviar = (transactions) => ana.call('importer:importBatch', { userId: ana.id, accountId: id, transactions });
    assert.strictEqual((await ok(enviar(ofx.transactions))).count, 2);
    assert.strictEqual(app.balance(id), 149.75);
    assert.deepStrictEqual(await enviar([...ofx.transactions, { amount: 0, date: day(1) }]), { success: true, count: 0, skippedDuplicates: 2, skippedInvalid: 1 });
    assert.strictEqual(app.balance(id), 149.75);

    const csv = await ana.call('importer:parseCsv', { csvString: `Data;Descrição;Valor\n${day(11).split('-').reverse().join('/')};MERCADO;-50,00` });
    assert.deepStrictEqual([csv.transactions[0].amount, csv.transactions[0].type, csv.transactions[0].date], [50, 'expense', day(11)]);
  });

  test('conciliar quita o lançamento pendente parecido e cria o que falta', async () => {
    const id = await conta('Conciliação', 1000);
    const pendente = (await gasto(id, 200, { description: 'Conta de luz', is_paid: 0 })).id;
    const itens = await ana.call('accounts:reconcileOfx', {
      userId: ana.id, accountId: id,
      transactions: [{ fitid: 'L1', date: day(11), amount: -200, description: 'LUZ CEEE' }, { fitid: 'X9', date: day(12), amount: -15, description: 'CAFE' }],
    });
    assert.deepStrictEqual(itens.map(i => i.suggested_action), ['match', 'create']);
    assert.strictEqual(itens[0].match_candidate.id, pendente);
    const res = await ok(ana.call('accounts:executeReconciliation', {
      userId: ana.id, accountId: id,
      reconciliations: itens.map(i => ({ ...i, action: i.suggested_action, candidateId: i.match_candidate?.id })),
    }));
    assert.deepStrictEqual([res.matchedCount, res.createdCount], [1, 1]);
    assert.strictEqual(app.tx(pendente).is_paid, 1);
    assert.strictEqual(app.balance(id), 785);
  });
});
