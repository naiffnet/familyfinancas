/**
 * src/database/loans/db-loans-events.js
 * Módulo de Empréstimos entre Pessoas (Emprestado / A Receber — Lent & Borrowed)
 * e Orçamentos por Projeto/Evento (Viagem, Reforma, Festas) com ritmo diário.
 */
const { roundMoney } = require('../helpers/money');
const { toLocalDateString } = require('../helpers/dates');
const { getViewerScope, scopeSql } = require('../helpers/queries');

function daysBetweenLocal(isoA, isoB) {
  const toUtcDay = (s) => {
    const [y, m, d] = String(s || '').slice(0, 10).split('-').map(Number);
    if (!y || !m || !d) return NaN;
    return Date.UTC(y, m - 1, d);
  };
  const a = toUtcDay(isoA);
  const b = toUtcDay(isoB);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86400000);
}

module.exports = (Base) => class extends Base {
  // ════════════════════════════════════════════════════════════════
  // EMPRESTADO / A RECEBER (LENT & BORROWED)
  // ════════════════════════════════════════════════════════════════
  checkLoanFamily(loanId, familyId) {
    try {
      if (!loanId || !familyId) return false;
      const row = this.db.prepare(
        'SELECT 1 FROM personal_loans l JOIN users u ON u.id = l.user_id WHERE l.id = ? AND u.family_id = ?'
      ).get(loanId, familyId);
      return !!row;
    } catch (_) {
      return false;
    }
  }

  getLoans(userId) {
    const uid = (typeof userId === 'object' && userId !== null) ? (userId.userId || userId.id) : userId;
    const viewer = getViewerScope(this, uid, { ownIfNoFamily: true });
    if (!viewer.user) return { items: [], totalLentOpen: 0, totalBorrowedOpen: 0, openCount: 0 };

    const scope = scopeSql(
      { ...viewer, kind: viewer.kind === 'own' ? 'own' : 'family' },
      ['u.family_id'],
      ['l.user_id']
    );

    const rows = this.db.prepare(`
      SELECT l.*, u.name as user_name, a.name as account_name
      FROM personal_loans l
      JOIN users u ON u.id = l.user_id
      LEFT JOIN accounts a ON a.id = l.account_id
      WHERE 1=1${scope.sql}
      ORDER BY CASE WHEN l.status = 'open' THEN 0 ELSE 1 END, COALESCE(l.due_date, l.loan_date) ASC, l.id DESC
    `).all(...scope.params);

    let totalLentOpen = 0;
    let totalBorrowedOpen = 0;
    let openCount = 0;

    const items = rows.map(r => {
      const amount = roundMoney(r.amount);
      const settled = roundMoney(r.settled_amount || 0);
      const remaining = roundMoney(Math.max(0, amount - settled));
      if (r.status === 'open') {
        openCount++;
        if (r.direction === 'lent') totalLentOpen = roundMoney(totalLentOpen + remaining);
        else totalBorrowedOpen = roundMoney(totalBorrowedOpen + remaining);
      }
      return { ...r, amount, settled_amount: settled, remaining };
    });

    return { items, totalLentOpen, totalBorrowedOpen, openCount };
  }

  createLoan({ user_id, direction, person_name, description = '', amount, loan_date, due_date = null, account_id = null }) {
    const amt = roundMoney(Number(amount));
    if (!(amt > 0)) return { success: false, error: 'Informe um valor positivo.' };
    if (direction !== 'lent' && direction !== 'borrowed') {
      return { success: false, error: 'Tipo inválido (emprestei ou peguei emprestado).' };
    }
    const person = String(person_name || '').trim();
    if (!person) return { success: false, error: 'Informe o nome da pessoa.' };

    const user = this.db.prepare('SELECT family_id FROM users WHERE id = ?').get(user_id);
    if (!user) return { success: false, error: 'Usuário não encontrado.' };

    const dateStr = (typeof loan_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(loan_date))
      ? loan_date
      : toLocalDateString(new Date());
    const dueStr = (typeof due_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(due_date)) ? due_date : null;

    const r = this.db.prepare(`
      INSERT INTO personal_loans (user_id, family_id, direction, person_name, description, amount, settled_amount, loan_date, due_date, status, account_id)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, 'open', ?)
    `).run(user_id, user.family_id, direction, person, String(description || '').trim() || null, amt, dateStr, dueStr, account_id || null);

    return { success: true, id: r.lastInsertRowid };
  }

  settleLoan({ id, amount = null, settled_date = null }) {
    const loan = this.db.prepare('SELECT * FROM personal_loans WHERE id = ?').get(id);
    if (!loan) return { success: false, error: 'Registro não encontrado.' };
    if (loan.status === 'settled') return { success: false, error: 'Este registro já foi quitado.' };

    const remaining = roundMoney(Math.max(0, Number(loan.amount) - Number(loan.settled_amount || 0)));
    const payAmt = (amount !== null && amount !== undefined && amount !== '') ? roundMoney(Number(amount)) : remaining;
    if (!(payAmt > 0)) return { success: false, error: 'Informe um valor positivo.' };

    const newSettled = roundMoney(Math.min(Number(loan.amount), Number(loan.settled_amount || 0) + payAmt));
    const isNowSettled = newSettled >= roundMoney(loan.amount) - 0.009;
    const dateStr = (typeof settled_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(settled_date))
      ? settled_date
      : toLocalDateString(new Date());

    this.db.prepare(`
      UPDATE personal_loans
      SET settled_amount = ?, status = ?, settled_date = ?
      WHERE id = ?
    `).run(newSettled, isNowSettled ? 'settled' : 'open', isNowSettled ? dateStr : loan.settled_date, id);

    return { success: true, status: isNowSettled ? 'settled' : 'open', settled_amount: newSettled };
  }

  deleteLoan(id) {
    this.db.prepare('DELETE FROM personal_loans WHERE id = ?').run(id);
    return { success: true };
  }

  // ════════════════════════════════════════════════════════════════
  // ORÇAMENTOS POR PROJETO / EVENTO (VIAGEM, REFORMA, NATAL)
  // ════════════════════════════════════════════════════════════════
  checkEventBudgetFamily(budgetId, familyId) {
    try {
      if (!budgetId || !familyId) return false;
      const row = this.db.prepare(
        'SELECT 1 FROM event_budgets eb JOIN users u ON u.id = eb.user_id WHERE eb.id = ? AND u.family_id = ?'
      ).get(budgetId, familyId);
      return !!row;
    } catch (_) {
      return false;
    }
  }

  getEventBudgets(userId) {
    const uid = (typeof userId === 'object' && userId !== null) ? (userId.userId || userId.id) : userId;
    const viewer = getViewerScope(this, uid, { ownIfNoFamily: true });
    if (!viewer.user) return [];

    const scope = scopeSql(
      { ...viewer, kind: viewer.kind === 'own' ? 'own' : 'family' },
      ['u.family_id'],
      ['eb.user_id']
    );

    const budgets = this.db.prepare(`
      SELECT eb.*, u.name as user_name
      FROM event_budgets eb
      JOIN users u ON u.id = eb.user_id
      WHERE 1=1${scope.sql}
      ORDER BY eb.end_date DESC, eb.id DESC
    `).all(...scope.params);

    const today = toLocalDateString(new Date());
    const entriesStmt = this.db.prepare(
      'SELECT * FROM event_budget_entries WHERE event_budget_id = ? ORDER BY entry_date DESC, id DESC'
    );

    return budgets.map(eb => {
      const entries = entriesStmt.all(eb.id);
      const spent = roundMoney(entries.reduce((s, e) => s + (Number(e.amount) || 0), 0));
      const target = roundMoney(eb.target_amount);
      const remaining = roundMoney(target - spent);
      const pct = target > 0 ? Math.round((spent / target) * 1000) / 10 : 0;

      const totalDays = Math.max(1, daysBetweenLocal(eb.start_date, eb.end_date) + 1);
      const elapsedDays = Math.max(0, Math.min(totalDays, daysBetweenLocal(eb.start_date, today) + 1));
      const daysLeft = today > eb.end_date ? 0 : Math.max(1, daysBetweenLocal(today, eb.end_date) + 1);
      const idealPct = today < eb.start_date ? 0 : (today > eb.end_date ? 100 : Math.round((elapsedDays / totalDays) * 1000) / 10);
      const dailyAllowance = remaining > 0 && daysLeft > 0 ? roundMoney(remaining / daysLeft) : 0;

      return {
        ...eb,
        target_amount: target,
        spent,
        remaining,
        pct,
        idealPct,
        totalDays,
        daysLeft,
        dailyAllowance,
        entries,
      };
    });
  }

  createEventBudget({ user_id, name, icon = '✈️', target_amount, start_date, end_date, notes = '' }) {
    const cleanName = String(name || '').trim();
    const target = roundMoney(Number(target_amount));
    if (!cleanName) return { success: false, error: 'Informe o nome do projeto ou evento.' };
    if (!(target > 0)) return { success: false, error: 'Informe um teto positivo.' };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(start_date || '')) || !/^\d{4}-\d{2}-\d{2}$/.test(String(end_date || ''))) {
      return { success: false, error: 'Informe datas válidas de início e fim.' };
    }
    if (end_date < start_date) {
      return { success: false, error: 'A data final deve ser igual ou posterior à data inicial.' };
    }
    const user = this.db.prepare('SELECT family_id FROM users WHERE id = ?').get(user_id);
    if (!user) return { success: false, error: 'Usuário não encontrado.' };

    const r = this.db.prepare(`
      INSERT INTO event_budgets (user_id, family_id, name, icon, target_amount, start_date, end_date, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(user_id, user.family_id, cleanName, icon || '✈️', target, start_date, end_date, String(notes || '').trim() || null);

    return { success: true, id: r.lastInsertRowid };
  }

  addEventBudgetEntry({ event_budget_id, description, amount, entry_date }) {
    const amt = roundMoney(Number(amount));
    const desc = String(description || '').trim();
    if (!event_budget_id || !desc || !(amt > 0)) {
      return { success: false, error: 'Informe descrição e valor positivo.' };
    }
    const exists = this.db.prepare('SELECT 1 FROM event_budgets WHERE id = ?').get(event_budget_id);
    if (!exists) return { success: false, error: 'Projeto/evento não encontrado.' };

    const dateStr = (typeof entry_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry_date))
      ? entry_date
      : toLocalDateString(new Date());

    const r = this.db.prepare(`
      INSERT INTO event_budget_entries (event_budget_id, description, amount, entry_date)
      VALUES (?, ?, ?, ?)
    `).run(event_budget_id, desc, amt, dateStr);

    return { success: true, id: r.lastInsertRowid };
  }

  deleteEventBudget(id) {
    this.db.prepare('DELETE FROM event_budgets WHERE id = ?').run(id);
    return { success: true };
  }
};
