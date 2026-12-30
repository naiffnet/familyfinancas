/**
 * tests/regressao/cashew-features.test.js
 * Testes isolados (banco temporário em scratch/) para:
 * - Emprestado / A Receber (personal_loans): criação, quitação parcial/total, exclusão e isolamento entre famílias.
 * - Orçamentos por Projeto / Evento (event_budgets): criação, lançamentos, ritmo diário e isolamento entre famílias.
 */
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

const AppDatabase = require('../../src/database/db');
const { createRpcRegistry } = require('../../src/server/rpc-registry');

describe('Recursos inspirados no Cashew (Empréstimos e Projetos/Eventos)', () => {
  const tempDbPath = path.join(__dirname, '..', '..', 'scratch', `test-cashew-${Date.now()}.db`);
  let db;
  let registry;
  let userA; let userB;
  let famA; let famB;
  let sessionA; let sessionB;

  before(() => {
    const scratchDir = path.join(__dirname, '..', '..', 'scratch');
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
    db = new AppDatabase(tempDbPath);
    db.initialize();
    registry = createRpcRegistry(db);

    userA = db.register({ name: 'Ana Cashew', username: 'ana_cashew', password: 'Password123!', familyName: 'Fam A Cashew' }).userId;
    userB = db.register({ name: 'Beto Cashew', username: 'beto_cashew', password: 'Password123!', familyName: 'Fam B Cashew' }).userId;
    famA = db.getUserById(userA).family_id;
    famB = db.getUserById(userB).family_id;
    sessionA = { userId: userA, familyId: famA, profileType: 2, isSystemAdmin: 0 };
    sessionB = { userId: userB, familyId: famB, profileType: 2, isSystemAdmin: 0 };
  });

  after(() => {
    try {
      if (db && db.db) db.db.close();
      for (const suffix of ['', '-wal', '-shm']) {
        if (fs.existsSync(tempDbPath + suffix)) fs.unlinkSync(tempDbPath + suffix);
      }
    } catch (_) {}
  });

  test('Emprestado / A Receber: cria, quita parcialmente, quita totalmente e isola entre famílias', () => {
    const created = db.createLoan({
      user_id: userA,
      direction: 'lent',
      person_name: 'Primo Lucas',
      description: 'Passou no cartão',
      amount: 300,
      loan_date: '2026-12-01',
      due_date: '2026-12-20',
    });
    assert.strictEqual(created.success, true);

    const list1 = db.getLoans(userA);
    assert.strictEqual(list1.totalLentOpen, 300);
    assert.strictEqual(list1.totalBorrowedOpen, 0);
    assert.strictEqual(list1.openCount, 1);

    // Família B não pode quitar nem excluir empréstimo da Família A
    assert.strictEqual(registry.ownershipChecks['loans:settle'](sessionB, { id: created.id, amount: 100 }), false);
    assert.strictEqual(registry.ownershipChecks['loans:delete'](sessionB, created.id), false);
    assert.strictEqual(registry.ownershipChecks['loans:settle'](sessionA, { id: created.id, amount: 100 }), true);

    // Quitação parcial
    const partial = db.settleLoan({ id: created.id, amount: 120, settled_date: '2026-12-10' });
    assert.strictEqual(partial.success, true);
    assert.strictEqual(partial.status, 'open');
    assert.strictEqual(db.getLoans(userA).totalLentOpen, 180);

    // Quitação total
    const full = db.settleLoan({ id: created.id, amount: 180, settled_date: '2026-12-15' });
    assert.strictEqual(full.success, true);
    assert.strictEqual(full.status, 'settled');
    assert.strictEqual(db.getLoans(userA).totalLentOpen, 0);
    assert.strictEqual(db.getLoans(userA).openCount, 0);

    // Família B não vê empréstimos da Família A
    assert.strictEqual(db.getLoans(userB).items.length, 0);

    // Exclusão
    assert.strictEqual(db.deleteLoan(created.id).success, true);
    assert.strictEqual(db.getLoans(userA).items.length, 0);
  });

  test('Orçamentos por Projeto/Evento: calcula gasto, restante, ritmo diário e isola entre famílias', () => {
    const start = '2026-12-01';
    const end = '2027-01-31';
    const created = db.createEventBudget({
      user_id: userA,
      name: 'Viagem de Férias',
      icon: '✈️',
      target_amount: 4000,
      start_date: start,
      end_date: end,
    });
    assert.strictEqual(created.success, true);

    // Família B não pode lançar nem excluir projeto da Família A
    assert.strictEqual(registry.ownershipChecks['eventBudgets:addEntry'](sessionB, { event_budget_id: created.id, description: 'Hack', amount: 10 }), false);
    assert.strictEqual(registry.ownershipChecks['eventBudgets:delete'](sessionB, created.id), false);
    assert.strictEqual(registry.ownershipChecks['eventBudgets:addEntry'](sessionA, { event_budget_id: created.id, description: 'Passagens', amount: 1200 }), true);

    const entry1 = db.addEventBudgetEntry({
      event_budget_id: created.id,
      description: 'Passagens aéreas',
      amount: 1200,
      entry_date: '2026-12-15',
    });
    assert.strictEqual(entry1.success, true);

    const listA = db.getEventBudgets(userA);
    assert.strictEqual(listA.length, 1);
    assert.strictEqual(listA[0].spent, 1200);
    assert.strictEqual(listA[0].remaining, 2800);
    assert.strictEqual(listA[0].pct, 30);
    assert.ok(listA[0].dailyAllowance > 0);

    // Família B não vê projetos da Família A
    assert.strictEqual(db.getEventBudgets(userB).length, 0);

    // Exclusão em cascata
    assert.strictEqual(db.deleteEventBudget(created.id).success, true);
    assert.strictEqual(db.getEventBudgets(userA).length, 0);
  });
});
