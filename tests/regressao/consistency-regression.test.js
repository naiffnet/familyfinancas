/**
 * tests/consistency-regression.test.js
 * - Rotação de backups nunca apaga o histórico inteiro após um período sem uso
 * - Limite usado do cartão é igual no Dashboard e em Bancos & Cartões
 * - Fatura calculada na interface segue a mesma regra do banco (getCardBillingCycle)
 */
const { test, describe } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const AppDatabase = require('../../src/database/db');
const { getCardBillingCycle } = require('../../src/database/helpers/dates');
const { rotateOldBackups } = require('../../src/database/core/autoBackup');

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-consist-'));
  try { return fn(dir); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

function loadGetCardInvoiceRef() {
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'renderer', 'core', 'state-store.js'), 'utf8');
  const match = src.match(/function getCardInvoiceRef\([\s\S]*?\r?\n\}/);
  assert.ok(match, 'getCardInvoiceRef não encontrada');
  return new Function(`${match[0]}; return getCardInvoiceRef;`)();
}

describe('Regressão de consistência entre telas e backups', () => {
  test('rotação preserva backups antigos quando há até 7 e remove só o excedente mais velho', () => {
    withTempDir((dir) => {
      const old = new Date('2020-01-01T00:00:00Z');
      const add = (name) => {
        fs.writeFileSync(path.join(dir, name), 'x');
        fs.utimesSync(path.join(dir, name), old, old);
      };
      ['2026-11-26', '2026-11-27', '2026-12-24'].forEach(d => add(`financeiro_auto_${d}.db`));
      add('pre_update_v1_to_v2.db');

      rotateOldBackups(dir, 7);
      assert.strictEqual(fs.readdirSync(dir).length, 4, 'nada deve ser apagado com 3 snapshots');

      for (let d = 1; d <= 6; d++) add(`financeiro_auto_2026-12-0${d}.db`);
      rotateOldBackups(dir, 7);
      const left = fs.readdirSync(dir);
      assert.strictEqual(left.filter(f => f.startsWith('financeiro_auto_')).length, 7);
      assert.ok(!left.includes('financeiro_auto_2026-11-26.db'));
      assert.ok(!left.includes('financeiro_auto_2026-11-27.db'));
      assert.ok(left.includes('financeiro_auto_2026-12-24.db'));
      assert.ok(left.includes('pre_update_v1_to_v2.db'), 'outros arquivos não são tocados');
    });
  });

  test('limite usado do cartão inclui parcelas futuras e é igual nas duas telas', () => {
    withTempDir((dir) => {
      const db = new AppDatabase(path.join(dir, 't.db'));
      try {
        db.initialize();
        const userId = db.register({ name: 'Lia Teste', username: 'lia_consist', password: 'Password123!', familyName: 'Fam Consist' }).userId;
        const cardId = db.createAccount({ user_id: userId, name: 'Cartão', type: 'credit', bank: 'nubank', balance: 0, credit_limit: 6000, closing_day: 5, due_day: 12 }).id;
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();
        db.createRecurringItem({
          user_id: userId, name: 'Geladeira', type: 'expense', amount: 400, account_id: cardId, due_day: 28,
          repeat_months: 3, start_installment: 1, created_at: `${year}-${String(month).padStart(2, '0')}-01 00:00:00`,
        });

        const summary = db.getDashboardSummary(userId, month, year);
        const account = db.getAccounts(userId).find(a => a.id === cardId);
        assert.strictEqual(account.credit_used, 1200);
        assert.strictEqual(summary.cardSpending[cardId], 1200);
        assert.strictEqual(summary.accounts.find(a => a.id === cardId).available_limit, 4800);
      } finally {
        db.db.close();
      }
    });
  });

  test('getCardInvoiceRef coincide com getCardBillingCycle em todos os dias e fechamentos', () => {
    const getCardInvoiceRef = loadGetCardInvoiceRef();
    const pad = n => String(n).padStart(2, '0');
    for (const closing of [null, 1, 5, 28, 30, 31]) {
      for (const due of [5, 12, 31]) {
        for (let i = 0; i < 800; i++) {
          const d = new Date(2027, 0, 1 + i);
          const iso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
          const ref = getCardInvoiceRef(iso, closing, due);
          const cycle = getCardBillingCycle(closing, due, ref.month, ref.year);
          assert.ok(iso >= cycle.start && iso <= cycle.end, `${iso} fechamento=${closing} vencimento=${due}`);
        }
      }
    }
    assert.deepStrictEqual(getCardInvoiceRef('2026-12-28', 5, 12), { month: 1, year: 2027, dueDate: '2027-01-12' });
    assert.deepStrictEqual(getCardInvoiceRef('2026-11-28', 5, 12), { month: 12, year: 2026, dueDate: '2026-12-12' });
  });
});
