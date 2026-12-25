/**
 * src/database/reports/forecasting-engine.js
 * Projeções Financeiras e Auditoria: Fluxo de Caixa Preditivo (7–90d),
 * Auditoria de Juros/Multas/Descontos e Simulador de Cenários de Estresse.
 */
const { lastDayOfMonth, monthParams, toLocalDateString } = require('../helpers/dates');
const { netAmount, round1, round2 } = require('../helpers/money');
const { notDeletedSql, inMonthSql, getViewerScope, scopeSql } = require('../helpers/queries');

// Encargos contam no mês do pagamento; sem ele, no do vencimento.
const PAID_ON = 'COALESCE(t.payment_date, t.date)';
const IN_YEAR = `strftime('%Y', ${PAID_ON}) = ?`;

module.exports = (Base) => class extends Base {
  getInterestAuditReport(userId, month, year) {
    const scope = scopeSql(getViewerScope(this, userId), ['u.family_id', 'u_acc.family_id'], ['t.user_id', 'a.user_id']);

    // Pagos com multa, desconto ou atraso.
    const source = `
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts a ON t.account_id = a.id
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN users u_acc ON a.user_id = u_acc.id
      WHERE ${notDeletedSql('t')} AND t.is_paid = 1
        AND (t.penalty_amount > 0 OR t.discount_amount > 0 OR (t.payment_date IS NOT NULL AND t.payment_date > t.date))${scope.sql}`;

    // Só ano = ano inteiro; sem ano = todo o histórico.
    let sourceInPeriod = source;
    let params = scope.params;
    if (month && year) {
      sourceInPeriod += ` AND ${inMonthSql(PAID_ON)}`;
      params = [...params, ...monthParams(month, year)];
    } else if (year) {
      sourceInPeriod += ` AND ${IN_YEAR}`;
      params = [...params, String(year)];
    }

    const summary = this.db.prepare(`
      SELECT
        COALESCE(SUM(t.penalty_amount), 0) as total_penalty,
        COALESCE(SUM(t.discount_amount), 0) as total_discount,
        COUNT(CASE WHEN t.penalty_amount > 0 THEN 1 END) as count_late_paid,
        COUNT(CASE WHEN t.discount_amount > 0 THEN 1 END) as count_discounted,
        COUNT(*) as total_records
      ${sourceInPeriod}
    `).get(...params);

    let totalPenaltyYear = 0;
    if (year) {
      totalPenaltyYear = this.db.prepare(`
        SELECT COALESCE(SUM(t.penalty_amount), 0) as v
        ${source} AND ${IN_YEAR}
      `).get(...scope.params, String(year)).v;
    }

    const transactions = this.db.prepare(`
      SELECT t.*,
             c.name as category_name, c.color as category_color, c.icon as category_icon,
             a.name as account_name, a.bank as account_bank
      ${sourceInPeriod}
      ORDER BY t.penalty_amount DESC, ${PAID_ON} DESC
    `).all(...params);

    let totalDaysLate = 0;
    let lateTxsCount = 0;
    let sumDailyRates = 0;

    const enrichedTransactions = transactions.map(t => {
      const due = t.date ? t.date.split(' ')[0] : null;
      const pay = t.payment_date ? t.payment_date.split(' ')[0] : due;
      let daysLate = 0;
      if (due && pay && pay > due) {
        const dDue = new Date(due + 'T00:00:00');
        const dPay = new Date(pay + 'T00:00:00');
        daysLate = Math.round((dPay - dDue) / (1000 * 60 * 60 * 24));
      }
      const penalty = t.penalty_amount || 0;
      const base = t.amount || 0;
      const totalPct = base > 0 && penalty > 0 ? (penalty / base) * 100 : 0;
      const dailyPct = daysLate > 0 && totalPct > 0 ? (totalPct / daysLate) : totalPct;

      if (penalty > 0 && daysLate > 0) {
        totalDaysLate += daysLate;
        sumDailyRates += dailyPct;
        lateTxsCount++;
      }

      return {
        ...t,
        days_late: daysLate,
        total_interest_pct: totalPct,
        daily_interest_pct: dailyPct,
        net_paid: netAmount(t)
      };
    });

    summary.avg_days_late = lateTxsCount > 0 ? Math.round(totalDaysLate / lateTxsCount) : 0;
    summary.avg_daily_rate = lateTxsCount > 0 ? parseFloat((sumDailyRates / lateTxsCount).toFixed(3)) : 0;
    summary.total_penalty_year = totalPenaltyYear;

    const byCategory = this.db.prepare(`
      SELECT
        COALESCE(c.id, 0) as category_id,
        COALESCE(c.name, 'Sem Categoria') as category_name,
        COALESCE(c.color, '#64748b') as category_color,
        COALESCE(c.icon, '📦') as category_icon,
        COALESCE(SUM(t.penalty_amount), 0) as total_penalty,
        COALESCE(SUM(t.discount_amount), 0) as total_discount,
        COUNT(CASE WHEN t.penalty_amount > 0 THEN 1 END) as count
      ${sourceInPeriod}
      GROUP BY c.id
      HAVING total_penalty > 0 OR total_discount > 0
      ORDER BY total_penalty DESC
    `).all(...params);

    const bySupplier = this.db.prepare(`
      SELECT
        t.description,
        COALESCE(SUM(t.penalty_amount), 0) as total_penalty,
        COALESCE(SUM(t.discount_amount), 0) as total_discount,
        COUNT(CASE WHEN t.penalty_amount > 0 THEN 1 END) as count
      ${sourceInPeriod}
      GROUP BY t.description
      HAVING total_penalty > 0 OR total_discount > 0
      ORDER BY total_penalty DESC
      LIMIT 15
    `).all(...params);

    const byAccount = this.db.prepare(`
      SELECT
        a.id as account_id,
        a.name as account_name,
        a.bank as account_bank,
        COALESCE(SUM(t.penalty_amount), 0) as total_penalty,
        COUNT(CASE WHEN t.penalty_amount > 0 THEN 1 END) as count
      ${sourceInPeriod}
      GROUP BY a.id
      HAVING total_penalty > 0
      ORDER BY total_penalty DESC
    `).all(...params);

    // As telas usam os dois formatos: snake_case (consulta) e camelCase.
    return {
      summary: {
        ...summary,
        totalPenalty: summary.total_penalty,
        totalDiscount: summary.total_discount,
        penaltyCount: summary.count_late_paid,
        discountCount: summary.count_discounted,
        avgDaysLate: summary.avg_days_late,
        avgDailyRate: summary.avg_daily_rate,
        totalRecords: summary.total_records
      },
      byCategory,
      bySupplier: bySupplier.map(s => ({ ...s, supplier: s.description || 'Diversos' })),
      byAccount,
      transactions: enrichedTransactions
    };
  }

  getPredictiveCashflowForecast({ userId, days = 30 }) {
    const user = userId && this.db.prepare('SELECT family_id FROM users WHERE id = ?').get(userId);
    if (!user) return { timeline: [], initialBalance: 0, hasNegativeRisk: false };

    const accounts = this.db.prepare(`
      SELECT a.* FROM accounts a
      JOIN users u ON a.user_id = u.id
      WHERE (u.family_id = ? OR a.user_id = ?) AND a.is_active = 1 AND a.type IN ('checking', 'wallet', 'savings')
    `).all(user.family_id, userId);

    const pendingTxsOfDay = this.db.prepare(`
      SELECT t.type, t.amount
      FROM transactions t
      JOIN users u ON t.user_id = u.id
      WHERE ${notDeletedSql('t')} AND (u.family_id = ? OR t.user_id = ?) AND t.date = ? AND t.is_paid = 0 AND t.is_avulso != 2
    `);
    // Só recorrências ativas que ainda NÃO viraram lançamento no mês; dia 31 cai no último dia de meses curtos.
    const pendingRecurringOfDay = this.db.prepare(`
      SELECT ri.type, ri.amount
      FROM recurring_items ri
      JOIN users u ON ri.user_id = u.id
      WHERE (u.family_id = ? OR ri.user_id = ?)
        AND ri.is_active = 1
        AND ${notDeletedSql('ri')}
        AND (ri.due_day = ? OR (ri.due_day > ? AND ? = ?))
        AND NOT EXISTS (
          SELECT 1 FROM transactions t
          WHERE t.recurring_item_id = ri.id AND ${notDeletedSql('t')} AND ${inMonthSql('t.date')}
        )
    `);
    const invoicesDueOnDay = this.db.prepare(`
      SELECT inv.amount
      FROM invoices inv
      JOIN accounts a ON inv.card_account_id = a.id
      JOIN users u ON a.user_id = u.id
      WHERE (u.family_id = ? OR a.user_id = ?) AND inv.due_date = ? AND inv.is_paid = 0
    `);

    const initialBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
    const overdraftAvailable = accounts.reduce((sum, a) => sum + (a.overdraft_limit || 0), 0);

    const totalDays = Math.min(90, Math.max(7, parseInt(days, 10) || 30));
    const timeline = [];
    let currentBalance = initialBalance;
    let firstNegativeDate = null;
    let minBalance = initialBalance;

    const startDate = new Date();

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      const dateStr = toLocalDateString(d);
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      const day = d.getDate();
      const lastDay = lastDayOfMonth(year, month);

      let dailyIncome = 0;
      let dailyExpense = 0;

      const pending = [
        ...pendingTxsOfDay.all(user.family_id, userId, dateStr),
        ...pendingRecurringOfDay.all(user.family_id, userId, day, lastDay, day, lastDay, ...monthParams(month, year))
      ];
      for (const item of pending) {
        if (item.type === 'income') dailyIncome += item.amount;
        else if (item.type === 'expense') dailyExpense += item.amount;
      }
      for (const inv of invoicesDueOnDay.all(user.family_id, userId, dateStr)) {
        dailyExpense += inv.amount;
      }

      currentBalance = currentBalance + dailyIncome - dailyExpense;
      if (currentBalance < minBalance) minBalance = currentBalance;
      if (currentBalance < 0 && !firstNegativeDate) firstNegativeDate = dateStr;

      timeline.push({
        date: dateStr,
        dayOfWeek: d.toLocaleDateString('pt-BR', { weekday: 'short' }),
        dailyIncome: round2(dailyIncome),
        dailyExpense: round2(dailyExpense),
        projectedBalance: round2(currentBalance),
        isNegative: currentBalance < 0,
        usesOverdraft: currentBalance < 0 && (currentBalance + overdraftAvailable) >= 0
      });
    }

    return {
      timeline,
      initialBalance: round2(initialBalance),
      overdraftAvailable,
      finalProjectedBalance: round2(currentBalance),
      minProjectedBalance: round2(minBalance),
      hasNegativeRisk: firstNegativeDate !== null,
      firstNegativeDate,
      daysAnalyzed: totalDays
    };
  }

  simulateStressScenarios(userId, { incomeShockPct = 0, fixedExpenseShockPct = 0, variableExpenseShockPct = 0 } = {}) {
    const dre = this.getPersonalDRE(userId);
    const patrimony = this.getPatrimonyAllocation(userId);

    // Sem dados no mês, simula com valores de exemplo.
    const baseIncome = dre.grossIncome || 5000;
    const baseEssential = dre.totalEssential || 2500;
    const baseLifestyle = dre.totalLifestyle || 1500;
    const liquidReserve = (patrimony?.distribution || [])
      .filter(d => ['checking', 'cdb_di'].includes(d.key))
      .reduce((sum, d) => sum + d.amount, 0) || patrimony.totalAssets || 10000;

    const simulatedIncome = Math.max(0, baseIncome * (1 - (incomeShockPct / 100)));
    const simulatedEssential = baseEssential * (1 + (fixedExpenseShockPct / 100));
    const simulatedLifestyle = Math.max(0, baseLifestyle * (1 - (variableExpenseShockPct / 100)));

    const simulatedTotalExpenses = simulatedEssential + simulatedLifestyle;
    const simulatedNetMonthly = simulatedIncome - simulatedTotalExpenses;

    let emergencyRunwayMonths = 999;
    let stressStatus = 'safe';
    let stressDiagnosis = '🟢 Finanças Resilientes: O orçamento continua gerando superávit mesmo sob o cenário de estresse.';

    if (simulatedNetMonthly < 0) {
      emergencyRunwayMonths = round1(liquidReserve / Math.abs(simulatedNetMonthly));
      if (emergencyRunwayMonths < 3) {
        stressStatus = 'critical';
        stressDiagnosis = `🔴 Risco Alto: A reserva cobrirá apenas ${emergencyRunwayMonths} meses de déficit. Recomenda-se cortar despesas variáveis imediatamente.`;
      } else if (emergencyRunwayMonths < 6) {
        stressStatus = 'warning';
        stressDiagnosis = `🟡 Atenção: Sobrevida estimada de ${emergencyRunwayMonths} meses. Reserva cobre o período de reestruturação.`;
      } else {
        stressStatus = 'moderate';
        stressDiagnosis = `🟢 Resiliência Moderada: Sobrevida de ${emergencyRunwayMonths} meses de reserva em caixa.`;
      }
    }

    return {
      base: {
        income: baseIncome,
        essential: baseEssential,
        lifestyle: baseLifestyle,
        liquidReserve
      },
      simulated: {
        income: round2(simulatedIncome),
        essential: round2(simulatedEssential),
        lifestyle: round2(simulatedLifestyle),
        totalExpenses: round2(simulatedTotalExpenses),
        netMonthly: round2(simulatedNetMonthly),
        emergencyRunwayMonths
      },
      shocks: {
        incomeShockPct,
        fixedExpenseShockPct,
        variableExpenseShockPct
      },
      stressStatus,
      stressDiagnosis
    };
  }
};
