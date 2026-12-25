/**
 * Ataques simulados: cada teste repete uma tentativa que um curioso, um invasor ou um filho
 * esperto faria, e confere que ela é barrada sem atrapalhar o uso normal.
 */
const { test, describe, before } = require('node:test');
const assert = require('node:assert');
const { createApp, ok, day, month, year, PASSWORD } = require('../apoio');
const security = require('../../src/server/security');
const { createExpressApp } = require('../../src/server/core');

/** Sobe o servidor de verdade; cada `browser()` guarda o próprio cookie de sessão. */
async function withServer(app, run) {
  const server = createExpressApp(app.db).app.listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = () => {
    let cookie = '';
    return async (channel, ...args) => {
      const res = await fetch(`${base}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({ channel, args }),
      });
      const set = res.headers.get('set-cookie');
      if (set) cookie = set.split(';')[0];
      return { status: res.status, body: await res.json() };
    };
  };
  try {
    await run(browser, base);
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

describe('Ataques: outra família e outros membros', () => {
  const app = createApp();
  const mae = app.user('Mae');
  const filho = app.user('Filho', { familyId: mae.familyId });
  const vizinho = app.user('Vizinho');
  const m = {};
  const v = {};

  before(async () => {
    for (const [quem, o] of [[mae, m], [vizinho, v]]) {
      const criar = async (canal, dados) => (await ok(quem.call(canal, { user_id: quem.id, name: 'SEGREDO', ...dados }))).id;
      o.conta = await criar('accounts:create', { type: 'checking', bank: 'x', balance: 900 });
      o.conta2 = await criar('accounts:create', { type: 'savings', bank: 'x', balance: 50 });
      o.categoria = await criar('categories:create', { type: 'expense', color: '#000000', icon: 'x' });
      o.fixa = await criar('recurring:create', { type: 'expense', amount: 10, due_day: 5, account_id: o.conta });
      o.meta = await criar('goals:create', { target_amount: 10 });
      o.tx = await criar('transactions:create', { type: 'expense', amount: 10, description: 'SEGREDO', date: day(5), is_paid: 1, account_id: o.conta });
    }
    filho.conta = (await ok(filho.call('accounts:create', { user_id: filho.id, name: 'Mesada', type: 'checking', bank: 'x', balance: 20 }))).id;
  });

  const negado = async (quem, canal, ...args) => {
    const res = await quem.call(canal, ...args);
    assert.ok(res && (res.denied || res.invalid), `${canal} deveria negar ${JSON.stringify(args)}: veio ${String(JSON.stringify(res)).slice(0, 200)}`);
  };

  test('id alheio escondido em outro nome de campo não passa', async () => {
    const eu = vizinho.id;
    for (const canal of ['accounts:getAll', 'categories:getAll', 'recurring:getAll', 'permissions:get', 'settings:get', 'goals:getSimulations', 'dashboard:getSummary']) {
      for (const disfarce of [{ userId: eu, user_id: mae.id }, { userId: mae.id, id: eu }, { user_id: mae.id }]) {
        await negado(vizinho, canal, { ...disfarce, month, year });
      }
    }
    const saldo = app.balance(m.conta);
    await negado(vizinho, 'accounts:transfer', { user_id: eu, fromAccountId: v.conta, from_account_id: m.conta, toAccountId: v.conta2, to_account_id: v.conta2, amount: 5 });
    assert.strictEqual(app.balance(m.conta), saldo);
  });

  test('referência a categoria ou conta fixa de outra família é recusada em qualquer lugar do pedido', async () => {
    const base = { user_id: vizinho.id, account_id: v.conta, type: 'expense', amount: 5, description: 'd', date: day(3) };
    await negado(vizinho, 'transactions:create', { ...base, recurring_item_id: m.fixa });
    await negado(vizinho, 'recurring:update', { id: v.fixa, category_id: m.categoria });
    await negado(vizinho, 'importer:importBatch', { userId: vizinho.id, accountId: v.conta, transactions: [{ ...base, category_id: m.categoria }] });
    await negado(vizinho, 'accounts:executeReconciliation', { userId: vizinho.id, accountId: v.conta, reconciliations: [{ action: 'create', categoryId: m.categoria, amount: 3, type: 'expense', date: day(3) }] });
    await negado(vizinho, 'sync:mergeBatch', { pairs: [{ tx1_id: m.tx, tx2_id: v.tx }] });
  });

  test('filho sem permissão não lê nem altera os dados da mãe', async () => {
    const dela = { userId: mae.id, month, year };
    for (const canal of ['accounts:getAll', 'transactions:getAll', 'dashboard:getSummary', 'reports:getPersonalDRE', 'invoices:getMonthly', 'budgets:getAll', 'backup:exportCsv', 'backup:exportJson']) {
      await negado(filho, canal, dela);
    }
    await negado(filho, 'transactions:update', { id: m.tx, amount: 1 });
    await negado(filho, 'transactions:delete', m.tx);
    await negado(filho, 'accounts:delete', m.conta);
    await negado(filho, 'accounts:transfer', { user_id: filho.id, from_account_id: m.conta, to_account_id: filho.conta, amount: 100 });
    await negado(filho, 'recurring:delete', { id: m.fixa });
    await negado(filho, 'goals:delete', m.meta);
    await negado(filho, 'logs:getByFamily', mae.familyId);
    await negado(filho, 'permissions:update', { targetUserId: filho.id, can_view_all: 1 });
  });

  test('pedindo com o próprio id, o filho não recebe nada da mãe', async () => {
    const meu = { userId: filho.id, month, year };
    const leituras = Object.keys(app.registry.handlers).filter(canal =>
      /^(reports|dashboard):/.test(canal) || /:(getAll|getMonthly|getSubscriptionRadar|exportCsv|exportJson|getHistory|findDuplicates|getStatus|getLogs)$/.test(canal));
    for (const canal of leituras) {
      const res = await filho.call(canal, canal === 'goals:getAll' ? filho.id : meu);
      const texto = JSON.stringify(res) + (res && typeof res.content === 'string' ? Buffer.from(res.content, 'base64').toString() : '');
      assert.ok(!texto.includes('SEGREDO'), `${canal} mostrou dados da mãe`);
    }
    const sync = await filho.call('sync:pushPull', { userId: filho.id, changes: {}, clientSyncTimestamp: '1970-01-01T00:00:00.000Z' });
    assert.ok(!JSON.stringify(sync).includes('SEGREDO'));
  });

  test('com as permissões dadas pela mãe, o filho vê e edita', async () => {
    await ok(mae.call('permissions:update', { targetUserId: filho.id, can_view_all: 1 }));
    assert.ok((await filho.call('accounts:getAll', { userId: filho.id })).some(a => a.id === m.conta));
    await negado(filho, 'transactions:update', { id: m.tx, amount: 1 });
    await ok(filho.call('transactions:create', { user_id: filho.id, account_id: m.conta, type: 'expense', amount: 1, description: 'Pão', date: day(5), is_paid: 1 }));
    await ok(mae.call('permissions:update', { targetUserId: filho.id, can_edit_all: 1 }));
    await ok(filho.call('transactions:update', { id: m.tx, description: 'SEGREDO', amount: 10 }));
    const assinado = app.db.db.prepare("SELECT user_id FROM audit_logs WHERE action = 'TRANSACTION_UPDATE' ORDER BY id DESC").get();
    assert.strictEqual(assinado.user_id, filho.id, 'o histórico mostra quem fez, não o dono do lançamento');
    await ok(mae.call('permissions:update', { targetUserId: filho.id, can_view_all: 0, can_edit_all: 0 }));
  });

  test('ninguém da família do administrador vira administrador nem lê as outras famílias', async () => {
    const adm = app.user('Adm', { admin: true });
    const marido = app.user('Marido', { familyId: adm.familyId });
    app.db.db.prepare('UPDATE users SET profile_type = 2 WHERE id = ?').run(marido.id);
    marido.session.profileType = 2;
    await negado(marido, 'auth:updateUser', { id: adm.id, username: adm.username, password: 'NovaSenha999' });
    await negado(marido, 'auth:deleteUser', adm.id);
    await negado(marido, 'permissions:update', { targetUserId: adm.id, can_view_all: 0 });
    const lista = await marido.call('transactions:getAll', { userId: adm.id });
    assert.ok(!JSON.stringify(lista).includes('SEGREDO'), 'pedir "como administrador" não mostra outras famílias');
  });

  test('responsável muda só o nome da própria família', async () => {
    await ok(mae.call('families:update', { id: mae.familyId, name: 'Casa Nova', quota_users: 999 }));
    const familia = app.db.db.prepare('SELECT name, quota_users FROM families WHERE id = ?').get(mae.familyId);
    assert.deepStrictEqual(familia, { name: 'Casa Nova', quota_users: 6 });
    await negado(mae, 'families:update', { id: vizinho.familyId, name: 'x' });
    await negado(filho, 'families:update', { id: mae.familyId, name: 'x' });
  });
});

describe('Ataques: senha, sessão e cadastro', () => {
  const app = createApp();
  const ana = app.user('Ana', { cpf: '12345678909', birth_date: '1980-02-03', recovery_question: 'Cor?', recovery_answer: 'Azul' });
  const NOVA = 'OutraSenha1';

  test('trocar de IP a cada tentativa não escapa do bloqueio, e o dono não fica trancado', () => {
    security.recordLoginAttempt('dona', true, '9.9.9.9');
    for (let i = 0; i < 20; i++) security.recordLoginAttempt('dona', false, `1.1.1.${i}`);
    assert.strictEqual(security.checkLoginLock('dona', '2.2.2.2').allowed, false);
    assert.strictEqual(security.checkLoginLock('dona', '9.9.9.9').allowed, true, 'aparelho que já entrou continua entrando');
    for (let i = 0; i < 5; i++) security.recordLoginAttempt('reset:dona', false, `1.1.2.${i}`);
    assert.strictEqual(security.checkLoginLock('reset:dona', '3.3.3.3').allowed, false, 'pergunta secreta: 5 erros no total');
  });

  test('sessão aberta não basta para trocar a senha ou apagar a conta', async () => {
    const mudar = (extra) => ana.call('auth:updateUser', { id: ana.id, username: ana.username, ...extra });
    assert.ok((await mudar({ password: NOVA })).wrongPassword);
    assert.ok((await mudar({ password: NOVA, current_password: 'errada' })).wrongPassword);
    assert.ok((await mudar({ recovery_question: 'x', recovery_answer: 'y' })).wrongPassword);
    assert.ok((await ana.call('auth:deleteSelf', ana.id)).wrongPassword);
    await ok(mudar({ name: 'Ana Lima' }));
    await ok(mudar({ password: NOVA, current_password: PASSWORD }));
    await ok(ana.call('auth:login', { username: ana.username, password: NOVA }));
  });

  test('login não devolve a resposta secreta e os dados pessoais ficam cifrados no banco', async () => {
    const { user } = await ok(ana.call('auth:login', { username: ana.username, password: NOVA }));
    assert.ok(!('recovery_answer' in user) && !('password_hash' in user));
    assert.strictEqual(user.birth_date, '1980-02-03');
    const linha = app.db.db.prepare('SELECT cpf, birth_date, recovery_question FROM users WHERE id = ?').get(ana.id);
    for (const [campo, legivel] of [['cpf', '12345678909'], ['birth_date', '1980-02-03'], ['recovery_question', 'Cor?']]) {
      assert.ok(linha[campo] && !linha[campo].includes(legivel), campo);
    }
  });

  test('dados antigos sem criptografia são cifrados ao iniciar, uma vez só', () => {
    const gravado = () => app.db.db.prepare('SELECT birth_date FROM users WHERE id = ?').get(ana.id).birth_date;
    app.db.db.prepare("UPDATE users SET birth_date = '1999-09-09' WHERE id = ?").run(ana.id);
    app.db.protectStoredPersonalData();
    const cifrado = gravado();
    assert.notStrictEqual(cifrado, '1999-09-09');
    app.db.protectStoredPersonalData();
    assert.strictEqual(gravado(), cifrado);
    assert.strictEqual(app.db.getUserById(ana.id).birth_date, '1999-09-09');
  });

  test('termos: ninguém se cadastra sem aceitar e quem foi cadastrado aceita ao entrar', async () => {
    const novo = { name: 'Leo', username: 'leo_termos', password: PASSWORD, familyId: ana.familyId };
    assert.strictEqual((await ana.call('auth:register', novo)).success, false);
    await ok(ana.call('auth:register', { ...novo, guardian_consent: true, accepted_terms_version: 99 }));
    const entrar = async () => (await ok(app.call('auth:login', null, { username: novo.username, password: PASSWORD }))).user;
    const leo = await entrar();
    assert.strictEqual(leo.terms_pending, true);
    await ok(app.call('auth:acceptTerms', { userId: leo.id, familyId: leo.family_id, profileType: leo.profile_type, isSystemAdmin: 0 }));
    assert.strictEqual((await entrar()).terms_pending, false);
  });

  test('quem apaga a conta some também dos registros técnicos', async () => {
    const zeca = app.user('Zeca', { familyId: ana.familyId });
    app.db.logEvent('teste', 'Usuário "Zeca" lançou uma despesa. Zecao continua.', ana.familyId);
    await ok(zeca.call('auth:deleteSelf', zeca.id, PASSWORD));
    const registros = app.db.getFamilyLogs(ana.familyId).map(l => l.message).join('\n');
    assert.ok(!/\bZeca\b/.test(registros) && !registros.includes(zeca.username), registros);
    assert.match(registros, /Zecao continua/);
  });

  test('servidor: a página inicial é a apresentação, sair encerra a sessão e a chave de cópia tem limite', async () => {
    process.env.ADMIN_OPERATION_KEY = 'chave-ficticia-de-teste';
    try {
      await withServer(app, async (browser, base) => {
        const inicio = await (await fetch(`${base}/`)).text();
        assert.ok(inicio.includes('href="app.html"') && !inicio.includes('id="login-form"'));

        const aparelho = browser();
        assert.strictEqual((await aparelho('auth:login', { username: ana.username, password: NOVA })).status, 200);
        assert.strictEqual((await aparelho('accounts:getAll', ana.id)).status, 200);
        assert.strictEqual((await aparelho('auth:logout')).status, 200);
        assert.strictEqual((await aparelho('accounts:getAll', ana.id)).status, 401);

        const chutes = [];
        for (let i = 0; i < 7; i++) chutes.push((await fetch(`${base}/api/admin/backup`, { headers: { 'x-admin-key': `chute-${i}` } })).status);
        assert.deepStrictEqual(chutes, [403, 403, 403, 403, 403, 429, 429]);
      });
    } finally {
      delete process.env.ADMIN_OPERATION_KEY;
    }
  });

  test('servidor: senha errada esgota em 10 tentativas, senha certa não tranca a família', async () => {
    const pai = app.user('Pai', { familyId: ana.familyId });
    await withServer(app, async (browser) => {
      const aparelho = browser();
      const entrar = async (username, password) => (await aparelho('auth:login', { username, password })).status;
      // Senhas trocadas por texto inválido não gastam tempo de bcrypt: 400 também conta como erro
      for (let i = 0; i < 3; i++) assert.strictEqual(await entrar(pai.username, PASSWORD), 200);
      const erros = [];
      for (let i = 0; i < 11; i++) erros.push(await entrar({ $ne: null }, 'x'));
      assert.deepStrictEqual(erros, [...Array(10).fill(400), 429]);
      assert.strictEqual(await entrar(pai.username, PASSWORD), 429);
    });
  });

  test('na nuvem o limite é por visitante e a rede interna não aparece', async () => {
    const pedido = (ip) => ({ headers: { 'fly-client-ip': ip }, ip: '10.0.0.1' });
    assert.strictEqual(security.clientIp(pedido('200.1.1.1')), '10.0.0.1', 'fora do Fly o cabeçalho é forjável');
    process.env.FLY_APP_NAME = 'teste';
    try {
      assert.strictEqual(security.clientIp(pedido('200.1.1.1')), '200.1.1.1');
      assert.strictEqual(security.clientIp(pedido('nao-e-ip')), '10.0.0.1');
      assert.deepStrictEqual((await app.call('server:getInfo', null)).ips, []);
      assert.ok((await ana.call('server:setLanEnabled', { enabled: true })).denied);
      assert.strictEqual(security.isOriginAllowed('http://192.168.0.9', new Set()), false);
    } finally {
      delete process.env.FLY_APP_NAME;
    }
  });
});

describe('Ataques: valores absurdos e travamentos', () => {
  const app = createApp();
  const ana = app.user('Ana');
  let conta; let cartao;
  before(async () => {
    conta = (await ok(ana.call('accounts:create', { user_id: ana.id, name: 'C', type: 'checking', bank: 'x', balance: 100 }))).id;
    cartao = (await ok(ana.call('accounts:create', { user_id: ana.id, name: 'V', type: 'credit', bank: 'x', balance: 0, credit_limit: 500, closing_day: 28, due_day: 5 }))).id;
  });

  test('pedidos que travavam o servidor são recusados na hora', async () => {
    const acordo = { userId: ana.id, invoiceId: 1, installmentsCount: 2, installmentAmount: 5 };
    const pedidos = [
      ['invoices:renegotiate', { ...acordo, firstInstallmentMonth: '0001-01' }],
      ['invoices:renegotiate', { ...acordo, firstInstallmentMonth: 13, firstInstallmentYear: 2026 }],
      ['invoices:renegotiate', { ...acordo, firstInstallmentMonth: 1, firstInstallmentYear: -9999 }],
      ['invoices:renegotiate', { ...acordo, installmentsCount: 1e9 }],
      ['dashboard:getMonthlyChart', { userId: ana.id, months: 1e308 }],
      ['recurring:create', { user_id: ana.id, name: 'x', type: 'expense', amount: 1, due_day: 1, created_at: '0001-01-01' }],
      ['importer:parseCsv', { csvString: 'a;b\n'.repeat(500000) }],
      ['auth:register', { name: 'x'.repeat(9e6), username: 'x', password: PASSWORD }],
      ['importer:importBatch', { userId: ana.id, accountId: conta, transactions: Array(6000).fill({}) }],
    ];
    const inicio = Date.now();
    for (const [canal, dados] of pedidos) assert.ok((await ana.call(canal, dados)).invalid, `${canal} ${JSON.stringify(dados).slice(0, 90)}`);
    assert.ok(Date.now() - inicio < 3000);
  });

  test('valores impossíveis não entram no banco', async () => {
    const tx = { user_id: ana.id, account_id: conta, type: 'expense', amount: 10, description: 'd', date: day(5), is_paid: 1 };
    for (const ruim of [{ amount: 1e300 }, { amount: '1e300' }, { date: '9999-99-99' }, { date: `${year}-02-31` }, { penalty_amount: -5 }, { interest_rate: Infinity }, { description: 'x'.repeat(501) }]) {
      assert.ok((await ana.call('transactions:create', { ...tx, ...ruim })).invalid, JSON.stringify(ruim).slice(0, 80));
    }
    assert.strictEqual((await ana.call('transactions:create', { ...tx, discount_amount: 11 })).success, false, 'desconto maior que o valor');
    assert.strictEqual(app.balance(conta), 100);
    const { id } = await ok(ana.call('transactions:create', { ...tx, is_paid: 0 }));
    assert.ok((await ana.call('transactions:togglePaidWithDate', id, '2026-13-01', {})).invalid);
    assert.strictEqual((await ana.call('transactions:togglePaidWithDate', id, day(6), { discount_amount: 50 })).success, false);
    await ok(ana.call('transactions:togglePaidWithDate', id, day(6), { discount_amount: 10 }));
  });

  test('desconto maior que a fatura ou que as parcelas é recusado', async () => {
    const { id } = await ok(ana.call('transactions:create', { user_id: ana.id, account_id: cartao, type: 'expense', amount: 40, description: 'd', date: day(5), is_paid: 0 }));
    const [fatura] = await ana.call('invoices:getMonthly', { userId: ana.id, month, year });
    assert.strictEqual((await ana.call('invoices:pay', { userId: ana.id, invoiceId: fatura.id, paymentAccountId: conta, discountAmount: 41 })).success, false);
    assert.strictEqual((await ana.call('cards:anticipateInstallments', { userId: ana.id, cardAccountId: cartao, transactionIds: [id], targetMonth: month, targetYear: year, discountAmount: 41 })).success, false);
    assert.strictEqual(app.tx(id).discount_amount, 0);
  });

  test('texto que vira fórmula no Excel sai como texto no CSV', async () => {
    await ok(ana.call('transactions:create', { user_id: ana.id, account_id: conta, type: 'expense', amount: 1, description: '=HYPERLINK("http://x")', date: day(5), is_paid: 1 }));
    const { content } = await ok(ana.call('backup:exportCsv', { userId: ana.id, month, year, type: 'monthly' }));
    const formula = '"\'=HYPERLINK';
    assert.ok(Buffer.from(content, 'base64').toString().includes(formula) || content.includes(formula));
  });

  test('categoria em uso pode ser apagada: os lançamentos ficam sem categoria', async () => {
    const { id } = await ok(ana.call('categories:create', { user_id: ana.id, name: 'Festa', type: 'expense', color: '#000000', icon: 'x' }));
    const tx = await ok(ana.call('transactions:create', { user_id: ana.id, account_id: conta, category_id: id, type: 'expense', amount: 1, description: 'd', date: day(5), is_paid: 1 }));
    await ok(ana.call('categories:delete', id));
    assert.strictEqual(app.tx(tx.id).category_id, null);
  });
});
