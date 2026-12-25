/**
 * src/renderer/features/reports/reports-simple.js
 * Aba "Resumo" das Análises: perguntas do dia a dia respondidas em linguagem simples,
 * cada uma levando ao detalhe na aba correspondente. Público: famílias sem formação financeira.
 */

async function renderReportsSummary(content) {
  content.innerHTML = '<div class="rs-loading">Preparando o resumo…</div>';
  const period = reportPeriodArgs();
  const { userId, month, year } = period;
  // Cada resposta é independente: se uma falhar, as outras ainda aparecem.
  const safe = p => Promise.resolve(p).catch(() => null);

  const [txs, forecast, radar, audit, summary] = await Promise.all([
    safe(window.api.reports.getCashflow(period)),
    safe(window.api.reports.getPredictiveCashflow({ userId, days: 30 })),
    safe(window.api.recurring.getSubscriptionRadar(userId)),
    safe(window.api.reports.getInterestAudit(period)),
    safe(window.api.dashboard.getSummary(period)),
  ]);

  const list = Array.isArray(txs) ? txs : [];
  const net = t => (Number(t.amount) || 0) + (Number(t.penalty_amount) || 0) - (Number(t.discount_amount) || 0);
  const paid = t => t.is_paid === 1 || t.is_paid === true;
  const income = list.filter(t => t.type === 'income' && paid(t)).reduce((s, t) => s + net(t), 0);
  const spent = list.filter(t => t.type === 'expense' && paid(t)).reduce((s, t) => s + net(t), 0);
  const toPay = list.filter(t => t.type === 'expense' && !paid(t)).reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const result = income - spent;
  const monthLabel = fmt.monthYear(month, year);

  // Onde mais gastei
  const cats = {};
  let totalExp = 0;
  for (const t of list) {
    if (t.type !== 'expense') continue;
    const a = Number(t.amount) || 0;
    if (a <= 0) continue;
    totalExp += a;
    const k = t.category_name || 'Outros';
    cats[k] = cats[k] || { name: k, icon: t.category_icon || '💸', color: t.category_color || '#10b981', amount: 0 };
    cats[k].amount += a;
  }
  const topCats = Object.values(cats).sort((a, b) => b.amount - a.amount).slice(0, 3);
  const pct = a => (totalExp > 0 ? Math.round((a / totalExp) * 100) : 0);

  // Juros
  const { totalPenalty: penalty = 0, totalDiscount: discount = 0, penaltyCount: lateCount = 0 } = audit?.summary || {};

  // Contas em atraso (do mês e de meses anteriores). Compra no cartão vence junto com a fatura.
  const today = fmt.dateDb(new Date());
  const cards = new Map((summary?.accounts || []).filter(a => a.type === 'credit').map(a => [a.id, a]));
  const dueDateOf = t => {
    const card = cards.get(t.account_id);
    const ref = card ? getCardInvoiceRef(t.date, card.closing_day, card.due_day) : null;
    return ref ? ref.dueDate : String(t.date || '').split(' ')[0];
  };
  const hasOverdue = [...list, ...(summary?.overduePreviousItems || [])]
    .some(t => t.type === 'expense' && !paid(t) && Number(t.amount) > 0 && dueDateOf(t) < today);
  const noPenaltyText = !summary
    ? 'Nenhum juro ou multa registrado neste mês.'
    : hasOverdue
      ? 'Você tem contas atrasadas que podem gerar juros.'
      : 'Nenhuma conta em atraso.';

  // Assinaturas
  const subsMonthly = Number(radar?.totalMonthly || 0);
  const subsAnnual = Number(radar?.totalAnnual || 0);
  const subsCount = (radar?.subscriptions || []).length;

  // Sobra: mesma conta do destaque (entrou − saiu), para os números baterem na tela.
  const savingsPct = income > 0 ? Math.round((result / income) * 100) : 0;

  // Próximos 30 dias
  const negRisk = !!forecast?.hasNegativeRisk;
  // Moradia pesa em quase toda casa: a dica aponta o maior gasto que dá para diminuir
  const cuttable = Object.values(cats).filter(c => !/moradia|aluguel|casa|sa[uú]de|educa|escola|imposto|d[ií]vida/i.test(c.name))
    .sort((a, b) => b.amount - a.amount)[0];
  const minBal = Number(forecast?.minProjectedBalance || 0);
  const finalBal = Number(forecast?.finalProjectedBalance || 0);

  const tip = penalty > 0
    ? `Você pagou <b class="money-num">${fmt.currency(penalty)}</b> só de juros e multas. Pagar as contas no dia certo é dinheiro que fica com você.`
    : negRisk
      ? `Em ${H(fmt.date(forecast.firstNegativeDate))} pode faltar <b class="money-num">${fmt.currency(Math.abs(minBal))}</b>. Veja o que dá para adiar.`
      : topCats[0] && pct(topCats[0].amount) >= 40
        ? cuttable && cuttable.name !== topCats[0].name
          ? `<b>${escapeHtml(topCats[0].name)}</b> é seu maior gasto. Para economizar, comece por <b>${escapeHtml(cuttable.name)}</b>: <b class="money-num">${fmt.currency(cuttable.amount)}</b> no mês.`
          : `<b>${escapeHtml(topCats[0].name)}</b> é seu maior gasto: de cada R$ 100, R$ ${pct(topCats[0].amount)} foram para lá.`
        : subsAnnual > 0
          ? `As assinaturas custam <b class="money-num">${fmt.currency(subsAnnual)}</b> por ano. Vale conferir se todas ainda são usadas.`
          : 'Continue anotando os gastos do dia a dia: quanto mais completo, mais certeiro fica o resumo.';

  const tipCategory = (cuttable || topCats[0])?.name;
  const tipButton = penalty > 0 ? ['tab', 'interest', 'Ver os juros']
    : negRisk ? ['tab', 'forecast', 'Ver os próximos 30 dias']
    : topCats[0] && pct(topCats[0].amount) >= 40 ? ['category', tipCategory, 'Ver esses gastos']
    : subsAnnual > 0 ? ['tab', 'subscriptions', 'Ver assinaturas']
    : null;

  const card = ({ q, a, cls = '', detail, tab, action }) => `
    <article class="rs-q ${cls}">
      <div class="rs-q-title">${q}</div>
      <div class="rs-q-answer">${a}</div>
      <div class="rs-q-detail">${detail}</div>
      ${action || `<button type="button" class="rs-q-link" data-goto-tab="${tab}">Ver detalhes</button>`}
    </article>`;

  content.innerHTML = `
    <section class="rs-hero ${result >= 0 ? 'ok' : 'bad'}">
      <div class="rs-hero-label">Em ${escapeHtml(monthLabel)}${toPay > 0 ? ', até agora' : ''}</div>
      <div class="rs-hero-value money-num">${result >= 0 ? 'Sobrou' : 'Faltou'} ${fmt.currency(Math.abs(result))}</div>
      <div class="rs-hero-row">
        <span>Entrou <b class="money-num">${fmt.currency(income)}</b></span>
        <span>Saiu <b class="money-num">${fmt.currency(spent)}</b></span>
        ${toPay > 0 ? `<span>Ainda falta pagar <b class="money-num">${fmt.currency(toPay)}</b></span>` : ''}
      </div>
    </section>

    <div class="rs-grid">
      ${card({
        q: 'Onde mais gastei?',
        a: topCats[0] ? `${H(topCats[0].icon)} ${escapeHtml(topCats[0].name)}` : 'Nenhum gasto ainda',
        detail: topCats.length
          ? topCats.map(c => `<button type="button" class="rs-cat" data-spending-category="${H(c.name)}">${escapeHtml(c.name)}: <b class="money-num">${fmt.currency(c.amount)}</b> ›</button>`).join('')
          : 'Anote seus gastos para ver para onde o dinheiro vai.',
        tab: 'categories',
      })}
      ${card({
        q: 'Vai faltar dinheiro?',
        a: forecast ? (negRisk ? '⚠️ Pode faltar' : '✅ Não, pelo que está previsto') : 'Sem previsão',
        cls: negRisk ? 'bad' : 'ok',
        detail: forecast
          ? (negRisk
              ? `Em ${H(fmt.date(forecast.firstNegativeDate))} o saldo pode ficar em <b class="money-num">${fmt.currency(minBal)}</b>.`
              : `No dia mais apertado dos próximos 30 dias você deve ter <b class="money-num">${fmt.currency(minBal)}</b>. Daqui a 30 dias, <b class="money-num">${fmt.currency(finalBal)}</b>.`)
          : 'Cadastre suas contas para o app prever o saldo.',
        tab: 'forecast',
      })}
      ${card({
        q: 'Quanto sobrou?',
        a: income > 0 ? `${savingsPct > 0 ? `R$ ${savingsPct} de cada R$ 100` : 'Nada ainda'}` : '—',
        cls: savingsPct >= 10 ? 'ok' : savingsPct < 0 ? 'bad' : 'warn',
        detail: income > 0
          ? (result >= 0
              ? `Sobraram <b class="money-num">${fmt.currency(result)}</b>${toPay > 0 ? ` até agora, mas ainda faltam <b class="money-num">${fmt.currency(toPay)}</b> para pagar` : ''}. Guardar 10% ou mais por mês já é um ótimo começo.`
              : `Saiu mais do que entrou. Vale olhar os maiores gastos para equilibrar.`)
          : 'Anote o que você recebe para calcular.',
        tab: 'dre',
      })}
      ${card({
        q: 'Quanto pago de assinaturas?',
        a: `<span class="money-num">${fmt.currency(subsMonthly)}</span> por mês`,
        detail: subsCount
          ? `${subsCount} serviço${subsCount > 1 ? 's' : ''} · <b class="money-num">${fmt.currency(subsAnnual)}</b> por ano.`
          : 'Nenhuma assinatura cadastrada.',
        tab: 'subscriptions',
      })}
      ${card({
        q: 'Paguei juros por atraso?',
        a: penalty > 0 ? `Sim, <span class="money-num">${fmt.currency(penalty)}</span>` : hasOverdue ? 'Cuidado' : '🎉 Não',
        cls: penalty > 0 ? 'bad' : hasOverdue ? 'warn' : 'ok',
        detail: penalty > 0
          ? `${lateCount} conta${lateCount > 1 ? 's' : ''} paga${lateCount > 1 ? 's' : ''} com atraso neste mês.`
          : `${noPenaltyText}${discount > 0 ? ` E você ainda economizou <b class="money-num">${fmt.currency(discount)}</b> com descontos.` : ''}`,
        tab: 'interest',
        action: !(penalty > 0) && hasOverdue ? '<button type="button" class="rs-q-link" data-action="navigate" data-page="dashboard">Ver contas atrasadas</button>' : '',
      })}
    </div>

    <section class="rs-tip">
      <span class="rs-tip-icon" aria-hidden="true">💡</span>
      <div><b>Dica do mês</b><br>${tip}
        ${tipButton ? `<button type="button" class="rs-q-link" ${tipButton[0] === 'tab' ? `data-goto-tab="${tipButton[1]}"` : `data-spending-category="${H(tipButton[1])}"`}>${tipButton[2]}</button>` : ''}</div>
    </section>
  `;

  content.querySelectorAll('[data-spending-category]').forEach(b => {
    b.onclick = () => openCategorySpendingModal(b.dataset.spendingCategory, list, []);
  });
  content.querySelectorAll('[data-goto-tab]').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelector(`.report-tab[data-tab="${b.dataset.gotoTab}"]`)?.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}
