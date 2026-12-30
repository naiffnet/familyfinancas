/**
 * tests/regressao/security-hardening.test.js
 * Testes isolados (banco temporário em scratch/) para as correções dos relatórios
 * Ponytail + Cloudflare Security Audit (SEC-01 a SEC-07).
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('http');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const AppDatabase = require('../../src/database/db');
const { createExpressApp } = require('../../src/server/core');
const { validateRpcArgs } = require('../../src/server/rpc-validators');
const { SENSITIVE_CHANNELS } = require('../../src/server/security');
const { verifyPasswordHash, needsPasswordUpgrade } = require('../../src/database/core/password-hasher');

function httpRequest(port, method, reqPath, { headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: reqPath, method, headers }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

describe('Hardening de Segurança e Cortes Ponytail (SEC-01 a SEC-07)', () => {
  const tempDbPath = path.join(__dirname, '..', '..', 'scratch', `test-sec-${Date.now()}.db`);
  let db;
  let server;
  let port;
  let userId;

  before(async () => {
    const scratchDir = path.join(__dirname, '..', '..', 'scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
    db = new AppDatabase(tempDbPath);
    db.initialize();

    const reg = db.register({
      name: 'Carlos Sec',
      username: 'carlos_sec',
      password: 'Password123!',
      familyName: 'Fam Sec',
    });
    userId = reg.userId;

    const { app } = createExpressApp(db);
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        port = server.address().port;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) await new Promise((r) => server.close(r));
    try {
      if (db && db.db) db.db.close();
      for (const suffix of ['', '-wal', '-shm']) {
        if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
      }
    } catch (_) {}
  });

  test('SEC-01: package.json não contém xlsx nem jsqr, e render.yaml foi removido', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'package.json'), 'utf8'));
    assert.strictEqual(pkg.dependencies.xlsx, undefined);
    assert.strictEqual(pkg.dependencies.jsqr, undefined);
    assert.strictEqual(fs.existsSync(path.join(__dirname, '..', '..', 'render.yaml')), false);
  });

  test('SEC-02: rpc-validators rejeita datas inválidas de empréstimos, hex inválido em color e payloads malformados', () => {
    assert.ok(validateRpcArgs('loans:create', [{ user_id: 1, person_name: 'A', amount: 10, loan_date: '2026-02-31' }]));
    assert.ok(validateRpcArgs('loans:create', [{ user_id: 1, person_name: '', amount: 10 }]));
    assert.ok(validateRpcArgs('eventBudgets:create', [{ user_id: 1, name: 'Viagem', target_amount: -5 }]));
    assert.ok(validateRpcArgs('categories:create', [{ user_id: 1, name: 'X', color: 'red; background:url(x)' }]));
    assert.strictEqual(validateRpcArgs('categories:create', [{ user_id: 1, name: 'X', color: '#10b981' }]), null);
  });

  test('SEC-03 & SEC-07: POST /api/rpc rejeita Origin não autorizado (403) e envia Permissions-Policy', async () => {
    const res = await httpRequest(port, 'POST', '/api/rpc', {
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'https://evil.example.com',
      },
      body: JSON.stringify({ channel: 'server:getInfo', args: [] }),
    });
    assert.strictEqual(res.status, 403);
    assert.match(res.headers['permissions-policy'] || '', /camera=\(self\)/);
  });

  test('SEC-04: families:checkName está protegido por SENSITIVE_CHANNELS', () => {
    assert.strictEqual(SENSITIVE_CHANNELS.has('families:checkName'), true);
  });

  test('SEC-05: cliente não autenticado não consegue enviar JSON > 1 MB (HTTP 413)', async () => {
    const bigBody = JSON.stringify({ channel: 'auth:login', args: [{ username: 'a', password: 'x'.repeat(1200000) }] });
    const res = await httpRequest(port, 'POST', '/api/rpc', {
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(bigBody) },
      body: bigBody,
    });
    assert.strictEqual(res.status, 413);
  });

  test('SEC-06: novas senhas usam scrypt nativo; hash bcrypt legado faz upgrade transparente no login', async () => {
    const row1 = db.db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId);
    assert.ok(row1.password_hash.startsWith('scrypt$'));
    assert.strictEqual(await verifyPasswordHash('Password123!', row1.password_hash), true);
    assert.strictEqual(needsPasswordUpgrade(row1.password_hash), false);

    // Simula usuário legado com bcrypt
    const legacyHash = bcrypt.hashSync('LegacyPass99!', 10);
    db.db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(legacyHash, userId);
    assert.strictEqual(needsPasswordUpgrade(legacyHash), true);

    const loginRes = await db.login('carlos_sec', 'LegacyPass99!');
    assert.strictEqual(loginRes.success, true);
    const rowAfter = db.db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId);
    assert.ok(rowAfter.password_hash.startsWith('scrypt$'), 'hash bcrypt legado deve migrar para scrypt no login');
  });

  test('SEC-06: auth:revokeOtherSessions encerra outras sessões mantendo a sessão atual ativa', async () => {
    const user = db.getUserById(userId);
    const tokenCurrent = db.createSession(user);
    const tokenOther = db.createSession(user);

    const res = await httpRequest(port, 'POST', '/api/rpc', {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenCurrent}`,
      },
      body: JSON.stringify({ channel: 'auth:revokeOtherSessions', args: [] }),
    });
    assert.strictEqual(res.status, 200);
    const parsed = JSON.parse(res.body);
    assert.strictEqual(parsed.result.success, true);
    assert.strictEqual(parsed.result.revoked, 1);
    assert.ok(db.getSession(tokenCurrent), 'sessão atual deve continuar válida');
    assert.strictEqual(db.getSession(tokenOther), null, 'outra sessão deve ter sido encerrada');
  });

  test('SEC-07: Dockerfile de produção não copia pasta scripts/ no estágio final', () => {
    const dockerfile = fs.readFileSync(path.join(__dirname, '..', '..', 'Dockerfile'), 'utf8');
    assert.strictEqual(/COPY[^\n]*scripts\//i.test(dockerfile), false);
  });
});
