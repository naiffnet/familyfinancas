/**
 * src/database/reports/dashboard-queries.js
 * Resumo do mês, visão geral e gráficos do Dashboard.
 */
const { cardInvoiceDueDate, cardInvoiceMonthOf, getCardBillingCycle, monthParams, monthsSinceCreation, toLocalDateString } = require('../helpers/dates');
const { netAmount, roundMoney } = require('../helpers/money');
const { notDeletedSql, netAmountSql, inMonthSql, getViewerScope, scopeSql } = require('../helpers/queries');

// Lançamento visível = da família/usuário por quem lançou (u_tx) OU pelo dono da conta (u_acc).
const TX_FAMILY_COLS = ['u_tx.family_id', 'u_acc.family_id'];
const TX_OWN_COLS = ['t.user_id', 'a.user_id'];

const ACCOUNT_AND_USERS_JOINS = `
  LEFT JOIN accounts a ON t.account_id = a.id
  LEFT JOIN users u_acc ON a.user_id = u_acc.id
  LEFT JOIN users u_tx ON t.user_id = u_tx.id`;

// Dono exibido: o da conta; na falta dela, o do item recorrente; por último, quem lançou.
const OWNER_COLUMNS = `
  COALESCE(a.user_id, ri.user_id, t.user_id) as user_id,
  COALESCE(u_acc.name, u_rec.name, u_tx.name) as user_name,
  COALESCE(u_acc.avatar_color, u_rec.avatar_color, u_tx.avatar_color) as user_avatar_color`;

const PAID_ON = 'COALESCE(t.payment_date, t.date)';

/** Entradas do mês em uma conta: avulsas + recorrentes geradas + recorrentes que ainda não viraram lançamento. */
function accountMonthlyIncome(db, accountId, month, year, now) {
  const period = monthParams(month, year);
  const sumIncome = (condition) => db.prepare(`
    SELECT COALESCE(SUM(amount),0) as v FROM transactions
    WHERE ${notDeletedSql()} AND account_id=? AND type='income' AND ${condition} AND ${inMonthSql()}
  `).get(accountId, ...period).v;

  const avulsoIncome = sumIncome('is_avulso=1');
  const generatedIncome = sumIncome('recurring_item_id IS NOT NULL');

  const pendingItems = db.prepare(`
    SELECT ri.* FROM recurring_items ri
    WHERE ri.account_id=? AND ri.type='income' AND ri.is_active=1
      AND NOT EXISTS (SELECT 1 FROM transactions WHERE recurring_item_id=ri.id AND ${inMonthSql()})
  `).all(accountId, ...period);

  let projectedIncome = 0;
  for (const item of pendingItems) {
    const monthsDiff = monthsSinceCreation(item.created_at, year, month, now);
    if (monthsDiff >= 0 && (!item.repeat_months || item.repeat_months <= 0 || monthsDiff < item.repeat_months)) {
      projectedIncome += item.amount;
    }
  }
  return avulsoIncome + generatedIncome + projectedIncome;
}

/** Escopo dos gráficos: sem o ramo de administrador, o perfil 1 vê só a família ou a si mesmo. */
function getChartScope(appDb, userId) {
  const user = appDb.db.prepare('SELECT family_id FROM users WHERE id = ?').get(userId);
  return {
    kind: appDb.getUserPermissions(userId).can_view_all === 1 ? 'family' : 'own',
    familyId: user?.family_id ?? null,
    userId,
  };
}

/**
 * Contas atrasadas como a pessoa as paga: compras no cartão viram uma linha por fatura vencida.
 * Compra de fatura que ainda vai vencer não está atrasada, mesmo feita no mês passado.
 */
function overdueAsBills(items, year, month) {
  const today = toLocalDateString();
  const bills = [];
  const invoices = new Map();
  for (const item of items) {
    const { account_type, closing_day, due_day, ...rest } = item;
    if (account_type !== 'credit' || item.type !== 'expense') { bills.push(rest); continue; }
    const ref = cardInvoiceMonthOf(closing_day, due_day, item.date);
    const date = cardInvoiceDueDate(closing_day, due_day, ref.month, ref.year);
    if (date >= today || ref.year * 12 + ref.month >= Number(year) * 12 + Number(month)) continue;
    const key = `${item.account_id}-${ref.year}-${ref.month}`;
    if (!invoices.has(key)) {
      invoices.set(key, { ...rest, amount: 0, date, description: `Fatura do ${item.account_name}`, invoice_month: ref.month, invoice_year: ref.year });
      bills.push(invoices.get(key));
    }
    const bill = invoices.get(key);
    bill.amount = roundMoney(bill.amount + netAmount(item));
  }
  return bills.map(({ penalty_amount, discount_amount, ...bill }) => bill);
}

