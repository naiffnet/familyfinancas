/** Login, usuários, permissões, famílias, registros e dados pessoais. */
const { test, describe } = require('node:test');
const assert = require('node:assert');
const { createApp, ok, PASSWORD } = require('../apoio');

describe('Família e usuários', () => {
  const app = createApp();
  const ana = app.user('Ana', { cpf: '12345678909', email: 'ana@exemplo.test', recovery_question: 'Cor?', recovery_answer: 'Azul' });
  const filho = app.user('Leo', { familyId: ana.familyId });
  const beto = app.user('Beto');
  const adm = app.user('Adm', { admin: true });

  test('lista de membros: só a própria família, com dados pessoais mascarados para os filhos', async () => {
    const vistaPor = async (quem) => (await quem.call('auth:getUsers', { familyId: beto.familyId })).map(u => [u.id, u.cpf]);
    assert.deepStrictEqual((await vistaPor(ana))[0], [ana.id, '12345678909']);
    const doFilho = await vistaPor(filho);
    assert.deepStrictEqual(doFilho.map(u => u[0]), [ana.id, filho.id]);
    assert.notStrictEqual(doFilho[0][1], '12345678909');
    assert.deepStrictEqual((await vistaPor(adm)).map(u => u[0]), [beto.id], 'o administrador escolhe a família');
  });

  test('editar perfil: regras de quem pode mudar o quê', async () => {
    await ok(filho.call('auth:updateUser', { id: filho.id, username: filho.username, name: 'Leo Silva' }));
    assert.strictEqual(app.db.getUserById(filho.id).last_name, 'Silva');
    assert.ok((await filho.call('auth:updateUser', { id: ana.id, username: 'x' })).denied);
    assert.ok((await filho.call('auth:updateUser', { id: filho.id, username: filho.username, profile_type: 2 })).denied);
    assert.ok((await ana.call('auth:updateUser', { id: filho.id, username: filho.username, profile_type: 1 })).denied);
    assert.ok((await ana.call('auth:updateUser', { id: beto.id, username: 'x' })).denied);
    assert.strictEqual((await ana.call('auth:updateUser', { id: filho.id, username: ana.username })).success, false);
  });

  test('ordem, permissões e preferências ficam gravadas', async () => {
    await ok(ana.call('auth:updatePositions', { positions: [{ id: ana.id, position: 2 }, { id: filho.id, position: 1 }] }));
    assert.deepStrictEqual((await ana.call('auth:getUsers')).map(u => u.id), [filho.id, ana.id]);
    assert.ok((await ana.call('auth:updatePositions', { positions: [{ id: beto.id, position: 1 }] })).denied);
    const atuais = await ana.call('permissions:get', filho.id);
    await ok(ana.call('permissions:update', { ...atuais, targetUserId: filho.id, allow_goals: 0 }));
    assert.deepStrictEqual(await ana.call('permissions:get', filho.id), { ...atuais, allow_goals: 0 });
    assert.ok((await filho.call('permissions:update', { ...atuais, targetUserId: filho.id })).denied);
    await ok(ana.call('settings:set', { userId: ana.id, key: 'alert_days_before', value: 7 }));
    assert.strictEqual((await ana.call('settings:get', ana.id)).alert_days_before, 7);
    assert.ok((await ana.call('settings:get', filho.id)).denied);
  });

  test('cadastro público cria família e ignora cotas enviadas por quem não é administrador', async () => {
    const eva = { name: 'Eva', username: 'eva_nova', password: PASSWORD, familyName: 'Lima', quota_users: 999, accepted_terms: true };
    assert.strictEqual((await app.call('auth:register', null, { ...eva, accepted_terms: undefined })).success, false, 'sem aceitar os termos');
    const { userId } = await ok(app.call('auth:register', null, eva));
    const familia = app.db.getUserById(userId).family_id;
    assert.notStrictEqual((await adm.call('families:getAll')).find(f => f.id === familia).quota_users, 999);
    assert.strictEqual((await app.call('auth:register', null, eva)).success, false, 'usuário repetido');
  });

  test('recuperar senha exige a resposta certa e derruba sessões antigas', async () => {
    const token = app.db.createSession(app.db.getUserById(ana.id));
    assert.strictEqual((await ana.call('auth:getRecoveryQuestion', ana.username)).question, 'Cor?');
    const inventada = await ana.call('auth:getRecoveryQuestion', 'ninguem');
    assert.ok(inventada.success && inventada.question, 'a tela não revela quem tem conta');
    assert.deepStrictEqual(await ana.call('auth:getRecoveryQuestion', 'ninguem'), inventada);
    const trocar = (answer) => ana.call('auth:resetPasswordWithAnswer', { username: ana.username, answer, newPassword: 'NovaSenha123' });
    assert.strictEqual((await trocar('verde')).success, false);
    assert.ok(app.db.getSession(token));
    await ok(trocar(' AZUL '));
    assert.strictEqual(app.db.getSession(token), null);
    assert.strictEqual((await ana.call('auth:login', { username: ana.username, password: PASSWORD })).success, false);
    await ok(ana.call('auth:login', { username: ana.username, password: 'NovaSenha123' }));
    assert.strictEqual((await ana.call('auth:login', { username: 'ninguem', password: PASSWORD })).success, false);
    assert.ok((await ana.call('auth:login', {})).invalid);
    assert.ok((await ana.call('auth:resetPasswordWithAnswer', {})).invalid);
  });

  test('famílias: só o administrador cria, edita e exclui; excluir apaga só aquela', async () => {
    const { id } = await ok(adm.call('families:create', { name: 'Souza_Caio', quota_users: 1 }));
    assert.deepStrictEqual(await ana.call('families:checkName', 'souza'), { exists: true });
    assert.deepStrictEqual(await ana.call('families:checkName', 'sou%'), { exists: false });
    await ok(adm.call('families:update', { id, name: 'Souza', quota_users: 1, quota_accounts: 2 }));
    assert.strictEqual((await adm.call('families:getAll')).find(f => f.id === id).quota_accounts, 2);
    assert.deepStrictEqual((await ana.call('families:getAll')).map(f => f.id), [ana.familyId]);
    for (const canal of ['families:create', 'families:update', 'families:delete']) assert.ok((await ana.call(canal, { id })).denied, canal);

    const caio = app.user('Caio', { familyId: id });
    assert.match(app.db.register({ name: 'Dani', username: 'dani_x', password: PASSWORD, familyId: id }).error, /Quota/);
    await ok(adm.call('families:delete', id));
    assert.ok(!app.db.getUserById(caio.id));
    assert.ok(app.db.getUserById(ana.id));
  });

  test('registros: o geral é do administrador e cada família vê só o seu', async () => {
    assert.ok((await ana.call('server:getLogs')).denied);
    assert.ok((await adm.call('server:getLogs')).length > 0);
    const meus = await ana.call('logs:getByFamily', ana.familyId);
    assert.ok(meus.length > 0 && meus.every(l => l.family_id === ana.familyId));
    assert.ok((await ana.call('logs:getByFamily', beto.familyId)).denied);
  });

  test('exportar meus dados e excluir a própria conta', async () => {
    const { data } = await ok(ana.call('auth:exportMyData', ana.id));
    assert.deepStrictEqual([data.personal_info.cpf, data.personal_info.email], ['12345678909', 'ana@exemplo.test']);
    assert.ok((await ana.call('auth:exportMyData', beto.id)).denied);
    assert.ok((await ana.call('auth:deleteUser', beto.id)).denied);
    assert.ok((await ana.call('auth:deleteSelf', beto.id)).denied);
    await ok(ana.call('auth:deleteUser', filho.id));
    assert.ok(!app.db.getUserById(filho.id));
    assert.strictEqual((await beto.call('auth:deleteSelf', beto.id)).success, false, 'exige a senha');
    await ok(beto.call('auth:deleteSelf', beto.id, PASSWORD));
    assert.ok(!app.db.getUserById(beto.id));
  });
});
