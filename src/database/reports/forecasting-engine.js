/**
 * src/database/reports/forecasting-engine.js
 * Projeções Financeiras e Auditoria: Fluxo de Caixa Preditivo (7–90d),
 * Auditoria de Juros/Multas/Descontos e Simulador de Cenários de Estresse.
 */
const { cardPurchaseDueDate, clampedDateString, monthParams, shiftMonth, toLocalDateString } = require('../helpers/dates');
const { netAmount, round1, round2 } = require('../helpers/money');
const { notDeletedSql, inMonthSql, getViewerScope, scopeSql, hidePrivateSql } = require('../helpers/queries');
const { installmentAt } = require('../services/recurring-generator');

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

    // Família inteira só para quem pode ver tudo; os demais projetam os próprios dados
    const viewer = getViewerScope(this, userId);
    const who = [viewer.kind === 'own' ? null : user.family_id, viewer.userId];

    const accounts = this.db.prepare(`
      SELECT a.* FROM accounts a
      JOIN users u ON a.user_id = u.id
      WHERE (u.family_id = ? OR a.user_id = ?) AND a.is_active = 1 AND a.type IN ('checking', 'wallet', 'savings')${hidePrivateSql('a', viewer.userId)}
    `).all(...who);

    const startDate = new Date();
    const today = toLocalDateString(startDate);
    const byDate = {};
    let overdueExpense = 0;
    // Compra no cartão pesa no vencimento da fatura, não no dia da compra. Conta atrasada precisa
    // ser paga já: entra hoje. Entrada atrasada não conta, porque não é certo que venha.
    const plan = (item, date) => {
      let when = item.account_type === 'credit' ? cardPurchaseDueDate(item.closing_day, item.due_day, date) : date;
      if (when < today) {
        if (item.type !== 'expense') return;
        overdueExpense += netAmount(item);
        when = today;
      }
      if (!byDate[when]) byDate[when] = { income: 0, expense: 0 };
      byDate[when][item.type] += netAmount(item);
    };

    this.db.prepare(`
      SELECT t.type, t.date, t.amount, t.penalty_amount, t.discount_amount,
             a.type as account_type, a.closing_day, a.due_day
      FROM transactions t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN accounts a ON t.account_id = a.id
      WHERE ${notDeletedSql('t')} AND (u.family_id = ? OR t.user_id = ?)
        AND t.is_paid = 0 AND t.is_avulso != 2 AND t.type IN ('income', 'expense')
        AND COALESCE(a.type, 'checking') IN ('checking', 'wallet', 'savings', 'credit')${hidePrivateSql('t', viewer.userId)}
    `).all(...who).forEach(t => plan(t, String(t.date).slice(0, 10)));

    // Recorrências que ainda não viraram lançamento, só nos meses em que a série vale
    const recurring = this.db.prepare(`
      SELECT ri.*, a.type as account_type, a.closing_day, a.due_day as card_due_day
      FROM recurring_items ri
      JOIN users u ON ri.user_id = u.id
      LEFT JOIN accounts a ON ri.account_id = a.id
      WHERE (u.family_id = ? OR ri.user_id = ?) AND ri.is_active = 1 AND ${notDeletedSql('ri')}
        AND ri.type IN ('income', 'expense')
        AND (ri.account_id IS NULL OR (a.is_active = 1 AND a.type IN ('checking', 'wallet', 'savings', 'credit')))${hidePrivateSql('ri', viewer.userId)}
    `).all(...who);
    const hasTx = this.db.prepare(`SELECT 1 FROM transactions WHERE recurring_item_id = ? AND ${inMonthSql()}`);

    const initialBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
    const overdraftAvailable = accounts.reduce((sum, a) => sum + (a.overdraft_limit || 0), 0);

    const totalDays = Math.min(90, Math.max(7, parseInt(days, 10) || 30));
    const timeline = [];
    let currentBalance = initialBalance;
    let firstNegativeDate = null;
    let minBalance = initialBalance;

    const lastDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + totalDays - 1);
    const monthsAhead = (lastDate.getFullYear() - startDate.getFullYear()) * 12 + lastDate.getMonth() - startDate.getMonth();
    for (const item of recurring) {
      for (let k = 0; k <= monthsAhead; k++) {
        const at = shiftMonth(startDate.getFullYear(), startDate.getMonth() + 1, k);
        if (installmentAt(item, at.year, at.month) === null || hasTx.get(item.id, ...monthParams(at.month, at.year))) continue;
        plan({ type: item.type, amount: item.amount, account_type: item.account_type, closing_day: item.closing_day, due_day: item.card_due_day },
          clampedDateString(at.year, at.month, item.due_day || 1));
      }
    }

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      const dateStr = toLocalDateString(d);
      const { income: dailyIncome, expense: dailyExpense } = byDate[dateStr] || { income: 0, expense: 0 };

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
      overdueExpense: round2(overdueExpense),
      finalProjectedBalance: round2(currentBalance),
      minProjectedBalance: round2(minBalance),
      hasNegativeRisk: firstNegativeDate !== null,
      firstNegativeDate,
      daysAnalyzed: totalDays
    };
  }

  simulateStressScenarios(userId, { incomeShockPct = 0, fixedExpenseShockPct = 0, variableExpenseShockPct = 0 } = {}) {
    let dre = this.getPersonalDRE(userId);
    const patrimony = this.getPatrimonyAllocation(userId);

    const hasDreMovement = (d) => d && ((d.grossIncome || 0) > 0 || (d.totalEssential || 0) > 0 || (d.totalLifestyle || 0) > 0);
    let usedFallbackDefaults = false;

    if (!hasDreMovement(dre)) {
      const now = new Date();
      const prevDres = [];
      for (let k = 1; k <= 3; k++) {
        const prev = shiftMonth(now.getFullYear(), now.getMonth() + 1, -k);
        const prevDre = this.getPersonalDRE(userId, prev.month, prev.year);
        if (hasDreMovement(prevDre)) prevDres.push(prevDre);
      }
      if (prevDres.length > 0) {
        const avg = (field) => round2(prevDres.reduce((s, d) => s + (d[field] || 0), 0) / prevDres.length);
        dre = {
          grossIncome: avg('grossIncome'),
          totalEssential: avg('totalEssential'),
          totalLifestyle: avg('totalLifestyle')
        };
      } else {
        usedFallbackDefaults = true;
      }
    }

    // Sem dados no mês nem nos 3 meses anteriores, simula com valores de exemplo.
    const baseIncome = usedFallbackDefaults ? 5000 : (dre.grossIncome || 0);
    const baseEssential = usedFallbackDefaults ? 2500 : (dre.totalEssential || 0);
    const baseLifestyle = usedFallbackDefaults ? 1500 : (dre.totalLifestyle || 0);
    const liquidReserve = (patrimony?.distribution || [])
      .filter(d => ['checking', 'cash', 'cdb_di'].includes(d.key))
      .reduce((sum, d) => sum + d.amount, 0) || patrimony.totalAssets || 10000;

    const simulatedIncome = Math.max(0, baseIncome * (1 - (incomeShockPct / 100)));
    const simulatedEssential = baseEssential * (1 + (fixedExpenseShockPct / 100));
    const simulatedLifestyle = Math.max(0, baseLifestyle * (1 - (variableExpenseShockPct / 100)));

    const simulatedTotalExpenses = simulatedEssential + simulatedLifestyle;
    const simulatedNetMonthly = simulatedIncome - simulatedTotalExpenses;

    let emergencyRunwayMonths = 999;
    let stressStatus = 'safe';
    let stressDiagnosis = '🟢 Mesmo com esse imprevisto, ainda sobra dinheiro no mês.';

    if (simulatedNetMonthly < 0) {
      emergencyRunwayMonths = round1(liquidReserve / Math.abs(simulatedNetMonthly));
      const monthsText = String(emergencyRunwayMonths).replace('.', ',');
      if (emergencyRunwayMonths < 3) {
        stressStatus = 'critical';
        stressDiagnosis = `🔴 Seu dinheiro dura só ${monthsText} meses. Corte os gastos extras já.`;
      } else if (emergencyRunwayMonths < 6) {
        stressStatus = 'warning';
        stressDiagnosis = `🟡 Dá para aguentar ${monthsText} meses. Use esse tempo para se ajeitar.`;
      } else {
        stressStatus = 'moderate';
        stressDiagnosis = `🟢 Dá para aguentar ${monthsText} meses com o dinheiro que você tem.`;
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
      stressDiagnosis,
      usedFallbackDefaults
    };
  }
};
