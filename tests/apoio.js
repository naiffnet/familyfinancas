/**
 * tests/apoio.js
 * Banco temporário + chamada de rota igual à dos despachantes reais:
 * validação -> permissão -> escopo da sessão -> função do banco.
 */
const { after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const AppDatabase = require('../src/database/db');
const { createRpcRegistry, applyArgScope, runAsActor } = require('../src/server/rpc-registry');
const { validateRpcArgs } = require('../src/server/rpc-validators');
const { PUBLIC_CHANNELS } = require('../src/server/security');

const SCRATCH = path.join(__dirname, '..', 'scratch');
const PASSWORD = 'Senha12345';
let seq = 0;

/** Data AAAA-MM-DD do dia `n`, `offset` meses a partir do mês atual. */
function day(n, offset = 0) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(n).padStart(2, '0')}`;
}
const month = new Date().getMonth() + 1;
const year = new Date().getFullYear();

function createApp() {
  fs.mkdirSync(SCRATCH, { recursive: true });
  const file = path.join(SCRATCH, `test-funcoes-${process.pid}-${++seq}.db`);
  const db = new AppDatabase(file);
  db.initialize();
  const registry = createRpcRegistry(db);

  after(() => {
    db.db.close();
    // banco, -wal, -shm e a cópia que a restauração de backup deixa ao lado
    for (const f of fs.readdirSync(SCRATCH)) if (f.startsWith(path.basename(file))) fs.rmSync(path.join(SCRATCH, f), { force: true });
  });

  const sessionOf = (id) => {
    const u = db.getUserById(id);
    return { userId: u.id, familyId: u.family_id, profileType: u.profile_type, isSystemAdmin: u.is_system_admin || 0 };
  };

  /** Cria um usuário (com família nova, se `familyId` não vier) e devolve id, sessão e `call`. */
  function user(name, extra = {}) {
    const res = db.register({ name, username: `${name.toLowerCase()}_${++seq}`, password: PASSWORD, ...extra });
    assert.ok(res.success, res.error);
    if (extra.admin) db.db.prepare('UPDATE users SET profile_type = 1, is_system_admin = 1 WHERE id = ?').run(res.userId);
    const me = { id: res.userId, session: sessionOf(res.userId), username: db.getUserById(res.userId).username };
    me.familyId = me.session.familyId;
    me.call = (channel, ...args) => call(channel, me.session, ...args);
    return me;
  }

  async function call(channel, session, ...args) {
    const invalid = validateRpcArgs(channel, args);
    if (invalid) return { invalid };
    if (!PUBLIC_CHANNELS.has(channel) && !(session && registry.ownershipChecks[channel](session, ...args))) return { denied: true };
    return runAsActor(session, () => registry.handlers[channel](...applyArgScope(registry.argScopers, channel, session, args)));
  }

  const balance = (id) => db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(id).balance;
  const tx = (id) => db.db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
  const category = (name) => db.db.prepare('SELECT id FROM categories WHERE user_id IS NULL AND name = ?').get(name).id;
  return { db, registry, call, user, balance, tx, category };
}

/** Garante sucesso e devolve o resultado (mostra o erro da rota quando falha). */
async function ok(promise) {
  const res = await promise;
  assert.ok(res && res.success, `esperava sucesso, veio ${JSON.stringify(res)}`);
  return res;
}

module.exports = { createApp, ok, day, month, year, PASSWORD };
