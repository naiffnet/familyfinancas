/**
 * src/database/reports/budgets-goals.js
 * Limites de gasto (budgets) e metas/cofrinhos com simulação de aportes (goals).
 */
const { currentActor } = require('../core/actor-context');
const { monthParams } = require('../helpers/dates');
const { round1, round2 } = require('../helpers/money');
const { notDeletedSql, netAmountSql, inMonthSql, getViewerScope, scopeSql } = require('../helpers/queries');

/** Meta da família: marcada assim por um adulto responsável; todos da mesma família acompanham. */
const FAMILY_GOAL_SQL = `(g.is_family = 1 AND o.profile_type IN (1, 2)
  AND o.family_id = (SELECT family_id FROM users WHERE id = ?))`;

module.exports = (Base) => class extends Base {
  // Os limites são sempre do próprio usuário; o escopo por perfil vale só para o gasto somado.
  getBudgets(userId, month, year) {
    const scope = scopeSql(getViewerScope(this, userId), ['u.family_id'], ['t.user_id']);
    return this.db.prepare(`
      SELECT b.*, c.name as category_name, c.color, c.icon,
        COALESCE((
          SELECT ROUND(SUM(${netAmountSql('t')}), 2)
          FROM transactions t
          LEFT JOIN accounts a ON t.account_id = a.id
          LEFT JOIN users u ON t.user_id = u.id
          WHERE ${notDeletedSql('t')} AND t.is_avulso != 2
            AND t.category_id=b.category_id${scope.sql}
            AND t.type='expense' AND (t.is_paid=1 OR a.type='credit')
            AND ${inMonthSql('t.date')}
        ), 0) as spent
      FROM budgets b JOIN categories c ON b.category_id = c.id
      WHERE b.user_id=? AND b.month=? AND b.year=?
    `).all(...scope.params, ...monthParams(month, year), userId, month, year);
  }

  setBudget(data) {
    this.db.prepare(`INSERT INTO budgets (user_id, category_id, month, year, amount) VALUES (@user_id, @category_id, @month, @year, @amount) ON CONFLICT(user_id, category_id, month, year) DO UPDATE SET amount=@amount`).run(data);
    const user = this.db.prepare("SELECT family_id, name FROM users WHERE id = ?").get(data.user_id);
    const cat = this.db.prepare("SELECT name FROM categories WHERE id = ?").get(data.category_id);
    const familyId = user ? user.family_id : null;
    this.logEvent('budget:set', `Usuário "${user ? user.name : 'Desconhecido'}" definiu orçamento da categoria "${cat ? cat.name : 'Outras'}" para R$ ${data.amount} (${data.month}/${data.year}).`, familyId);
    return { success: true };
  }

  getGoals(userId) {
    const goals = this.db.prepare(`
      SELECT g.*, o.name AS owner_name FROM goals g JOIN users o ON o.id = g.user_id
      WHERE g.user_id = ? OR ${FAMILY_GOAL_SQL}
      ORDER BY g.is_completed ASC, g.is_family DESC, g.created_at DESC
    `).all(userId, userId);
    const helpers = this.db.prepare(`
      SELECT u.name, ROUND(SUM(d.amount), 2) AS amount FROM goal_deposits d JOIN users u ON u.id = d.user_id
      WHERE d.goal_id = ? GROUP BY u.id ORDER BY amount DESC
    `);
    return goals.map(g => (g.is_family ? { ...g, helpers: helpers.all(g.id) } : g));
  }

  /** Meta da família que esta pessoa pode ajudar a encher, ou undefined. */
  getFamilyGoal(goalId, userId) {
    return this.db.prepare(`SELECT g.* FROM goals g JOIN users o ON o.id = g.user_id WHERE g.id = ? AND ${FAMILY_GOAL_SQL}`).get(goalId, userId);
  }

  createGoal(data) {
    const payload = {
      current_amount: 0,
      deadline: null,
      color: '#10b981',
      icon: '🎯',
      yield_rate: 0,
      goal_type: 'general',
      ...data,
      is_family: data.is_family ? 1 : 0
    };
    const r = this.db.prepare(`INSERT INTO goals (user_id, name, target_amount, current_amount, deadline, color, icon, yield_rate, goal_type, is_family) VALUES (@user_id, @name, @target_amount, @current_amount, @deadline, @color, @icon, @yield_rate, @goal_type, @is_family)`).run(payload);
    const user = this.db.prepare("SELECT family_id, name FROM users WHERE id = ?").get(data.user_id);
    const familyId = user ? user.family_id : null;
    this.logEvent('goal:create', `Usuário "${user ? user.name : 'Desconhecido'}" criou uma meta: "${data.name}" (Meta: R$ ${data.target_amount}).`, familyId);
    return { success: true, id: r.lastInsertRowid };
  }

  updateGoal(data) {
    const payload = {
      color: '#10b981',
      icon: '🎯',
      yield_rate: 0,
      goal_type: 'general',
      ...data,
      is_family: data.is_family === undefined ? null : (data.is_family ? 1 : 0)
    };
    this.db.prepare(`UPDATE goals SET name=@name, target_amount=@target_amount, deadline=@deadline, color=@color, icon=@icon, yield_rate=@yield_rate, goal_type=@goal_type, is_family=COALESCE(@is_family, is_family) WHERE id=@id`).run(payload);
    return { success: true };
  }

  deleteGoal(id) {
    const goal = this.db.prepare('SELECT g.name, u.family_id, u.name as user_name FROM goals g JOIN users u ON g.user_id = u.id WHERE g.id = ?').get(id);
    this.db.prepare('DELETE FROM goal_deposits WHERE goal_id=?').run(id);
    this.db.prepare('DELETE FROM goals WHERE id=?').run(id);
    if (goal) {
      this.logEvent('goal:delete', `Usuário "${goal.user_name}" excluiu a meta "${goal.name}".`, goal.family_id);
    }
    return { success: true };
  }

  addGoalDeposit({ goal_id, amount, note, date }, userId = currentActor()?.userId ?? null) {
    let id;
    this.db.transaction(() => {
      id = this.db.prepare('INSERT INTO goal_deposits (goal_id, amount, note, date, user_id) VALUES (?,?,?,?,?)').run(goal_id, amount, note, date, userId).lastInsertRowid;
      this.db.prepare('UPDATE goals SET current_amount=current_amount+?, is_completed=CASE WHEN current_amount+?>=target_amount THEN 1 ELSE 0 END WHERE id=?').run(amount, amount, goal_id);
    })();
    return { success: true, id };
  }

  /** Tira um depósito do cofrinho (o cofrinho ou o depósito podem já não existir). */
  removeGoalDeposit(depositId) {
    const deposit = this.db.prepare('SELECT * FROM goal_deposits WHERE id = ?').get(depositId);
    if (!deposit) return;
    this.db.prepare('DELETE FROM goal_deposits WHERE id = ?').run(depositId);
    this.db.prepare('UPDATE goals SET current_amount=MAX(0, ROUND(current_amount-?, 2)), is_completed=CASE WHEN current_amount-?>=target_amount THEN 1 ELSE 0 END WHERE id=?')
      .run(deposit.amount, deposit.amount, deposit.goal_id);
  }

  getGoalSimulations(userId) {
    const goals = this.getGoals(userId);
    const today = new Date();

    return goals.map(g => {
      const target = Number(g.target_amount || 0);
      const current = Number(g.current_amount || 0);
      const remaining = Math.max(0, target - current);
      const yieldRate = Number(g.yield_rate || 0);

      let monthsRemaining = 0;
      let pmtSuggested = 0;
      let projectedYield = 0;

      if (g.deadline) {
        const parts = String(g.deadline).split(/[ T]/)[0].split('-').map(Number);
        const d = (parts.length === 3 && parts[0] && parts[1] && parts[2])
          ? new Date(parts[0], parts[1] - 1, parts[2])
          : new Date(g.deadline);
        if (!isNaN(d.getTime())) {
          monthsRemaining = Math.max(1, (d.getFullYear() - today.getFullYear()) * 12 + (d.getMonth() - today.getMonth()));
        }
      }

      if (remaining > 0 && monthsRemaining > 0) {
        if (yieldRate > 0) {
          const monthlyRate = Math.pow(1 + (yieldRate / 100), 1 / 12) - 1;
          const n = monthsRemaining;
          const compFactor = Math.pow(1 + monthlyRate, n);
          const annuityFactor = (compFactor - 1) / monthlyRate;
          const targetNeededFromDeposits = target - (current * compFactor);

          if (targetNeededFromDeposits <= 0) {
            projectedYield = (current * compFactor) - current;
          } else {
            pmtSuggested = Math.max(0, targetNeededFromDeposits / annuityFactor);
            const totalDeposited = pmtSuggested * n;
            projectedYield = target - (current + totalDeposited);
          }
        } else {
          pmtSuggested = remaining / monthsRemaining;
        }
      }

      const progressPct = target > 0 ? Math.min(100, (current / target) * 100) : 0;

      return {
        ...g,
        remainingAmount: round2(remaining),
        monthsRemaining,
        suggestedMonthlyDeposit: round2(pmtSuggested),
        projectedYield: Math.max(0, round2(projectedYield)),
        progressPct: round1(progressPct)
      };
    });
  }
};
