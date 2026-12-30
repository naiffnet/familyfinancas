/** Duplicados, sincronização, isolamento entre famílias, segurança, registros e migração antiga. */
const { test, describe, before } = require('node:test');
const assert = require('node:assert');
const Sqlite = require('better-sqlite3');
const { createApp, ok, day, month, year } = require('../apoio');
const { createExpressApp } = require('../../src/server/core');
const security = require('../../src/server/security');
const logger = require('../../src/server/logger');
const { maskUserPii } = require('../../src/shared/pii-mask');
const { buildClientApiFromManifest } = require('../../src/shared/rpc-manifest');
const migration001 = require('../../src/database/migrations/001_legacy_schema_upgrades');

describe('Duplicados e sincronização', () => {
  const app = createApp();
  const ana = app.user('Ana');
  let conta;
  const lancar = async (extra = {}) => (await ok(ana.call('transactions:create', { user_id: ana.id, account_id: conta, type: 'expense', amount: 50, description: 'Mercado Central', date: day(5), is_paid: 1, ...extra }))).id;
  before(async () => { conta = (await ok(ana.call('accounts:create', { user_id: ana.id, name: 'C', type: 'checking', bank: 'nubank', balance: 1000 }))).id; });

  test('encontra o repetido, avisa antes de salvar e mescla devolvendo o valor', async () => {
    const [a, b] = [await lancar(), await lancar()];
    assert.strictEqual(app.balance(conta), 900);
    const [par] = await ana.call('sync:findDuplicates', { userId: ana.id, accountId: conta });
    assert.deepStrictEqual([par.tx1.id, par.tx2.id].sort(), [a, b].sort());
    const aviso = await ana.call('sync:checkCandidate', { userId: ana.id, accountId: conta, amount: 50, date: day(5), description: 'Mercado Central' });
    assert.ok(aviso.hasDuplicate && aviso.score >= 80);
    assert.strictEqual((await ana.call('sync:checkCandidate', { amount: 999, date: day(5), description: 'Outro' })).hasDuplicate, false);

    app.db.db.prepare('INSERT INTO sync_conflicts (family_id, primary_tx_id, duplicate_tx_id) VALUES (?, ?, ?)').run(ana.familyId, a, b);
    const historico = () => ana.call('sync:getHistory', {}).then(h => h.map(c => c.status));
    await ok(ana.call('sync:dismissDuplicate', { primaryTxId: b, duplicateTxId: a }));
    assert.deepStrictEqual(await historico(), ['dismissed']);
    const { id } = app.db.db.prepare('SELECT id FROM sync_conflicts').get();
    await ok(ana.call('sync:dismissDuplicate', { conflictId: id }));
    assert.strictEqual((await ok(ana.call('sync:mergeBatch', { userId: ana.id, pairs: [{ primaryTxId: a, duplicateTxId: b }] }))).mergedCount, 1);
    assert.deepStrictEqual([app.balance(conta), app.tx(b).is_deleted, await historico()], [950, 1, ['merged']]);
    await ok(ana.call('sync:mergeTransactions', { userId: ana.id, primaryTxId: a, duplicateTxId: await lancar() }));
    assert.strictEqual(app.balance(conta), 950);
  });

  test('envia conta fixa e categoria do celular; versão antiga não sobrescreve a nova', async () => {
    const enviar = (nome, updated_at) => ok(ana.call('sync:pushPull', { userId: ana.id, changes: {
      recurring: [{ sync_id: 'r1', name: nome, amount: 80, due_day: 5, updated_at }],
      categories: [{ sync_id: 'c1', name: nome, type: 'expense', updated_at }],
    } }));
    assert.deepStrictEqual((await enviar('Nova', '2030-01-02T00:00:00Z')).applied, { transactions: 0, recurring: 1, accounts: 0, categories: 1 });
    assert.deepStrictEqual((await enviar('Velha', '2029-01-02T00:00:00Z')).applied, { transactions: 0, recurring: 0, accounts: 0, categories: 0 });
    for (const tabela of ['recurring_items', 'categories']) {
      assert.deepStrictEqual(app.db.db.prepare(`SELECT name FROM ${tabela} WHERE sync_id IN ('r1', 'c1')`).all(), [{ name: 'Nova' }]);
    }
    assert.strictEqual((await ana.call('sync:getStatus', {})).hasChanges, true);
    assert.ok((await ana.call('sync:pushPull', { changes: [] })).invalid);
  });

  test('salários de pessoas diferentes em contas diferentes não são repetidos', () => {
    const base = { type: 'income', amount: 3000, date: day(5), description: 'Salário' };
    const pontos = (dono) => app.db.calculateSimilarity({ ...base, user_id: 1, account_id: 1 }, { ...base, user_id: dono, account_id: 2 });
    assert.strictEqual(pontos(2), 0);
    assert.ok(pontos(1) > 0);
  });

  test('servidor: rede local liga e desliga; métricas e endereço respondem', async () => {
    await ok(ana.call('server:setLanEnabled', { enabled: true }));
    assert.strictEqual((await ana.call('server:getInfo')).lanEnabled, true);
    await ok(ana.call('server:setLanEnabled', { enabled: false }));
    assert.strictEqual((await ana.call('server:getInfo')).lanEnabled, false);
    assert.ok((await ana.call('server:getMetrics')).denied, 'números do servidor são só do administrador');
    assert.ok((await app.user('Adm', { admin: true }).call('server:getMetrics')).sqlite);
  });
});

