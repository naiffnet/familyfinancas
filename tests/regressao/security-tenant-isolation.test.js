/**
 * Regressão: isolamento entre famílias (tenants) nos canais sync:*, faturas/cartões
 * e remoção da senha padrão adm/adm.
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const AppDatabase = require('../../src/database/db');
const { createRpcRegistry, applyArgScope } = require('../../src/server/rpc-registry');

describe('Isolamento entre famílias (sync, faturas, admin padrão)', () => {
  const tempDbPath = path.join(__dirname, '..', '..', 'scratch', `test-tenant-${Date.now()}.db`);
  let db;
  let registry;
  let famA; let famB;
  let userA; let userB;
  let accA; let accB; let cardB;
  let txB; let invoiceB;
  let sessionA;

  // Executa o canal como os despachantes reais: checagem de acesso -> scopeArgs -> handler.
  async function call(channel, session, ...args) {
    const check = registry.ownershipChecks[channel];
    if (!check || !check(session, ...args)) return { denied: true };
    const scoped = applyArgScope(registry.argScopers, channel, session, args);
    return registry.handlers[channel](...scoped);
  }

  before(() => {
    const scratchDir = path.join(__dirname, '..', '..', 'scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });

    db = new AppDatabase(tempDbPath);
    db.initialize();
    registry = createRpcRegistry(db);

    userA = db.register({ name: 'Ana', username: 'ana_tenant', password: 'password123', familyName: 'Familia A' }).userId;
    userB = db.register({ name: 'Beto', username: 'beto_tenant', password: 'password123', familyName: 'Familia B' }).userId;
    famA = db.getUserById(userA).family_id;
    famB = db.getUserById(userB).family_id;
    sessionA = { userId: userA, familyId: famA, profileType: 2, isSystemAdmin: 0 };

    const insAcc = db.db.prepare("INSERT INTO accounts (user_id, name, type, balance) VALUES (?, ?, ?, ?)");
    accA = insAcc.run(userA, 'Conta A', 'checking', 1000).lastInsertRowid;
    accB = insAcc.run(userB, 'Conta B', 'checking', 5000).lastInsertRowid;
    cardB = insAcc.run(userB, 'Cartao B', 'credit', 0).lastInsertRowid;

    txB = db.db.prepare(`
      INSERT INTO transactions (sync_id, user_id, account_id, type, amount, description, date, is_paid, updated_at)
      VALUES ('sync-secreto-b', ?, ?, 'expense', 321.5, 'Despesa secreta B', date('now'), 0, datetime('now'))
    `).run(userB, accB).lastInsertRowid;

    invoiceB = db.db.prepare(`
      INSERT INTO invoices (card_account_id, month, year, due_date, amount, is_paid)
      VALUES (?, 1, 2026, '2026-01-10', 999, 0)
    `).run(cardB).lastInsertRowid;
  });

  after(() => {
    try {
      if (db && db.db) db.db.close();
      for (const suffix of ['', '-wal', '-shm']) {
        if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
      }
    } catch (e) {}
  });

  test('sync:pushPull ignora familyId do cliente e não devolve dados de outra família', async () => {
    const res = await call('sync:pushPull', sessionA, { userId: userA, familyId: famB, changes: {} });
    assert.ok(!res.denied);
    const ids = res.serverChanges.transactions.map(t => t.id);
    assert.ok(!ids.includes(txB), 'Transação da família B não pode vazar para A');
    assert.ok(!res.serverChanges.accounts.some(a => a.id === accB || a.id === cardB));
  });

  test('sync:pushPull não permite sobrescrever registro de outra família via sync_id', async () => {
    const res = await call('sync:pushPull', sessionA, {
      userId: userA,
      familyId: famA,
      changes: { transactions: [{ sync_id: 'sync-secreto-b', user_id: userA, account_id: accA, amount: 1, description: 'hack', date: '2026-01-01' }] },
    });
    assert.strictEqual(res.applied.transactions, 0);
    assert.ok(res.rejected >= 1);
    const row = db.db.prepare('SELECT user_id, description FROM transactions WHERE id = ?').get(txB);
    assert.strictEqual(row.user_id, userB);
    assert.strictEqual(row.description, 'Despesa secreta B');
  });

  test('sync:pushPull rejeita user_id/account_id de outra família', async () => {
    const res = await call('sync:pushPull', sessionA, {
      userId: userA,
      changes: {
        transactions: [
          { user_id: userB, amount: 10, description: 'em nome de B', date: '2026-01-02' },
          { user_id: userA, account_id: accB, amount: 10, description: 'debita conta B', date: '2026-01-03' },
        ],
      },
    });
    assert.strictEqual(res.applied.transactions, 0);
    assert.strictEqual(res.rejected, 2);
  });

  test('sync:findDuplicates / getStatus / getHistory ficam restritos à família da sessão', async () => {
    const dups = await call('sync:findDuplicates', sessionA, { familyId: famB });
    assert.ok(!dups.denied);
    assert.ok(!dups.some(d => d.tx1.id === txB || d.tx2.id === txB));

    const status = await call('sync:getStatus', sessionA, { familyId: famB });
    assert.ok(!status.denied);

    const denied = await call('sync:findDuplicates', sessionA, { userId: userB });
    assert.strictEqual(denied.denied, true);
  });

  test('faturas/cartões exigem que invoiceId e contas pertençam à família da sessão', () => {
    const chk = registry.ownershipChecks;
    assert.strictEqual(chk['invoices:pay'](sessionA, { userId: userA, invoiceId: invoiceB, paymentAccountId: accA }), false);
    assert.strictEqual(chk['invoices:reopen'](sessionA, { userId: userA, invoiceId: invoiceB }), false);
    assert.strictEqual(chk['invoices:recalculate'](sessionA, { userId: userA, invoiceId: invoiceB }), false);
    assert.strictEqual(chk['invoices:renegotiate'](sessionA, { userId: userA, invoiceId: invoiceB }), false);
    assert.strictEqual(chk['cards:payInvoicePartial'](sessionA, { userId: userA, invoiceId: invoiceB, paymentAccountId: accA }), false);
    assert.strictEqual(chk['cards:anticipateInstallments'](sessionA, { userId: userA, cardAccountId: cardB }), false);
    assert.strictEqual(chk['cards:advanceInstallments'](sessionA, { userId: userA, cardAccountId: cardB }), false);
    assert.strictEqual(chk['cards:getAdvanceableInstallments'](sessionA, cardB), false);
    // Pagar fatura própria debitando conta de outra família
    const cardA = db.db.prepare("INSERT INTO accounts (user_id, name, type, balance) VALUES (?, 'Cartao A', 'credit', 0)").run(userA).lastInsertRowid;
    const invoiceA = db.db.prepare("INSERT INTO invoices (card_account_id, month, year, due_date, amount) VALUES (?, 1, 2026, '2026-01-10', 50)").run(cardA).lastInsertRowid;
    assert.strictEqual(chk['invoices:pay'](sessionA, { userId: userA, invoiceId: invoiceA, paymentAccountId: accB }), false);
    // Caso legítimo
    assert.strictEqual(chk['invoices:pay'](sessionA, { userId: userA, invoiceId: invoiceA, paymentAccountId: accA }), true);
    assert.strictEqual(chk['cards:getAdvanceableInstallments'](sessionA, cardA), true);
  });

  test('Admin Global não é criado nem mantido com a senha padrão "adm"', () => {
    const adm = db.db.prepare("SELECT password_hash FROM users WHERE username = 'adm'").get();
    assert.ok(adm, 'Admin global deve existir');
    assert.strictEqual(bcrypt.compareSync('adm', adm.password_hash), false);
  });

  test('Matriz automatizada: todo canal não-público do manifesto exige política de acesso e bloqueia recursos de outra família', () => {
    const { CLIENT_RPC_MANIFEST } = require('../../src/shared/rpc-manifest');
    const { PUBLIC_CHANNELS } = require('../../src/server/security');
    const chk = registry.ownershipChecks;

    // 1. Todo canal exposto no CLIENT_RPC_MANIFEST e registrado no servidor deve ter política explícita
    const allManifestChannels = Object.values(CLIENT_RPC_MANIFEST).flatMap(group => Object.values(group));
    for (const ch of allManifestChannels) {
      if (!registry.handlers[ch]) continue;
      if (PUBLIC_CHANNELS.has(ch)) continue;
      assert.strictEqual(typeof chk[ch], 'function', `Canal não-público ${ch} sem ownershipCheck`);
    }

    // 2. Bloqueios cross-family em transações, contas, conciliação e metas
    assert.strictEqual(chk['transactions:create'](sessionA, { user_id: userA, account_id: accB, amount: 10 }), false);
    assert.strictEqual(chk['transactions:update'](sessionA, { id: txB, account_id: accA }), false);
    assert.strictEqual(chk['transactions:refund'](sessionA, { userId: userA, txId: txB }), false);
    assert.strictEqual(chk['accounts:reconcileOfx'](sessionA, { userId: userA, accountId: accB }), false);
    assert.strictEqual(chk['accounts:executeReconciliation'](sessionA, { userId: userA, accountId: accB }), false);
    assert.strictEqual(chk['recurring:create'](sessionA, { user_id: userA, account_id: accB }), false);
    const goalA = db.db.prepare("INSERT INTO goals (user_id, name, target_amount) VALUES (?, 'Meta A', 100)").run(userA).lastInsertRowid;
    assert.strictEqual(chk['goals:addDeposit'](sessionA, { goal_id: goalA, account_id: accB, amount: 10 }), false);
    assert.strictEqual(chk['goals:addDeposit'](sessionA, { goal_id: goalA, account_id: accA, amount: 10 }), true);
  });
});