module.exports = (Base) => class extends Base {
  getDashboardSummary(userId, month, year) {
    if (month && year) {
      this.generateMonthlyRecurrences(month, year);
    }
    const period = monthParams(month, year);
    const now = new Date();

    const scope = scopeSql(getViewerScope(this, userId), TX_FAMILY_COLS, TX_OWN_COLS);
    const alertDays = this.getSettings(userId).alert_days_before || 3;

    const monthValue = (expression, condition) => this.db.prepare(`
      SELECT ${expression} as v
      FROM transactions t ${ACCOUNT_AND_USERS_JOINS}
      WHERE ${notDeletedSql('t')}${scope.sql} AND ${condition} AND ${inMonthSql('t.date')}
    `).get(...scope.params, ...period).v;

    const netTotal = `COALESCE(SUM(${netAmountSql('t')}),0)`;
    const income = monthValue(netTotal, "t.type='income' AND t.is_paid=1");
    const expense = monthValue(netTotal, "t.type='expense' AND t.is_paid=1");
    const pending = monthValue('COALESCE(SUM(t.amount),0)', "t.type='expense' AND t.is_paid=0");

    const accounts = this.getAccounts(userId);
    const cardSpending = {};
    const cardMonthlyInvoices = {};

    for (const acc of accounts) {
      if (acc.type === 'credit') {
        const cycle = getCardBillingCycle(acc.closing_day, acc.due_day, month, year);
        const cycleSpent = this.db.prepare(`
          SELECT ROUND(COALESCE(SUM(${netAmountSql()}), 0), 2) as v FROM transactions
          WHERE ${notDeletedSql()} AND account_id=? AND type='expense' AND is_avulso != 2
          AND date >= ? AND date <= ?
        `).get(acc.id, cycle.start, cycle.end).v;

        // Mesmo valor da tela Bancos & Cartões: getAccounts já soma as parcelas futuras,
        // que prendem limite mesmo antes de virarem lançamento.
        const totalCommitted = acc.credit_used;

        cardMonthlyInvoices[acc.id] = cycleSpent;
        cardSpending[acc.id] = totalCommitted;
        acc.current_invoice = cycleSpent;
        acc.committed_limit = totalCommitted;
      } else {
        acc.monthly_income = accountMonthlyIncome(this.db, acc.id, month, year, now);
      }
    }

    const recurringOfMonth = (condition, orderBy = '') => this.db.prepare(`
      SELECT t.*, ri.is_priority, ri.due_day, ri.name as rec_name, ri.icon as rec_icon,
             a.name as account_name, ${OWNER_COLUMNS}
      FROM transactions t
      JOIN recurring_items ri ON t.recurring_item_id = ri.id ${ACCOUNT_AND_USERS_JOINS}
      LEFT JOIN users u_rec ON ri.user_id = u_rec.id
      WHERE ${notDeletedSql('t')}${scope.sql} AND ${inMonthSql('t.date')} AND ${condition}
      ${orderBy}
    `).all(...scope.params, ...period);

    const priorityItems = recurringOfMonth('ri.is_priority=1', 'ORDER BY t.is_paid ASC, t.date ASC');

    // Alertas de vencimento pela data real (hoje .. hoje + alertDays), cobrindo virada de mês
    const todayStr = toLocalDateString(now);
    const limitDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + alertDays);
    const limitStr = toLocalDateString(limitDate);
    if (limitDate.getMonth() !== now.getMonth() || limitDate.getFullYear() !== now.getFullYear()) {
      this.generateMonthlyRecurrences(limitDate.getMonth() + 1, limitDate.getFullYear());
    }
    const alertItems = this.db.prepare(`
      SELECT t.*, ri.is_priority, ri.due_day, ri.name as rec_name, ri.icon as rec_icon,
             a.name as account_name, ${OWNER_COLUMNS}
      FROM transactions t
      JOIN recurring_items ri ON t.recurring_item_id = ri.id ${ACCOUNT_AND_USERS_JOINS}
      LEFT JOIN users u_rec ON ri.user_id = u_rec.id
      WHERE ${notDeletedSql('t')}${scope.sql}
        AND t.is_paid = 0 AND t.is_avulso != 2
        AND substr(t.date, 1, 10) >= ? AND substr(t.date, 1, 10) <= ?
      ORDER BY t.date ASC
    `).all(...scope.params, todayStr, limitStr);

    const totalRecurring = monthValue('COUNT(*)', "t.type='expense'");
    const paidRecurring = monthValue('COUNT(*)', "t.type='expense' AND t.is_paid=1");

    const [m, y] = period;
    const overduePreviousItems = overdueAsBills(this.db.prepare(`
      SELECT t.id, t.account_id, t.description, t.amount, t.type, t.date, t.is_paid, t.recurring_item_id,
             t.penalty_amount, t.discount_amount, a.type as account_type, a.closing_day, a.due_day,
             c.name as category_name, c.icon as category_icon,
             a.name as account_name, a.bank as account_bank, a.color as account_color,
             ri.name as rec_name, ri.icon as rec_icon, ${OWNER_COLUMNS}
      FROM transactions t ${ACCOUNT_AND_USERS_JOINS}
      LEFT JOIN recurring_items ri ON t.recurring_item_id = ri.id
      LEFT JOIN users u_rec ON ri.user_id = u_rec.id
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE ${notDeletedSql('t')}${scope.sql} AND t.is_paid = 0 AND t.is_avulso != 2 AND t.amount > 0 AND t.date < ?
      ORDER BY t.date DESC, t.amount DESC
    `).all(...scope.params, `${y}-${m}-01`), y, m);

    return { income, expense, pending, balance: income - expense, accounts, cardSpending, cardMonthlyInvoices, priorityItems, alertItems, totalRecurring, paidRecurring, alertDays, overduePreviousItems };
  }

  getGeneralDashboardSummary(userId) {
    const viewer = getViewerScope(this, userId);
    const txScope = scopeSql(viewer, ['u.family_id'], ['t.user_id']);
    const goalScope = scopeSql(viewer, ['u.family_id'], ['g.user_id']);
    const accounts = this.getAccounts(userId);

    const debitAccounts = accounts.filter(a => a.type !== 'credit');
    const creditAccounts = accounts.filter(a => a.type === 'credit');

    const totalDebit = debitAccounts.reduce((sum, a) => sum + a.balance, 0);
    const totalCredit = creditAccounts.reduce((sum, a) => sum + (a.credit_used !== undefined ? a.credit_used : (a.balance < 0 ? -a.balance : 0)), 0);

    const totalPending = this.db.prepare(`
      SELECT COALESCE(SUM(t.amount), 0) as v
      FROM transactions t LEFT JOIN users u ON t.user_id = u.id
      WHERE ${notDeletedSql('t')} AND t.type='expense' AND t.is_paid=0${txScope.sql}
    `).get(...txScope.params).v;

    const goals = this.db.prepare(`
      SELECT g.* FROM goals g LEFT JOIN users u ON g.user_id = u.id
      WHERE g.is_completed=0${goalScope.sql}
      ORDER BY g.created_at DESC
    `).all(...goalScope.params);

    return {
      netWorth: totalDebit - totalCredit,
      creditCardBalance: totalCredit,
      totalPending,
      accounts,
      goals,
    };
  }

  getMonthlyChart(userId, months = 6) {
    const now = new Date();
    const scope = scopeSql(getChartScope(this, userId), ['u.family_id'], ['t.user_id']);
    const paidTotal = this.db.prepare(`
      SELECT COALESCE(SUM(${netAmountSql('t')}),0) as v
      FROM transactions t LEFT JOIN users u ON t.user_id = u.id
      WHERE ${notDeletedSql('t')}${scope.sql} AND t.type = ? AND t.is_paid=1 AND ${inMonthSql(PAID_ON)}
    `);

    const result = [];
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const period = monthParams(d.getMonth() + 1, d.getFullYear());
      result.push({
        month: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
        income: paidTotal.get(...scope.params, 'income', ...period).v,
        expense: paidTotal.get(...scope.params, 'expense', ...period).v,
      });
    }
    return result;
  }

  getCategoryChart(userId, month, year) {
    const scope = scopeSql(getChartScope(this, userId), ['u.family_id'], ['t.user_id']);
    return this.db.prepare(`
      SELECT c.name, c.color, c.icon, COALESCE(SUM(${netAmountSql('t')}),0) as total
      FROM transactions t JOIN categories c ON t.category_id = c.id LEFT JOIN users u ON t.user_id = u.id
      WHERE ${notDeletedSql('t')}${scope.sql} AND t.type='expense' AND t.is_paid=1 AND ${inMonthSql(PAID_ON)}
      GROUP BY t.category_id ORDER BY total DESC
    `).all(...scope.params, ...monthParams(month, year));
  }
};