describe('Uma família nunca alcança os dados de outra', () => {
  const app = createApp();
  const ana = app.user('Ana');
  const beto = app.user('Beto');
  const b = {};
  before(async () => {
    const criar = async (canal, dados) => (await ok(beto.call(canal, { user_id: beto.id, name: 'B', ...dados }))).id;
    b.conta = await criar('accounts:create', { type: 'checking', bank: 'nubank', balance: 500 });
    b.cartao = await criar('accounts:create', { type: 'credit', bank: 'nubank', balance: 0, credit_limit: 100, closing_day: 5, due_day: 10 });
    b.categoria = await criar('categories:create', { type: 'expense', color: '#000000', icon: 'x' });
    b.fixa = await criar('recurring:create', { type: 'expense', amount: 10, due_day: 5, account_id: b.conta });
    b.meta = await criar('goals:create', { target_amount: 10 });
    b.emprestimo = await criar('loans:create', { direction: 'lent', person_name: 'Fulano', amount: 50, loan_date: day(5) });
    b.evento = await criar('eventBudgets:create', { target_amount: 500, start_date: day(1), end_date: day(20) });
    b.tx = await criar('transactions:create', { type: 'expense', amount: 10, description: 'B', date: day(5), is_paid: 0, account_id: b.conta });
    b.fatura = app.db.db.prepare("INSERT INTO invoices (card_account_id, month, year, due_date, amount) VALUES (?, 1, 2026, '2026-01-10', 9)").run(b.cartao).lastInsertRowid;
    ana.conta = (await ok(ana.call('accounts:create', { user_id: ana.id, name: 'A', type: 'checking', bank: 'nubank', balance: 100 }))).id;
    ana.tx = (await ok(ana.call('transactions:create', { user_id: ana.id, account_id: ana.conta, type: 'expense', amount: 1, description: 'A', date: day(5), is_paid: 1 }))).id;
  });

  test('todas as rotas com dados de família recusam ids alheios', async () => {
    const doBeto = { userId: beto.id, month, year };
    const cartao = { userId: ana.id, invoiceId: b.fatura, cardAccountId: b.cartao };
    const rotas = {
      ...Object.fromEntries(['accounts:getAll', 'categories:getAll', 'recurring:getAll', 'recurring:getMonthly', 'recurring:updatePositions', 'recurring:getSubscriptionRadar',
        'transactions:getAll', 'transactions:updatePositions', 'invoices:getMonthly', 'budgets:getAll', 'goals:getSimulations', 'dashboard:getSummary', 'dashboard:getGeneralSummary',
        'dashboard:getMonthlyChart', 'dashboard:getCategoryChart', 'reports:getCashflow', 'reports:getPatrimony', 'reports:getInterestAudit', 'reports:getPredictiveCashflow',
        'reports:getBudget503020', 'reports:getPatrimonyAllocation', 'reports:getFamilyFairShare', 'reports:getPersonalDRE', 'reports:simulateStressScenarios',
        'backup:exportExcel', 'backup:exportJson', 'backup:exportCsv', 'importer:importBatch', 'sync:pushPull', 'sync:findDuplicates', 'sync:checkCandidate',
        'accounts:reconcileOfx', 'accounts:executeReconciliation', 'settings:get', 'settings:set'].map(c => [c, doBeto])),
      ...Object.fromEntries(['invoices:pay', 'invoices:renegotiate', 'invoices:reopen', 'invoices:recalculate', 'cards:anticipateInstallments',
        'cards:payInvoicePartial', 'cards:getAdvanceableInstallments', 'cards:advanceInstallments'].map(c => [c, cartao])),
      'accounts:getAnalytics': { accountId: b.conta }, 'accounts:getTransactions': { accountId: b.conta },
      'accounts:create': { user_id: beto.id, name: 'x' }, 'accounts:update': { id: b.conta }, 'accounts:delete': b.conta,
      'accounts:transfer': { from_account_id: ana.conta, to_account_id: b.conta, amount: 1 },
      'categories:create': { user_id: beto.id }, 'categories:update': { id: b.categoria }, 'categories:delete': b.categoria,
      'recurring:create': { user_id: ana.id, account_id: b.conta }, 'recurring:update': { id: b.fixa }, 'recurring:delete': { id: b.fixa }, 'recurring:togglePriority': b.fixa,
      'recurring:postponeInstallment': { txId: b.tx, itemId: b.fixa },
      'transactions:create': { user_id: ana.id, account_id: b.conta, amount: 1, date: day(1) }, 'transactions:update': { id: b.tx }, 'transactions:delete': b.tx,
      'transactions:togglePaid': b.tx, 'transactions:togglePaidWithDate': b.tx, 'transactions:refund': { userId: ana.id, transactionId: b.tx },
      'budgets:set': { user_id: beto.id }, 'goals:getAll': beto.id, 'goals:create': { user_id: beto.id }, 'goals:update': { id: b.meta }, 'goals:delete': b.meta,
      'goals:addDeposit': { goal_id: b.meta, amount: 1 },
      'loans:getAll': beto.id, 'loans:create': { user_id: beto.id, person_name: 'X', amount: 10 }, 'loans:settle': { id: b.emprestimo, amount: 10 }, 'loans:delete': b.emprestimo,
      'eventBudgets:getAll': beto.id, 'eventBudgets:create': { user_id: beto.id, name: 'X', target_amount: 100 }, 'eventBudgets:addEntry': { event_budget_id: b.evento, description: 'X', amount: 10 }, 'eventBudgets:delete': b.evento,
      'permissions:get': beto.id, 'permissions:update': { targetUserId: beto.id },
      'sync:mergeTransactions': { primaryTxId: ana.tx, duplicateTxId: b.tx }, 'sync:mergeBatch': { pairs: [{ primaryTxId: ana.tx, duplicateTxId: b.tx }] },
      'sync:dismissDuplicate': { primaryTxId: ana.tx, duplicateTxId: b.tx }, 'logs:getByFamily': beto.familyId,
      'auth:updateUser': { id: beto.id }, 'families:update': { id: beto.familyId, name: 'x' }, 'auth:deleteUser': beto.id, 'auth:deleteSelf': beto.id, 'auth:exportMyData': beto.id, 'auth:updatePositions': { positions: [{ id: beto.id }] },
    };
    for (const [canal, dados] of Object.entries(rotas)) assert.deepStrictEqual(await ana.call(canal, dados), { denied: true }, canal);

    // Rota nova precisa entrar na lista acima ou aqui (públicas, só do administrador ou presas à família da sessão).
    const outras = ['auth:getUsers', 'families:getAll', 'audit:getLogs', 'sync:getStatus', 'sync:getHistory', 'importer:parseOfx', 'importer:parseCsv', 'server:setLanEnabled', 'auth:acceptTerms', 'auth:revokeOtherSessions',
      // A família vem sempre da sessão; as tentativas da vizinha estão em espaco-reservado.test.js
      ...['getMine', 'getFamily', 'getOpenBills', 'create', 'cancel', 'review', 'createOuting', 'deleteOuting'].map(n => `house:${n}`)];
    const semTeste = Object.entries(app.registry.definitions)
      .filter(([canal, { access }]) => !['public', 'system-admin'].includes(access) && !rotas[canal] && !outras.includes(canal)).map(([canal]) => canal);
    assert.deepStrictEqual(semTeste, []);
  });

  test('evolução do patrimônio não mistura famílias', async () => {
    app.db.db.prepare('UPDATE user_permissions SET can_view_all = 1 WHERE user_id = ?').run(ana.id);
    const mesPassado = async () => (await ana.call('reports:getPatrimony', { userId: ana.id })).at(-2).net;
    const antes = await mesPassado();
    await ok(beto.call('transactions:create', { user_id: beto.id, account_id: b.conta, type: 'income', amount: 5000, description: 'B', date: day(6), is_paid: 1 }));
    assert.strictEqual(await mesPassado(), antes);
  });
  const alheioIntacto = async (acao) => {
    const foto = () => [app.balance(b.conta), app.tx(b.tx), app.db.db.prepare('SELECT COUNT(*) n FROM transactions WHERE account_id = ?').get(b.conta).n];
    const antes = foto();
    await acao();
    assert.deepStrictEqual(foto(), antes);
  };
  test('importar extrato não grava na conta de outra família', () => alheioIntacto(() =>
    ana.call('importer:importBatch', { userId: ana.id, accountId: b.conta, transactions: [{ amount: 5, date: day(5), type: 'expense' }] })));
  test('conciliar não paga lançamento de outra família', () => alheioIntacto(() =>
    ana.call('accounts:executeReconciliation', { userId: ana.id, accountId: ana.conta, reconciliations: [{ action: 'match', candidateId: b.tx, date: day(5) }] })));
  test('estornar não alcança lançamento de outra família', () => alheioIntacto(() =>
    ana.call('transactions:refund', { userId: ana.id, txId: ana.tx, transactionId: b.tx })));
});

