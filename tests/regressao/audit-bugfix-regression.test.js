/**
 * tests/audit-bugfix-regression.test.js
 * Regressão dos bugs encontrados na auditoria das correções (27/11/2026):
 * - accounts:update não pode mover a conta para usuário de outra família
 * - categorias padrão (globais) só podem ser alteradas pelo admin do sistema
 * - transferência sem destino / com conta de outra família é recusada (saldo intacto)
 * - total da fatura considera desconto (antecipação) e ignora duplicatas mescladas
 * - Smart Sync aplica efeito no saldo e o CRUD local carimba sync_id/updated_at
 * - exportações LGPD devolvem agência/conta e e-mail legíveis
 * - excluir usuário não apaga lançamentos de outros membros
 * - landing page e telas sem handlers inline (CSP) e Modal.confirm existente
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

const AppDatabase = require('../../src/database/db');
const { getCardBillingCycle } = require('../../src/database/core/db-core');
const { createRpcRegistry } = require('../../src/server/rpc-registry');

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

describe('Regressão dos bugs da auditoria (27/11/2026)', () => {
  const tempDbPath = path.join(__dirname, '..', '..', 'scratch', `test-audit-fix-${Date.now()}.db`);
  let db;
  let registry;
  let famA; let famB;
  let respA; let memberA; let userB;
  let accA; let accA2; let accB; let cardA;
  let sessionA;

  const balanceOf = (id) => db.db.prepare('SELECT balance FROM accounts WHERE id = ?').get(id).balance;

  before(() => {
    const scratchDir = path.join(__dirname, '..', '..', 'scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
    db = new AppDatabase(tempDbPath);
    db.initialize();
    registry = createRpcRegistry(db);

    respA = db.register({ name: 'Ana Resp', username: 'ana_fix', password: 'Password123!', familyName: 'Familia A Fix', email: 'ana@example.com' }).userId;
    famA = db.getUserById(respA).family_id;
    memberA = db.register({ name: 'Bia Membro', username: 'bia_fix', password: 'Password123!', familyId: famA }).userId;
    userB = db.register({ name: 'Caio B', username: 'caio_fix', password: 'Password123!', familyName: 'Familia B Fix' }).userId;
    famB = db.getUserById(userB).family_id;
    sessionA = { userId: respA, familyId: famA, profileType: 2, isSystemAdmin: 0 };

    accA = db.createAccount({ user_id: respA, name: 'Corrente A', type: 'checking', bank: 'nubank', balance: 1000, agency: '0001', account_number: '123456-7' }).id;
    accA2 = db.createAccount({ user_id: respA, name: 'Poupança A', type: 'savings', bank: 'itau', balance: 500 }).id;
    accB = db.createAccount({ user_id: userB, name: 'Corrente B', type: 'checking', bank: 'inter', balance: 3000 }).id;
    cardA = db.createAccount({ user_id: respA, name: 'Cartão A', type: 'credit', bank: 'nubank', balance: 0, credit_limit: 5000, closing_day: 10, due_day: 20 }).id;
  });

  after(() => {
    try {
      if (db && db.db) db.db.close();
      for (const suffix of ['', '-wal', '-shm']) {
        if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
      }
    } catch (_) {}
  });

  test('accounts:update não move a conta para usuário de outra família', () => {
    const chk = registry.ownershipChecks['accounts:update'];
    assert.strictEqual(chk(sessionA, { id: accA, name: 'X', user_id: userB }), false);
    assert.strictEqual(chk(sessionA, { id: accA, name: 'X', user_id: memberA }), true);
    assert.strictEqual(chk(sessionA, { id: accA, name: 'Só renomear' }), true);
  });

  test('categorias padrão (globais) só são alteradas pelo admin do sistema', () => {
    const globalCat = db.db.prepare('SELECT id FROM categories WHERE user_id IS NULL LIMIT 1').get().id;
    const ownCat = db.db.prepare("INSERT INTO categories (user_id, name, type, color, icon, is_default) VALUES (?, 'Pets', 'expense', '#000', '🐶', 0)").run(respA).lastInsertRowid;
    const adminSession = { userId: 1, familyId: 1, profileType: 1, isSystemAdmin: 1 };
    for (const ch of ['categories:update', 'categories:delete']) {
      const chk = registry.ownershipChecks[ch];
      const arg = ch === 'categories:update' ? { id: globalCat } : globalCat;
      assert.strictEqual(chk(sessionA, arg), false, `${ch} em categoria global deve ser negado`);
      assert.strictEqual(chk(adminSession, arg), true);
      assert.strictEqual(chk(sessionA, ch === 'categories:update' ? { id: ownCat } : ownCat), true);
      assert.strictEqual(chk({ ...sessionA, userId: userB, familyId: famB }, ch === 'categories:update' ? { id: ownCat } : ownCat), false);
    }
  });

  test('transferência sem destino ou para conta de outra família é recusada e não mexe no saldo', () => {
    const before = balanceOf(accA);
    const created = db.createTransaction({ user_id: respA, account_id: accA, type: 'expense', amount: 100, description: 'Mercado', date: '2026-11-05', is_paid: 1 });
    assert.ok(created.success);
    assert.strictEqual(balanceOf(accA), before - 100);

    const toTransfer = db.updateTransaction({ id: created.id, type: 'transfer' });
    assert.strictEqual(toTransfer.success, false);
    assert.strictEqual(balanceOf(accA), before - 100, 'saldo não pode ganhar dinheiro do nada');

    const crossFamily = db.createTransaction({ user_id: respA, account_id: accA, type: 'transfer', transfer_to_account_id: accB, amount: 50, description: 'Pix', date: '2026-11-05', is_paid: 1 });
    assert.strictEqual(crossFamily.success, false);
    const crossSource = db.createTransaction({ user_id: respA, account_id: accB, type: 'expense', amount: 50, description: 'Conta alheia', date: '2026-11-05', is_paid: 1 });
    assert.strictEqual(crossSource.success, false);
    assert.strictEqual(balanceOf(accB), 3000);

    const ok = db.createTransaction({ user_id: respA, account_id: accA, type: 'transfer', transfer_to_account_id: accA2, amount: 30, description: 'Guardar', date: '2026-11-05', is_paid: 1 });
    assert.ok(ok.success);
    assert.strictEqual(balanceOf(accA2), 530);
  });

  test('total da fatura é líquido do desconto e ignora duplicatas mescladas', () => {
    const cycle = getCardBillingCycle(10, 20, 3, 2027);
    db.createTransaction({ user_id: respA, account_id: cardA, type: 'expense', amount: 100, discount_amount: 10, description: 'Parcela antecipada', date: cycle.end, is_paid: 0 });
    const dup = db.createTransaction({ user_id: respA, account_id: cardA, type: 'expense', amount: 40, description: 'Duplicada', date: cycle.end, is_paid: 0 });
    db.db.prepare('UPDATE transactions SET is_deleted = 1 WHERE id = ?').run(dup.id);

    db.getCardInvoices(respA, 3, 2027);
    const inv = db.db.prepare('SELECT amount FROM invoices WHERE card_account_id = ? AND month = 3 AND year = 2027').get(cardA);
    assert.ok(inv, 'fatura deve existir');
    assert.strictEqual(inv.amount, 90);
  });

  test('Smart Sync aplica e reverte o efeito no saldo dos lançamentos enviados', () => {
    const start = balanceOf(accA);
    const push = (tx) => db.syncPushPull({ familyId: famA, userId: respA, clientSyncTimestamp: null, changes: { transactions: [tx] } });

    const r1 = push({ sync_id: 'mob-1', user_id: respA, account_id: accA, type: 'expense', amount: 50, description: 'Padaria', date: '2026-11-06', is_paid: 1, updated_at: '2026-11-06T10:00:00.000Z' });
    assert.strictEqual(r1.applied.transactions, 1);
    assert.strictEqual(balanceOf(accA), start - 50);

    push({ sync_id: 'mob-1', user_id: respA, account_id: accA, type: 'expense', amount: 80, description: 'Padaria', date: '2026-11-06', is_paid: 1, updated_at: '2027-01-01T10:00:00.000Z' });
    assert.strictEqual(balanceOf(accA), start - 80);

    push({ sync_id: 'mob-1', user_id: respA, account_id: accA, type: 'expense', amount: 80, description: 'Padaria', date: '2026-11-06', is_paid: 1, is_deleted: 1, updated_at: '2027-01-02T10:00:00.000Z' });
    assert.strictEqual(balanceOf(accA), start);

    const noDest = push({ sync_id: 'mob-2', user_id: respA, account_id: accA, type: 'transfer', amount: 10, description: 'Sem destino', date: '2026-11-06', is_paid: 1 });
    assert.strictEqual(noDest.applied.transactions, 0);
    assert.strictEqual(balanceOf(accA), start);
  });

  test('CRUD local carimba sync_id/updated_at e o pull enxerga a alteração', () => {
    const created = db.createTransaction({ user_id: respA, account_id: accA, type: 'expense', amount: 5, description: 'Café', date: '2026-11-07', is_paid: 0 });
    const row1 = db.db.prepare('SELECT sync_id, updated_at FROM transactions WHERE id = ?').get(created.id);
    assert.ok(row1.sync_id, 'sync_id gerado no insert');
    assert.ok(row1.updated_at, 'updated_at gerado no insert');

    const since = new Date().toISOString();
    sleep(15);
    db.updateTransaction({ id: created.id, description: 'Café da tarde' });
    const row2 = db.db.prepare('SELECT updated_at FROM transactions WHERE id = ?').get(created.id);
    assert.notStrictEqual(row2.updated_at, row1.updated_at);

    const pulled = db.syncPushPull({ familyId: famA, userId: respA, clientSyncTimestamp: since, changes: {} });
    assert.ok(pulled.serverChanges.transactions.some(t => t.id === created.id), 'alteração no mesmo segundo deve ser puxada');
  });

  test('exportações LGPD devolvem agência/conta e e-mail legíveis', () => {
    const mine = db.exportMyData(respA);
    assert.ok(mine.success);
    const acc = mine.data.accounts.find(a => a.id === accA);
    assert.strictEqual(acc.agency, '0001');
    assert.strictEqual(acc.account_number, '123456-7');

    const full = db.exportFullJson(respA);
    const me = full.users.find(u => u.id === respA);
    assert.strictEqual(me.email, 'ana@example.com');
    const fullAcc = full.accounts.find(a => a.id === accA);
    assert.strictEqual(fullAcc.agency, '0001');
  });

  test('excluir usuário não apaga lançamentos de outros membros nas contas dele', () => {
    const leaver = db.register({ name: 'Davi Sai', username: 'davi_fix', password: 'Password123!', familyId: famA }).userId;
    const shared = db.createAccount({ user_id: leaver, name: 'Conta do Davi', type: 'checking', bank: 'inter', balance: 200 }).id;
    const own = db.createAccount({ user_id: leaver, name: 'Carteira do Davi', type: 'savings', bank: 'outro', balance: 10 }).id;
    const otherTx = db.createTransaction({ user_id: memberA, account_id: shared, type: 'expense', amount: 20, description: 'Lanche da Bia', date: '2026-11-08', is_paid: 1 });
    db.createTransaction({ user_id: leaver, account_id: shared, type: 'expense', amount: 5, description: 'Lanche do Davi', date: '2026-11-08', is_paid: 1 });

    const res = db.deleteUserAccount(leaver);
    assert.ok(res.success, res.error);
    assert.ok(db.db.prepare('SELECT 1 FROM transactions WHERE id = ?').get(otherTx.id), 'lançamento da Bia permanece');
    const sharedRow = db.db.prepare('SELECT user_id FROM accounts WHERE id = ?').get(shared);
    assert.ok(sharedRow, 'conta compartilhada é preservada');
    assert.strictEqual(sharedRow.user_id, respA, 'conta passa para o responsável');
    assert.strictEqual(db.db.prepare('SELECT 1 FROM accounts WHERE id = ?').get(own), undefined, 'conta só do titular é removida');
    assert.strictEqual(db.db.prepare('SELECT COUNT(*) c FROM transactions WHERE user_id = ?').get(leaver).c, 0);
  });

  test('landing e telas sem handlers inline (CSP) e Modal.confirm implementado', () => {
    const root = path.join(__dirname, '..', '..', 'src', 'renderer');
    const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.doesNotMatch(index, /\son[a-z]+=/i, 'index.html não pode ter on*="..."');
    assert.doesNotMatch(index, /<script(?![^>]*\bsrc=)[^>]*>/i, 'index.html não pode ter <script> inline');
    assert.doesNotMatch(index, /fonts\.googleapis\.com/);

    const sources = [
      'features/quick-entry/mobile-quick-entry.js',
      'features/accounts/account-hub-modal.js',
    ].map(f => fs.readFileSync(path.join(root, f), 'utf8'));
    for (const src of sources) assert.doesNotMatch(src, /\son(input|submit|click)=/);

    const router = fs.readFileSync(path.join(root, 'core', 'router.js'), 'utf8');
    assert.match(router, /\n\s+confirm\(message/);
    const bundle = fs.readFileSync(path.join(root, 'app.bundle.js'), 'utf8');
    // O bundle é minificado (nomes de parâmetros mudam): a string literal do papel ARIA sobrevive.
    assert.ok(bundle.includes('alertdialog'), 'bundle precisa ser regenerado com Modal.confirm');
  });
});
