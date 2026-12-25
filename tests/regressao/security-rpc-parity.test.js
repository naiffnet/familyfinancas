const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const AppDatabase = require('../../src/database/db');
const { roundMoney, CURRENT_SCHEMA_VERSION } = require('../../src/database/core/db-core');
const {
  createExpressApp,
  createOwnershipChecks,
  buildHandlers,
  PUBLIC_CHANNELS,
  isSameFamilyUser,
  canRegisterIntoFamily
} = require('../../src/server/core');

describe('Segurança, Autorização e Paridade RPC', () => {
  const tempDbPath = path.join(__dirname, '..', '..', 'scratch', `test-sec-${Date.now()}.db`);
  let db;
  let ownershipChecks;
  let handlers;
  let fam1UserId;
  let fam2UserId;
  let fam1MemberId;
  let fam1Id;
  let fam2Id;

  before(() => {
    const scratchDir = path.join(__dirname, '..', '..', 'scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });

    db = new AppDatabase(tempDbPath);
    db.initialize();
    ownershipChecks = createOwnershipChecks(db);
    handlers = buildHandlers(db);

    const r1 = db.register({
      name: 'Alice Resp',
      username: 'alice_resp',
      password: 'password123',
      familyName: 'Familia Alice'
    });
    fam1UserId = r1.userId;
    fam1Id = db.getUserById(fam1UserId).family_id;

    const r1m = db.register({
      name: 'Bob Filho',
      username: 'bob_filho',
      password: 'password123',
      familyId: fam1Id
    });
    fam1MemberId = r1m.userId;

    const r2 = db.register({
      name: 'Carlos Outro',
      username: 'carlos_outro',
      password: 'password123',
      familyName: 'Familia Carlos'
    });
    fam2UserId = r2.userId;
    fam2Id = db.getUserById(fam2UserId).family_id;
  });

  after(() => {
    try {
      if (db && db.db) db.db.close();
      if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
      if (fs.existsSync(tempDbPath + '-wal')) fs.unlinkSync(tempDbPath + '-wal');
      if (fs.existsSync(tempDbPath + '-shm')) fs.unlinkSync(tempDbPath + '-shm');
    } catch (e) {}
  });

  test('Todos os canais do manifesto unificado (preload.js e rpc-bridge.js) devem existir em buildHandlers', () => {
    const { listAllManifestChannels } = require('../../src/shared/rpc-manifest');
    const preload = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'desktop', 'preload.js'), 'utf8');

    const extract = (src, re) => {
      const s = new Set();
      let m;
      while ((m = re.exec(src))) s.add(m[1]);
      return s;
    };

    const allClientChannels = new Set([
      ...listAllManifestChannels(),
      ...extract(preload, /ipcRenderer\.invoke\(["']([a-zA-Z0-9_:-]+)["']/g),
    ]);

    const missing = [...allClientChannels].filter(ch =>
      !ch.startsWith('window:') &&
      !ch.startsWith('updater:') &&
      !handlers[ch]
    );

    assert.deepStrictEqual(missing, [], `Canais ausentes em buildHandlers: ${missing.join(', ')}`);
  });

  test('Todos os canais não-públicos em buildHandlers devem possuir ownershipCheck', () => {
    const missingChecks = Object.keys(handlers).filter(ch =>
      !PUBLIC_CHANNELS.has(ch) && !ownershipChecks[ch]
    );
    assert.deepStrictEqual(missingChecks, [], `Canais sem ownershipCheck: ${missingChecks.join(', ')}`);
  });

  test('isSameFamilyUser deve ser fail-closed para userId nulo, indefinido ou inexistente', () => {
    const sessionFam1 = { userId: fam1UserId, familyId: fam1Id, profileType: 2, isSystemAdmin: 0 };
    assert.strictEqual(isSameFamilyUser(db, null, sessionFam1), false);
    assert.strictEqual(isSameFamilyUser(db, undefined, sessionFam1), false);
    assert.strictEqual(isSameFamilyUser(db, 999999, sessionFam1), false);
    assert.strictEqual(isSameFamilyUser(db, fam2UserId, sessionFam1), false);
    assert.strictEqual(isSameFamilyUser(db, fam1MemberId, sessionFam1), true);
    assert.strictEqual(isSameFamilyUser(db, fam1UserId, null), false);
  });

  test('auth:updateUser deve bloquear escalação de privilégio para System Admin (profile_type=1)', () => {
    const memberSession = { userId: fam1MemberId, familyId: fam1Id, profileType: 3, isSystemAdmin: 0 };
    const respSession = { userId: fam1UserId, familyId: fam1Id, profileType: 2, isSystemAdmin: 0 };
    const adminSession = { userId: 1, familyId: 1, profileType: 1, isSystemAdmin: 1 };

    // Membro comum tentando se promover a admin ou responsável
    assert.strictEqual(ownershipChecks['auth:updateUser'](memberSession, { id: fam1MemberId, profile_type: 1 }), false);
    assert.strictEqual(ownershipChecks['auth:updateUser'](memberSession, { id: fam1MemberId, profile_type: 2 }), false);
    assert.strictEqual(ownershipChecks['auth:updateUser'](memberSession, { id: fam1MemberId, is_system_admin: 1 }), false);
    // Membro comum editando o próprio nome (permitido)
    assert.strictEqual(ownershipChecks['auth:updateUser'](memberSession, { id: fam1MemberId, name: 'Bob Novo' }), true);

    // Responsável tentando se promover a System Admin (bloqueado)
    assert.strictEqual(ownershipChecks['auth:updateUser'](respSession, { id: fam1UserId, profile_type: 1 }), false);
    // Responsável alterando membro da própria família para perfil 4 (permitido)
    assert.strictEqual(ownershipChecks['auth:updateUser'](respSession, { id: fam1MemberId, profile_type: 4 }), true);
    // Responsável tentando editar usuário de outra família (bloqueado)
    assert.strictEqual(ownershipChecks['auth:updateUser'](respSession, { id: fam2UserId, name: 'Hack' }), false);

    // System Admin pode promover
    assert.strictEqual(ownershipChecks['auth:updateUser'](adminSession, { id: fam1UserId, profile_type: 1 }), true);
  });

  test('auth:register com familyId deve exigir sessão de responsável da mesma família ou admin', () => {
    const respFam1 = { userId: fam1UserId, familyId: fam1Id, profileType: 2, isSystemAdmin: 0 };
    const memberFam1 = { userId: fam1MemberId, familyId: fam1Id, profileType: 3, isSystemAdmin: 0 };
    const adminSession = { userId: 1, familyId: 1, profileType: 1, isSystemAdmin: 1 };

    // Cadastro público sem familyId -> permitido
    assert.strictEqual(canRegisterIntoFamily(null, null), true);
    // Cadastro público tentando entrar em família existente -> bloqueado
    assert.strictEqual(canRegisterIntoFamily(null, fam1Id), false);
    // Membro comum (tipo 3) tentando adicionar em família -> bloqueado
    assert.strictEqual(canRegisterIntoFamily(memberFam1, fam1Id), false);
    // Responsável da família 1 tentando adicionar na família 2 -> bloqueado
    assert.strictEqual(canRegisterIntoFamily(respFam1, fam2Id), false);
    // Responsável da família 1 adicionando na própria família -> permitido
    assert.strictEqual(canRegisterIntoFamily(respFam1, fam1Id), true);
    // System Admin adicionando em qualquer família -> permitido
    assert.strictEqual(canRegisterIntoFamily(adminSession, fam2Id), true);
  });

  test('server:getInfo deve retornar estrutura válida com ips e port', async () => {
    const info = await handlers['server:getInfo']();
    assert.ok(info);
    assert.ok(Array.isArray(info.ips));
    assert.strictEqual(typeof info.port, 'number');
  });

  test('SQLite deve registrar PRAGMA user_version e roundMoney deve evitar erro de ponto flutuante', () => {
    const version = db.db.pragma('user_version', { simple: true });
    assert.strictEqual(version, CURRENT_SCHEMA_VERSION);
    assert.strictEqual(roundMoney(0.1 + 0.2), 0.3);
    assert.strictEqual(roundMoney(100.005), 100.01);
    assert.strictEqual(roundMoney('invalid'), 0);
  });

  test('Integração HTTP /api/rpc: Cookie HttpOnly, 401 sem sessão, 403 cross-family/escalação e logout', async () => {
    const { app } = createExpressApp(db);
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      // 1. Sem cookie nem Bearer -> 401
      const unauth = await fetch(`${baseUrl}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: 'accounts:getAll', args: [fam1UserId] })
      });
      assert.strictEqual(unauth.status, 401);

      // 2. Cadastro público tentando invadir família existente -> 403
      const hijack = await fetch(`${baseUrl}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: 'auth:register',
          args: [{ name: 'Invasor', username: 'invasor_test', password: 'password123', familyId: fam1Id }]
        })
      });
      assert.strictEqual(hijack.status, 403);

      // 3. Login válido -> seta Cookie HttpOnly ff_session
      const loginRes = await fetch(`${baseUrl}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: 'auth:login', args: [{ username: 'alice_resp', password: 'password123' }] })
      });
      assert.strictEqual(loginRes.status, 200);
      const setCookie = loginRes.headers.get('set-cookie') || '';
      assert.ok(setCookie.includes('ff_session='), 'Deve definir cookie ff_session');
      assert.ok(setCookie.includes('HttpOnly'), 'Cookie deve ser HttpOnly');
      assert.ok(setCookie.includes('SameSite=Lax'), 'Cookie deve ser SameSite=Lax');
      const cookiePair = setCookie.split(';')[0];

      // 4. Chamada autenticada apenas com Cookie HttpOnly -> 200
      const okRes = await fetch(`${baseUrl}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cookie': cookiePair },
        body: JSON.stringify({ channel: 'accounts:getAll', args: [fam1UserId] })
      });
      assert.strictEqual(okRes.status, 200);

      // 5. Acesso cross-family com cookie válido -> 403
      const crossRes = await fetch(`${baseUrl}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cookie': cookiePair },
        body: JSON.stringify({ channel: 'accounts:getAll', args: [fam2UserId] })
      });
      assert.strictEqual(crossRes.status, 403);

      // 6. Tentativa de escalação para System Admin -> 403
      const escRes = await fetch(`${baseUrl}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cookie': cookiePair },
        body: JSON.stringify({ channel: 'auth:updateUser', args: [{ id: fam1UserId, profile_type: 1 }] })
      });
      assert.strictEqual(escRes.status, 403);

      // 7. Logout invalida sessão e limpa cookie -> próxima chamada retorna 401
      const logoutRes = await fetch(`${baseUrl}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cookie': cookiePair },
        body: JSON.stringify({ channel: 'auth:logout', args: [] })
      });
      assert.strictEqual(logoutRes.status, 200);
      assert.ok((logoutRes.headers.get('set-cookie') || '').includes('Max-Age=0'));

      const afterLogout = await fetch(`${baseUrl}/api/rpc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cookie': cookiePair },
        body: JSON.stringify({ channel: 'accounts:getAll', args: [fam1UserId] })
      });
      assert.strictEqual(afterLogout.status, 401);
    } finally {
      server.close();
    }
  });
});