describe('Backup e página', () => {
  const app = createApp();
  const adm = app.user('Adm', { admin: true });

  test('restaurar o backup devolve exatamente os dados salvos', async () => {
    const conta = (await ok(adm.call('accounts:create', { user_id: adm.id, name: 'C', type: 'checking', bank: 'nubank', balance: 70 }))).id;
    const { fileData } = await ok(adm.call('backup:export'));
    assert.strictEqual((await ok(adm.call('backup:testIntegrity', { fileData }))).isClean, true);
    app.db.db.prepare('UPDATE accounts SET balance = 1 WHERE id = ?').run(conta);
    await ok(adm.call('backup:restore', { fileData }));
    assert.strictEqual(app.balance(conta), 70);
    assert.strictEqual((await adm.call('backup:restore', { fileData: 'bm90IGEgZGI=' })).success, false);
    assert.strictEqual(app.balance(conta), 70, 'arquivo ruim não estraga o banco');
    assert.ok((await adm.call('backup:restore', {})).invalid);
    assert.ok((await app.user('Rui').call('backup:restore', { fileData })).denied);
  });

  test('o servidor entrega o app sem guardar página velha em cache', async () => {
    const servidor = createExpressApp(app.db).app.listen(0, '127.0.0.1');
    try {
      await new Promise(r => servidor.once('listening', r));
      const cache = async (arquivo) => {
        const res = await fetch(`http://127.0.0.1:${servidor.address().port}/${arquivo}`);
        assert.strictEqual(res.status, 200, arquivo);
        await res.arrayBuffer();
        return res.headers.get('cache-control');
      };
      assert.match(await cache(''), /no-store/);
      assert.match(await cache('index.html'), /no-store/);
      assert.match(await cache('app.bundle.js'), /no-cache/);
    } finally {
      servidor.closeAllConnections();
      servidor.close();
    }
  });
});

