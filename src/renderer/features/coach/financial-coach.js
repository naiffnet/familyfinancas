/**
 * src/renderer/features/coach/financial-coach.js
 * Transforma os números do mês em respostas para quem só sabe a matemática básica:
 * analyze(): vai sobrar ou faltar, quanto dá para gastar por dia e como está o mês.
 * suggest(): um próximo passo, com o motivo. Só sugere: nada é pago nem alterado sozinho.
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
        headline: 'Vamos organizar o dinheiro da família sem complicação!',
        advice: 'Cadastre seu banco ou cartão e quanto você recebe. O app mostra quanto dá para gastar por dia.',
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
        advice: `${illusionWarn || 'Neste mês '}vai sair mais dinheiro do que entrar. Pague primeiro casa, luz, água e comida, e evite novas compras parceladas agora.`,
      };
    } else if (overdueCount > 0) {
      health = {
        level: 'warning',
        badge: '🟡 Conta em Atraso',
        icon: '⚠️',
        color: '#f59e0b',
        headline: `Você tem ${overdueCount} conta${overdueCount > 1 ? 's' : ''} de meses anteriores para pagar (${formatBRL(overdueTotal)}).`,
        advice: `Neste mês devem sobrar ${formatBRL(projectedEndBalance)}. Pagar primeiro o que está atrasado evita mais juros.`,
      };
    } else if (commitmentPct > 85 || cardIncomeSharePct > 40) {
      const reason = cardIncomeSharePct > 40
        ? `De cada R$ 100 que entram, R$ ${cardIncomeSharePct} vão para as faturas do cartão.`
        : `De cada R$ 100 que entram, R$ ${commitmentPct} já têm destino.`;
      health = {
        level: 'warning',
        badge: '🟡 Ritmo Apertado',
        icon: '⚡',
        color: '#f59e0b',
        headline: daysCtx.daysRemaining > 0
          ? `Deve sobrar pouco: ${formatBRL(projectedEndBalance)}, ou ${formatBRL(safePerDay)} por dia.`
          : `O mês fechou com pouca sobra: ${formatBRL(projectedEndBalance)}.`,
        advice: `${reason} Espere um pouco antes de fazer compras que podem ficar para depois.`,
      };
    } else if (expectedIncome === 0 && totalCommittedExpense === 0) {
      health = {
        level: 'onboarding',
        badge: '📅 Nada lançado no mês',
        icon: '📝',
        color: '#3b82f6',
        headline: 'Ainda não há entradas ou gastos registrados neste mês.',
        advice: 'Use os botões "Gastei" e "Recebi" para começar.',
      };
    } else {
      health = {
        level: 'safe',
        badge: '🟢 Tranquilo',
        icon: '✨',
        color: '#10b981',
        headline: daysCtx.daysRemaining > 0
          ? `Pagando todas as contas, ainda sobram ${formatBRL(projectedEndBalance)}, ou ${formatBRL(safePerDay)} por dia.`
          : `Parabéns! O mês fechou com sobra de ${formatBRL(projectedEndBalance)}.`,
        advice: commitmentPct <= 70
          ? `De cada R$ 100 que entram, só R$ ${commitmentPct} já têm destino. Que tal guardar uma parte em um cofrinho?`
          : `Suas contas cabem no que entra: de cada R$ 100, R$ ${commitmentPct} já têm destino.`,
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

  /**
   * Próximo passo do mês atual, o mais urgente primeiro, ou null. `coach` vem de analyze().
   * Devolve { icon, text, button } e um destino: page ou category (gastos do tipo).
   * Atrasos de outros meses já têm aviso próprio no Início; aqui só impedem sugerir guardar ou combinar.
   */
  function suggest({ coach, budgets = [], topCategory = null, late = { count: 0, total: 0 }, isChild = false, canOpen = () => true }) {
    if (!coach.isCurrentMonth || !coach.hasAnyActivity) return null;
    const go = (page, step) => (canOpen(page) ? { ...step, page } : { ...step, button: null });

    if (late.count > 0) {
      return go('recurring', {
        icon: '⏰', button: 'Ver contas',
        text: `${late.count === 1 ? 'Há 1 conta deste mês atrasada' : `Há ${late.count} contas deste mês atrasadas`}, somando ${formatBRL(late.total)}. `
          + (isChild ? 'Avise quem cuida das contas da casa.' : 'Pagar primeiro o que está atrasado evita mais juros.'),
      });
    }

    const limits = budgets.filter(b => Number(b.amount) > 0)
      .map(b => ({ name: b.category_name, left: round2(Number(b.amount) - (Number(b.spent) || 0)), used: (Number(b.spent) || 0) / Number(b.amount) }));
    const over = limits.filter(l => l.left < 0).sort((a, b) => a.left - b.left)[0];
    if (over) {
      return {
        icon: '🚩', category: over.name, button: 'Ver esses gastos',
        text: `Você passou ${formatBRL(-over.left)} do limite de ${over.name}. `
          + (isChild ? 'Veja o que pesou e converse em casa sobre o que mudar.' : 'Veja o que pesou e o que pode esperar até o mês que vem.'),
      };
    }

    if (coach.projectedEndBalance < 0 && !isChild) {
      const shortage = `Faltam ${formatBRL(-coach.projectedEndBalance)} para fechar o mês.`;
      return topCategory
        ? { icon: '✂️', category: topCategory.name, button: 'Ver esses gastos', text: `${shortage} O maior gasto é ${topCategory.name}, com ${formatBRL(topCategory.amount)}. Comece vendo o que dá para diminuir ou adiar.` }
        : go('recurring', { icon: '✂️', button: 'Ver contas', text: `${shortage} Veja o que dá para diminuir ou adiar.` });
    }

    const near = limits.filter(l => l.used >= 0.8).sort((a, b) => b.used - a.used)[0];
    if (near) {
      const days = coach.daysRemaining === 1 ? 'Hoje é o último dia do mês.' : `O mês ainda tem ${coach.daysRemaining} dias.`;
      return { icon: '⚠️', category: near.name, button: 'Ver esses gastos', text: `Restam só ${formatBRL(near.left)} do limite de ${near.name}. ${days}` };
    }

    if (isChild) {
      return coach.projectedEndBalance > 0
        ? go('goals', { icon: '🐷', button: 'Ver cofrinhos', text: 'Quer comprar algo? Guarde um pouco por mês em um cofrinho.' })
        : null;
    }
    if (coach.overdueCount > 0) return null;

    if (coach.expectedIncome > 0 && coach.commitmentPct > 85) {
      return go('recurring', { icon: '🐢', button: 'Ver contas', text: `De cada R$ 100 que entram, R$ ${coach.commitmentPct} já têm destino. Se puder, espere para fazer compras grandes.` });
    }

    if (!limits.length && topCategory && canOpen('budget')) {
      return { icon: '🎯', page: 'budget', button: 'Combinar um limite', text: `${topCategory.name} é o maior gasto do mês: ${formatBRL(topCategory.amount)}. Com um limite combinado, o app avisa antes de passar.` };
    }

    if (coach.projectedEndBalance > 0) {
      return go('goals', { icon: '🐷', button: 'Ver cofrinhos', text: `Pelas contas de hoje, devem sobrar ${formatBRL(coach.projectedEndBalance)}. Se quiser, guarde uma parte em um cofrinho.` });
    }
    return null;
  }

  return { analyze, suggest };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = FinancialCoach;
}
