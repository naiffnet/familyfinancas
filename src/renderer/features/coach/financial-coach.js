/**
 * src/renderer/features/coach/financial-coach.js
 * Motor Didático de Saúde e Orientação Financeira para Público Leigo.
 * Traduz números contábeis em respostas práticas:
 * 1) Vai sobrar ou faltar no fim do mês?
 * 2) Quanto posso gastar hoje sem me enrolar? (Livre por Dia)
 * 3) Como está o peso do cartão e das contas fixas na renda?
 *
 * Não usa os globais do core (fmt etc.): os testes o carregam por require no Node.
 */

const FinancialCoach = (() => {
  function round2(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 0;
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function formatBRL(v) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v ?? 0);
  }

  /** Dias que ainda restam no mês analisado, contando hoje (0 se o mês já passou). */
  function getDaysContext(month, year, now) {
    const curM = now.getMonth() + 1;
    const curY = now.getFullYear();
    const daysInMonth = new Date(year, month, 0).getDate();

    if (year === curY && month === curM) {
      return { isCurrentMonth: true, daysRemaining: Math.max(1, daysInMonth - now.getDate() + 1) };
    }
    const isPast = year < curY || (year === curY && month < curM);
    return { isCurrentMonth: false, daysRemaining: isPast ? 0 : daysInMonth };
  }

  /**
   * Analisa os dados do mês e devolve diagnóstico em português simples.
   */
  function analyze({ summary = {}, txs = null, month, year, now = new Date() }) {
    const m = month || (now.getMonth() + 1);
    const y = year || now.getFullYear();
    const daysCtx = getDaysContext(m, y, now);

    const accounts = Array.isArray(summary.accounts) ? summary.accounts : [];
    const hasAccounts = accounts.length > 0;

    let paidIncome = 0;
    let pendingIncome = 0;
    let paidExpense = 0;
    let pendingExpense = 0;

    if (Array.isArray(txs) && txs.length > 0) {
      for (const t of txs) {
        const isPaid = t.is_paid === 1 || t.is_paid === true;
        const net = (Number(t.amount) || 0) + (isPaid ? (Number(t.penalty_amount) || 0) - (Number(t.discount_amount) || 0) : 0);
        if (t.type === 'income') {
          if (isPaid) paidIncome += net;
          else pendingIncome += (Number(t.amount) || 0);
        } else if (t.type === 'expense') {
          if (isPaid) paidExpense += net;
          else pendingExpense += (Number(t.amount) || 0);
        }
      }
    } else {
      paidIncome = Number(summary.income) || 0;
      paidExpense = Number(summary.expense) || 0;
      pendingExpense = Number(summary.pending) || 0;
    }

    paidIncome = round2(paidIncome);
    pendingIncome = round2(pendingIncome);
    paidExpense = round2(paidExpense);
    pendingExpense = round2(pendingExpense);

    const expectedIncome = round2(paidIncome + pendingIncome);
    const totalCommittedExpense = round2(paidExpense + pendingExpense);
    const currentCashBalance = round2(paidIncome - paidExpense);
    const projectedEndBalance = round2(expectedIncome - totalCommittedExpense);

    const safePerDay = (projectedEndBalance > 0 && daysCtx.daysRemaining > 0)
      ? round2(projectedEndBalance / daysCtx.daysRemaining)
      : 0;

    const commitmentPct = expectedIncome > 0
      ? Math.min(999, Math.round((totalCommittedExpense / expectedIncome) * 100))
      : (totalCommittedExpense > 0 ? 100 : 0);

    // Peso das faturas de cartão na renda do mês
    const creditCards = accounts.filter(a => a.type === 'credit');
    let totalCardInvoices = 0;
    for (const c of creditCards) {
      const inv = summary.cardMonthlyInvoices?.[c.id] !== undefined
        ? Number(summary.cardMonthlyInvoices[c.id])
        : (Number(summary.cardSpending?.[c.id]) || Number(c.current_invoice) || 0);
      totalCardInvoices += Math.max(0, inv);
    }
    totalCardInvoices = round2(totalCardInvoices);

    const cardIncomeSharePct = expectedIncome > 0
      ? Math.min(999, Math.round((totalCardInvoices / expectedIncome) * 100))
      : 0;

    const overdueList = (Array.isArray(summary.overduePreviousItems) ? summary.overduePreviousItems : [])
      .filter(i => i.type !== 'income');
    const overdueCount = overdueList.length;
    const overdueTotal = round2(overdueList.reduce((acc, i) => acc + (Number(i.amount) || 0), 0));

    const hasAnyActivity = hasAccounts || expectedIncome > 0 || totalCommittedExpense > 0;

    // ── Construção do Farol & Frase-Mentora em linguagem simples ──
    let health;
    if (!hasAnyActivity) {
      health = {
        level: 'onboarding',
        badge: '👋 Bem-vindo',
        icon: '🌱',
        color: '#3b82f6',
        headline: 'Vamos organizar a vida financeira da família sem complicação!',
        advice: 'Comece cadastrando seu banco ou cartão principal e sua renda mensal. Em menos de 2 minutos você saberá exatamente quanto pode gastar por dia.',
      };
    } else if (projectedEndBalance < 0) {
      const deficit = Math.abs(projectedEndBalance);
      const illusionWarn = currentCashBalance > 0
        ? `Hoje parece sobrar ${formatBRL(currentCashBalance)}, mas somando as contas que ainda faltam pagar (${formatBRL(pendingExpense)}), `
        : '';
      health = {
        level: 'danger',
        badge: '🔴 Atenção no Mês',
        icon: '🚨',
        color: '#ef4444',
        headline: `Vai faltar ${formatBRL(deficit)} para fechar todas as contas deste mês.`,
        advice: `${illusionWarn}os gastos superam as entradas previstas. Priorize moradia, luz, água e alimentação, e evite novas compras parceladas agora.`,
      };
    } else if (overdueCount > 0) {
      health = {
        level: 'warning',
        badge: '🟡 Conta em Atraso',
        icon: '⚠️',
        color: '#f59e0b',
        headline: `Você tem ${overdueCount} conta${overdueCount > 1 ? 's' : ''} de meses anteriores em aberto (${formatBRL(overdueTotal)}).`,
        advice: `No mês atual a previsão é sobrar ${formatBRL(projectedEndBalance)}, mas quitar os atrasados evita multas e juros altos.`,
      };
    } else if (commitmentPct > 85 || cardIncomeSharePct > 40) {
      const reason = cardIncomeSharePct > 40
        ? `Suas faturas de cartão já consomem ${cardIncomeSharePct}% da renda do mês (o ideal é até 30%).`
        : `${commitmentPct}% do que entra no mês já está comprometido com contas e gastos.`;
      health = {
        level: 'warning',
        badge: '🟡 Ritmo Apertado',
        icon: '⚡',
        color: '#f59e0b',
        headline: daysCtx.daysRemaining > 0
          ? `Sobra prevista curta: ${formatBRL(projectedEndBalance)} (${formatBRL(safePerDay)}/dia livre).`
          : `Mês fechando no limite com sobra de ${formatBRL(projectedEndBalance)}.`,
        advice: `${reason} Segure gastos por impulso nesta semana para fechar no azul com folga.`,
      };
    } else if (expectedIncome === 0 && totalCommittedExpense === 0) {
      health = {
        level: 'onboarding',
        badge: '📅 Mês sem Lançamentos',
        icon: '📝',
        color: '#3b82f6',
        headline: 'Ainda não há entradas ou gastos registrados neste mês.',
        advice: 'Use os botões "+ Registrar Gasto" ou "+ Registrar Entrada" para começar a acompanhar seu mês.',
      };
    } else {
      health = {
        level: 'safe',
        badge: '🟢 Saúde no Azul',
        icon: '✨',
        color: '#10b981',
        headline: daysCtx.daysRemaining > 0
          ? `Ótimo ritmo! Pagando todas as contas, ainda sobram ${formatBRL(projectedEndBalance)} (${formatBRL(safePerDay)}/dia livre).`
          : `Parabéns! Mês fechado no azul com sobra de ${formatBRL(projectedEndBalance)}.`,
        advice: commitmentPct <= 70
          ? `Apenas ${commitmentPct}% da renda está comprometida. Que tal separar uma parte dessa sobra em um Cofrinho para realizar um sonho da família?`
          : `Suas contas estão em dia (${commitmentPct}% da renda comprometida). Mantenha esse ritmo tranquilo até o fim do mês!`,
      };
    }

    // ── Cálculo da Nota de Saúde Financeira (0 a 100) ──
    let score;
    if (!hasAnyActivity) {
      score = 50;
    } else {
      score = 100;
      // Penalidade por fechamento negativo ou comprometimento alto
      if (projectedEndBalance < 0) {
        const deficitRatio = expectedIncome > 0 ? Math.abs(projectedEndBalance) / expectedIncome : 1;
        score -= Math.min(55, Math.round(25 + deficitRatio * 100));
      } else if (commitmentPct > 70) {
        score -= Math.min(30, Math.round((commitmentPct - 70) * 1.0));
      }
      // Penalidade por peso excessivo de cartão na renda (> 30%)
      if (cardIncomeSharePct > 30) {
        score -= Math.min(20, Math.round((cardIncomeSharePct - 30) * 0.6));
      }
      // Penalidade por contas atrasadas de meses anteriores
      if (overdueCount > 0) {
        score -= Math.min(20, overdueCount * 7);
      }
      score = Math.max(12, Math.min(99, score));
    }

    return {
      score,
      paidIncome,
      pendingIncome,
      expectedIncome,
      paidExpense,
      pendingExpense,
      totalCommittedExpense,
      currentCashBalance,
      projectedEndBalance,
      safePerDay,
      commitmentPct,
      totalCardInvoices,
      cardIncomeSharePct,
      overdueCount,
      overdueTotal,
      daysRemaining: daysCtx.daysRemaining,
      isCurrentMonth: daysCtx.isCurrentMonth,
      hasAccounts,
      hasAnyActivity,
      health,
    };
  }

  return { analyze };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = FinancialCoach;
}
