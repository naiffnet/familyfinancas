/**
 * src/renderer/features/planning/planning-simple.js
 * Partes em linguagem simples da tela "Contas & Gastos": resumo do mês no topo da aba,
 * títulos das seções e mensagens de lista vazia com o próximo passo.
 */

const PLANNING_COPY = {
  expense: {
    tab: '💸 Gastos e contas',
    fixed: 'Contas que se repetem todo mês',
    fixedHint: 'Aluguel, luz, escola, plano de saúde…',
    variable: 'Gastos do dia a dia',
    variableHint: 'Mercado, farmácia, combustível…',
    addFixed: '+ Conta de todo mês',
    fixedEmpty: 'Nenhuma conta de todo mês ainda. Cadastre luz, aluguel e outras para nunca esquecer o vencimento.',
    fixedCta: '+ Conta de todo mês',
    variableEmpty: 'Nenhum gasto anotado neste mês.',
    variableCta: '+ Anotar gasto',
    total: 'Total do mês', done: 'Já paguei', left: 'Falta pagar',
  },
  income: {
    tab: '💰 Dinheiro que entra',
    fixed: 'Rendas que chegam todo mês',
    fixedHint: 'Salário, aposentadoria, pensão…',
    variable: 'Outras entradas do mês',
    variableHint: 'Bicos, vendas, presentes…',
    addFixed: '+ Renda de todo mês',
    fixedEmpty: 'Nenhuma renda de todo mês ainda. Cadastre o salário para o app prever quanto vai entrar.',
    fixedCta: '+ Renda de todo mês',
    variableEmpty: 'Nenhuma entrada extra neste mês.',
    variableCta: '+ Anotar entrada',
    total: 'Previsto no mês', done: 'Já recebi', left: 'Falta receber',
  },
};

function planningSectionTitle(icon, title, hint) {
  return `
    <div class="ps-section-title">
      <span class="ps-section-icon" aria-hidden="true">${icon}</span>
      <span>${title}</span>
      <span class="ps-section-hint">${hint}</span>
    </div>`;
}

function planningEmptyState(text, ctaLabel, ctaId) {
  return `
    <div class="ps-empty">
      <p>${text}</p>
      <button type="button" class="btn btn-secondary btn-sm" data-ps-cta="${ctaId}">${ctaLabel}</button>
    </div>`;
}

/**
 * Resumo do mês da aba: total, quanto já foi pago/recebido e quanto falta.
 * Recorrentes (monthlyTxs) e avulsos são conjuntos separados (is_avulso 0 x 1), sem contagem dupla.
 */
function renderPlanningMonthSummary(container, tab, monthlyTxs, avulsos) {
  if (!container) return;
  const copy = PLANNING_COPY[tab] || PLANNING_COPY.expense;
  const rows = [...(monthlyTxs || []), ...(avulsos || [])]
    .filter(t => t && t.type === tab && Number(t.is_avulso) !== 2);
  const paid = t => t.is_paid === 1 || t.is_paid === true;
  const value = t => (Number(t.amount) || 0) + (paid(t) ? (Number(t.penalty_amount) || 0) - (Number(t.discount_amount) || 0) : 0);
  const total = rows.reduce((s, t) => s + value(t), 0);
  const done = rows.filter(paid).reduce((s, t) => s + value(t), 0);
  const leftRows = rows.filter(t => !paid(t));
  const left = leftRows.reduce((s, t) => s + value(t), 0);
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;

  container.innerHTML = `
    <section class="ps-summary ps-summary-${tab}" aria-label="Resumo do mês">
      <div class="ps-sum-item"><span>${copy.total}</span><b class="money-num">${fmt.currency(total)}</b></div>
      <div class="ps-sum-item ok"><span>${copy.done}</span><b class="money-num">${fmt.currency(done)}</b></div>
      <div class="ps-sum-item ${left > 0 ? 'warn' : 'ok'}"><span>${copy.left}${leftRows.length ? ` (${leftRows.length})` : ''}</span><b class="money-num">${fmt.currency(left)}</b></div>
      <div class="ps-sum-bar" role="img" aria-label="${pct}% ${tab === 'income' ? 'recebido' : 'pago'}">
        <span style="width:${pct}%"></span>
      </div>
      <div class="ps-sum-caption">${total === 0 ? 'Nada lançado neste mês ainda.' : left === 0 ? (tab === 'income' ? '✅ Tudo recebido.' : '✅ Tudo pago. Mês em dia!') : `${pct}% ${tab === 'income' ? 'recebido' : 'pago'} até agora.`}</div>
    </section>`;
}

/** Liga os botões das listas vazias às mesmas ações do cabeçalho. */
function bindPlanningEmptyCtas(root) {
  root.querySelectorAll('[data-ps-cta]').forEach(btn => {
    btn.onclick = () => document.getElementById(btn.dataset.psCta)?.click();
  });
}
