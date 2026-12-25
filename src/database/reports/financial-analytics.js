/**
 * src/database/reports/financial-analytics.js
 * Inteligência Analítica: Fluxo de Caixa, Evolução & Alocação Patrimonial,
 * Regra 50-30-20, Fair Share Familiar e DRE Pessoal Estruturado.
 */
const { toLocalDateString, monthParams } = require('../helpers/dates');
const { round1, round2 } = require('../helpers/money');
const { notDeletedSql, netAmountSql, inMonthSql, getViewerScope, scopeSql } = require('../helpers/queries');

// Resultado realizado conta no mês do pagamento; sem ele, no do vencimento.
const PAID_ON = 'COALESCE(t.payment_date, t.date)';

/** monthParams com o mês/ano atual quando não informados. */
function monthParamsOrCurrent(month, year) {
  const now = new Date();
  return monthParams(month || now.getMonth() + 1, year || now.getFullYear());
}

module.exports = (Base) => class extends Base {
  getCashflow(userId, month, year) {
    if (month && year) {
      this.generateMonthlyRecurrences(month, year);
    }
    const scope = scopeSql(getViewerScope(this, userId), ['u_tx.family_id', 'u_acc.family_id'], ['t.user_id', 'a.user_id']);

    return this.db.prepare(`
      SELECT t.*, c.name as category_name, c.color as category_color, c.icon as category_icon,
             a.name as account_name,
             COALESCE(a.user_id, t.user_id) as user_id,
             COALESCE(u_acc.name, u_tx.name) as user_name,
             COALESCE(u_acc.avatar_color, u_tx.avatar_color) as user_avatar_color
      FROM transactions t
      LEFT JOIN accounts a ON t.account_id = a.id
      LEFT JOIN users u_acc ON a.user_id = u_acc.id
      LEFT JOIN users u_tx ON t.user_id = u_tx.id
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE ${notDeletedSql('t')}${scope.sql} AND ${inMonthSql('t.date')}
      ORDER BY t.date DESC
    `).all(...scope.params, ...monthParams(month, year));
  }

  getPatrimony(userId) {
    const result = [];
    const now = new Date();
    const accounts = this.getAccounts(userId).filter(a => a.type !== 'credit');
    const currentNetWorth = accounts.reduce((sum, a) => sum + a.balance, 0);
    // A evolução desfaz só os lançamentos das mesmas contas somadas acima.
    const accountIds = JSON.stringify(accounts.map(a => a.id));

    const net = netAmountSql('t');
    const netChangeSince = this.db.prepare(`
      SELECT COALESCE(SUM(CASE WHEN t.type = 'income' THEN ${net} WHEN t.type = 'expense' THEN -${net} ELSE 0 END), 0) as v
      FROM transactions t
      WHERE ${notDeletedSql('t')} AND t.is_paid = 1 AND t.date > ?
        AND t.account_id IN (SELECT value FROM json_each(?))
    `);

    // Parte do saldo atual e desfaz o que aconteceu depois do fim de cada mês.
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const endOfMonth = toLocalDateString(new Date(d.getFullYear(), d.getMonth() + 1, 0));
      result.push({
        month: d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
        net: currentNetWorth - netChangeSince.get(endOfMonth, accountIds).v
      });
    }
    return result;
  }

  getBudget503020Analysis(userId, month, year) {
    const viewer = getViewerScope(this, userId);
    if (!viewer.user) return null;
    const period = monthParams(month, year);
    const txScope = scopeSql(viewer, ['u.family_id'], ['t.user_id']);
    const goalScope = scopeSql(viewer, ['u.family_id'], ['g.user_id']);

    const totalIncome = Math.max(0, this.db.prepare(`
      SELECT SUM(${netAmountSql('t')}) as total
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE ${notDeletedSql('t')}${txScope.sql} AND t.type='income' AND t.is_paid=1 AND ${inMonthSql(PAID_ON)}
    `).get(...txScope.params, ...period).total || 0);

    const expenseRows = this.db.prepare(`
      SELECT COALESCE(c.budget_group, 'essential') as budget_group, SUM(${netAmountSql('t')}) as total
      FROM transactions t
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE ${notDeletedSql('t')}${txScope.sql} AND t.type='expense' AND t.is_paid=1 AND ${inMonthSql(PAID_ON)}
      GROUP BY COALESCE(c.budget_group, 'essential')
    `).all(...txScope.params, ...period);

    const goalDepositsTotal = this.db.prepare(`
      SELECT SUM(gd.amount) as total
      FROM goal_deposits gd
      LEFT JOIN goals g ON gd.goal_id = g.id
      LEFT JOIN users u ON g.user_id = u.id
      WHERE ${inMonthSql('gd.date')}${goalScope.sql}
    `).get(...period, ...goalScope.params).total || 0;

    let essentialSpent = 0;
    let lifestyleSpent = 0;
    let financialSpent = goalDepositsTotal;

    for (const row of expenseRows) {
      if (row.budget_group === 'essential') essentialSpent += row.total;
      else if (row.budget_group === 'lifestyle') lifestyleSpent += row.total;
      else if (row.budget_group === 'financial') financialSpent += row.total;
    }

    const totalExpense = essentialSpent + lifestyleSpent + financialSpent;
    const baseIncome = totalIncome > 0 ? totalIncome : totalExpense;

    const essentialPct = baseIncome > 0 ? (essentialSpent / baseIncome) * 100 : 0;
    const lifestylePct = baseIncome > 0 ? (lifestyleSpent / baseIncome) * 100 : 0;
    const financialPct = baseIncome > 0 ? (financialSpent / baseIncome) * 100 : 0;

    const groups = [
      {
        id: 'essential',
        name: 'Necessidades / Essenciais',
        targetPct: 50,
        targetAmount: round2(baseIncome * 0.50),
        spent: round2(essentialSpent),
        currentPct: round1(essentialPct),
        status: essentialPct <= 50 ? 'safe' : essentialPct <= 60 ? 'warning' : 'danger',
        desc: 'Moradia, Alimentação básica, Saúde, Transporte e Educação'
      },
      {
        id: 'lifestyle',
        name: 'Desejos / Estilo de Vida',
        targetPct: 30,
        targetAmount: round2(baseIncome * 0.30),
        spent: round2(lifestyleSpent),
        currentPct: round1(lifestylePct),
        status: lifestylePct <= 30 ? 'safe' : lifestylePct <= 40 ? 'warning' : 'danger',
        desc: 'Lazer, Restaurantes, Assinaturas, Vestuário e Compras'
      },
      {
        id: 'financial',
        name: 'Poupança, Metas & Futuro',
        targetPct: 20,
        targetAmount: round2(baseIncome * 0.20),
        spent: round2(financialSpent),
        currentPct: round1(financialPct),
        status: financialPct >= 20 ? 'safe' : financialPct >= 10 ? 'warning' : 'danger',
        desc: 'Aportes em Metas, Reserva de Emergência e Investimentos'
      }
    ];

    let overallStatus = 'safe';
    let diagnosis = 'Excelente equilíbrio orçamentário! Sua família está seguindo o padrão 50-30-20.';

    if (essentialPct > 55) {
      overallStatus = 'warning';
      diagnosis = `Os gastos essenciais (${essentialPct.toFixed(0)}%) estão acima dos 50% recomendados. Considere renegociar contratos fixos (energia, internet, aluguel).`;
    }
    if (lifestylePct > 35) {
      overallStatus = 'danger';
      diagnosis = `Os gastos com estilo de vida (${lifestylePct.toFixed(0)}%) ultrapassaram o teto de 30%. Vale a pena revisar lazer e assinaturas supérfluas.`;
    }
    if (financialPct < 10) {
      if (overallStatus !== 'danger') overallStatus = 'warning';
      diagnosis += ' A poupança para metas está abaixo de 10% da renda. Tente poupar um pouco mais no início do mês.';
    }

    return {
      month,
      year,
      totalIncome: round2(totalIncome),
      totalExpense: round2(totalExpense),
      groups,
      overallStatus,
      diagnosis
    };
  }

  getPatrimonyAllocation(userId) {
    const viewer = getViewerScope(this, userId);
    if (!viewer.user) return null;
    const scope = scopeSql(viewer, ['u.family_id'], ['a.user_id']);
    const accounts = this.db.prepare(`
      SELECT a.* FROM accounts a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.is_active=1${scope.sql}
    `).all(...scope.params);

    const classNames = {
      checking: { name: 'Conta Corrente / Caixa', icon: '🏦', color: '#3b82f6' },
      cash: { name: 'Dinheiro Físico', icon: '💵', color: '#10b981' },
      cdb_di: { name: 'Renda Fixa / CDI / Poupança', icon: '🛡️', color: '#8b5cf6' },
      stocks_fii: { name: 'Renda Variável / Ações / FIIs', icon: '📈', color: '#f59e0b' },
      crypto: { name: 'Criptoativos', icon: '🪙', color: '#06b6d4' },
      real_estate: { name: 'Bens / Imóveis / Patrimônio Físico', icon: '🏠', color: '#ec4899' }
    };

    const allocationMap = {};
    let totalAssets = 0;
    let totalLiabilities = 0;

    for (const acc of accounts) {
      if (acc.type === 'credit') {
        const invoiceSum = this.db.prepare(`SELECT SUM(amount) as total FROM invoices WHERE card_account_id=? AND is_paid=0`).get(acc.id);
        totalLiabilities += (invoiceSum.total || 0);
      } else {
        const bal = Number(acc.balance || 0);
        if (bal >= 0) {
          totalAssets += bal;
          const aClass = acc.asset_class || 'checking';
          allocationMap[aClass] = (allocationMap[aClass] || 0) + bal;
        } else {
          totalLiabilities += Math.abs(bal);
        }
      }
    }

    const distribution = Object.keys(classNames).map(key => {
      const amount = allocationMap[key] || 0;
      const pct = totalAssets > 0 ? (amount / totalAssets) * 100 : 0;
      return {
        key,
        ...classNames[key],
        amount: round2(amount),
        percentage: round1(pct)
      };
    }).filter(d => d.amount > 0);

    let diversificationDiagnosis = 'Patrimônio distribuído com boa segurança.';
    const cdbPct = distribution.find(d => d.key === 'cdb_di')?.percentage || 0;
    const checkingPct = distribution.find(d => d.key === 'checking')?.percentage || 0;

    if (checkingPct > 50) {
      diversificationDiagnosis = 'Mais de 50% do patrimônio está parado em conta corrente. Considere aplicar em Renda Fixa ou CDI com liquidez diária.';
    } else if (cdbPct > 70) {
      diversificationDiagnosis = 'Excelente perfil conservador! Mais de 70% do patrimônio alocado em segurança e liquidez.';
    }

    return {
      totalAssets: round2(totalAssets),
      totalLiabilities: round2(totalLiabilities),
      netWorth: round2(totalAssets - totalLiabilities),
      distribution,
      diversificationDiagnosis
    };
  }

  getFamilyFairShareReport(userId, month, year, mode = 'proportional') {
    const user = this.db.prepare('SELECT family_id FROM users WHERE id = ?').get(userId);
    if (!user) return { members: [], settlements: [], totalIncome: 0, totalExpenses: 0, mode };

    const members = this.db
      .prepare(`SELECT id, name, username, avatar_color FROM users WHERE ${user.family_id ? 'family_id' : 'id'} = ?`)
      .all(user.family_id || userId);

    const period = monthParamsOrCurrent(month, year);
    const totalOf = this.db.prepare(`
      SELECT COALESCE(SUM(${netAmountSql('t')}), 0) as total
      FROM transactions t
      WHERE ${notDeletedSql('t')} AND t.user_id = ? AND t.type = ? AND ${inMonthSql(PAID_ON)}
    `);

    let totalFamilyIncome = 0;
    let totalFamilyExpenses = 0;

    const memberStats = members.map(mUser => {
      const income = totalOf.get(mUser.id, 'income', ...period).total;
      const expense = totalOf.get(mUser.id, 'expense', ...period).total;
      totalFamilyIncome += income;
      totalFamilyExpenses += expense;

      return {
        userId: mUser.id,
        name: mUser.name || mUser.username,
        username: mUser.username,
        avatarColor: mUser.avatar_color || '#3b82f6',
        income: round2(income),
        paidExpenses: round2(expense),
        incomeSharePct: 0,
        targetFairShare: 0,
        balance: 0
      };
    });

    const activeMembersCount = memberStats.length || 1;
    memberStats.forEach(stat => {
      if (mode === 'proportional') {
        stat.incomeSharePct = totalFamilyIncome > 0 ? (stat.income / totalFamilyIncome) * 100 : (100 / activeMembersCount);
        stat.targetFairShare = round2(totalFamilyExpenses * (stat.incomeSharePct / 100));
      } else {
        stat.incomeSharePct = round1(100 / activeMembersCount);
        stat.targetFairShare = round2(totalFamilyExpenses / activeMembersCount);
      }
      stat.balance = round2(stat.paidExpenses - stat.targetFairShare);
    });

    const debtors = memberStats.filter(s => s.balance < -0.01).map(s => ({ ...s, remaining: Math.abs(s.balance) }));
    const creditors = memberStats.filter(s => s.balance > 0.01).map(s => ({ ...s, remaining: s.balance }));
    const settlements = [];

    debtors.forEach(debtor => {
      creditors.forEach(creditor => {
        const payAmount = Math.min(debtor.remaining, creditor.remaining);
        if (payAmount > 0.01) {
          settlements.push({
            fromUserId: debtor.userId,
            fromName: debtor.name,
            toUserId: creditor.userId,
            toName: creditor.name,
            amount: round2(payAmount),
            description: `${debtor.name} ➔ Pagar R$ ${payAmount.toFixed(2).replace('.', ',')} para ${creditor.name}`
          });
          debtor.remaining -= payAmount;
          creditor.remaining -= payAmount;
        }
      });
    });

    return {
      month: period[0],
      year: period[1],
      mode,
      totalIncome: round2(totalFamilyIncome),
      totalExpenses: round2(totalFamilyExpenses),
      members: memberStats,
      settlements
    };
  }

  getPersonalDRE(userId, month, year) {
    const scope = scopeSql(
      getViewerScope(this, userId, { ownIfNoFamily: true }),
      ['u.family_id', 'u_acc.family_id'],
      ['t.user_id', 'a.user_id']
    );
    const period = monthParamsOrCurrent(month, year);

    // Só o que foi efetivamente pago/recebido no mês (resultado realizado).
    const txs = this.db.prepare(`
      SELECT t.type, t.amount, t.penalty_amount, t.discount_amount, c.budget_group
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts a ON t.account_id = a.id
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN users u_acc ON a.user_id = u_acc.id
      WHERE ${notDeletedSql('t')} AND t.is_paid = 1 AND ${inMonthSql(PAID_ON)}${scope.sql}
    `).all(...period, ...scope.params);

    const sumOf = (rows, field) => rows.reduce((acc, t) => acc + (t[field] || 0), 0);
    const expenses = txs.filter(t => t.type === 'expense');

    const grossIncome = txs
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + (t.amount || 0) + (t.penalty_amount || 0) - (t.discount_amount || 0), 0);

    // Grupos gravados nas categorias: 'essential' | 'lifestyle' | 'financial' (aceita também os nomes antigos).
    // 'financial' (poupança, investimentos, metas) é dinheiro guardado, não consumo: fica fora dos gastos.
    const isEssential = (t) => !t.budget_group || ['essential', 'needs'].includes(t.budget_group);
    const isSaved = (t) => ['financial', 'savings', 'future'].includes(t.budget_group);

    // Juros/descontos entram só no resultado financeiro, não nos totais por grupo.
    const totalEssential = sumOf(expenses.filter(isEssential), 'amount');
    const contributionMargin1 = grossIncome - totalEssential;

    const totalLifestyle = sumOf(expenses.filter(t => !isEssential(t) && !isSaved(t)), 'amount');
    const operatingResult = contributionMargin1 - totalLifestyle;

    const totalPenalties = sumOf(expenses, 'penalty_amount');
    const totalDiscounts = sumOf(expenses, 'discount_amount');
    const financialResult = totalDiscounts - totalPenalties;

    const netResult = operatingResult + financialResult;
    const savingsRatePct = grossIncome > 0 ? Math.max(0, (netResult / grossIncome) * 100) : 0;

    return {
      period: period.join('/'),
      grossIncome: round2(grossIncome),
      totalEssential: round2(totalEssential),
      contributionMargin1: round2(contributionMargin1),
      totalLifestyle: round2(totalLifestyle),
      operatingResult: round2(operatingResult),
      financialResult: {
        penalties: round2(totalPenalties),
        discounts: round2(totalDiscounts),
        net: round2(financialResult)
      },
      netResult: round2(netResult),
      savingsRatePct: round1(savingsRatePct),
      isSurplus: netResult >= 0,
      essentialPct: grossIncome > 0 ? Math.round((totalEssential / grossIncome) * 100) : 0,
      lifestylePct: grossIncome > 0 ? Math.round((totalLifestyle / grossIncome) * 100) : 0
    };
  }
};