describe('Segurança, contrato e migração', () => {
  test('comparação de chave, rede privada e máscara de dados pessoais', () => {
    assert.deepStrictEqual([['a', 'a'], ['a', 'b'], ['a', 'ab'], ['', '']].map(p => security.safeCompare(...p)), [true, false, false, false]);
    assert.deepStrictEqual(['10.0.0.1', '192.168.1.9', '172.16.0.1', '172.32.0.1', '8.8.8.8', '10.0.0.999', 'x'].map(security.isPrivateLanIPv4), [true, true, true, false, false, false, false]);
    const dados = { cpf: '12345678909', email: 'ana@exemplo.test', phone: '51999998888' };
    const mascarado = maskUserPii(dados);
    for (const campo of Object.keys(dados)) assert.notStrictEqual(mascarado[campo], dados[campo], campo);
  });

  test('cinco senhas erradas bloqueiam; o bloqueio vale só para aquele aparelho', () => {
    for (let i = 0; i < 5; i++) security.recordLoginAttempt('bloq_teste', false, '1.1.1.1');
    assert.strictEqual(security.checkLoginLock('BLOQ_teste', '1.1.1.1').allowed, false);
    assert.strictEqual(security.checkLoginLock('bloq_teste', '2.2.2.2').allowed, true);
  });

  test('registro de erros não grava senha', (t) => {
    const linhas = [];
    t.mock.method(console, 'error', (l) => linhas.push(l));
    t.mock.method(console, 'warn', (l) => linhas.push(l));
    logger.error('falhou', { password: 'segredo123', canal: 'x' });
    logger.warn('aviso', { password: 'segredo123' });
    logger.info('silencioso em teste');
    assert.strictEqual(linhas.length, 2);
    assert.ok(!linhas.join().includes('segredo123') && linhas[0].includes('"canal":"x"'));
    assert.match(logger.newCorrelationId(), /^[0-9a-f]{8}$/);
  });

  test('toda função que a tela chama existe no servidor', () => {
    const { registry } = createApp();
    const doPrograma = /^(updater|window|app|shell):/; // canais só do programa de Windows
    const chamados = [];
    const api = buildClientApiFromManifest((canal, ...args) => chamados.push([canal, args]));
    for (const grupo of Object.values(api)) for (const fn of Object.values(grupo)) fn(1, 2, 3, 4);
    assert.deepStrictEqual([...new Set(chamados.map(c => c[0]).filter(c => !registry.handlers[c] && !doPrograma.test(c)))], []);
    const args = Object.fromEntries(chamados);
    assert.deepStrictEqual(args['settings:set'], [{ userId: 1, key: 2, value: 3 }]);
    assert.deepStrictEqual(args['recurring:getAll'], [{ userId: 1, type: 2, month: 3, year: 4 }]);
    assert.deepStrictEqual(args['importer:parseCsv'], [{ csvString: 1 }]);
  });

  test('banco antigo é atualizado sem perder linhas nem colunas extras', () => {
    const { db } = createApp();
    const antigo = new Sqlite(':memory:');
    try {
      const ddl = db.db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
      antigo.pragma('foreign_keys = OFF');
      for (const { sql } of ddl) {
        // Volta "accounts" ao formato antigo: sem os tipos novos e com uma coluna que o app não conhece
        antigo.exec(/^CREATE TABLE "?accounts"?/i.test(sql) ? "CREATE TABLE accounts (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, name TEXT NOT NULL, type TEXT NOT NULL CHECK(type IN ('checking','savings','credit')), balance REAL DEFAULT 0, color TEXT, is_active INTEGER DEFAULT 1, extra TEXT DEFAULT 'x', created_at TEXT)" : sql);
      }
      antigo.prepare("INSERT INTO accounts (user_id, name, type, balance) VALUES (1, 'Velha', 'checking', 123.45)").run();
      antigo.pragma('legacy_alter_table = ON');
      migration001.up(antigo);
      assert.deepStrictEqual(antigo.prepare('SELECT name, balance, extra FROM accounts').all(), [{ name: 'Velha', balance: 123.45, extra: 'x' }]);
      antigo.prepare("INSERT INTO accounts (user_id, name, type) VALUES (1, 'Vale', 'voucher')").run();
    } finally {
      antigo.close();
    }
  });
});
