/**
 * src/renderer/features/accounts/account-hub-modal.js
 * Janela da conta / cartão: resumo, extrato do mês e gráfico (a aba "Editar" está em account-hub-edit.js).
 * Linguagem simples e layout que cabe no celular (lista em vez de tabela larga).
 */

const HUB_TABS = ['txs', 'chart', 'edit'];

function _hubStat(label, value, tone = '', hint = '') {
  return `
    <div class="ah-stat ${tone}"${hint ? ` title="${H(hint)}"` : ''}>
      <span>${label}</span>
      <b class="money-num">${fmt.currency(value)}</b>
    </div>`;
}

function _hubTxRow(t) {
  const isInc = t.type === 'income';
  const isPaid = t.is_paid === 1;
  const status = isPaid ? (isInc ? '✓ Recebido' : '✓ Pago') : (isInc ? 'Falta receber' : 'Falta pagar');
  return `
    <li class="ah-tx">
      <div class="ah-tx-main">
        <div class="ah-tx-desc">${H(t.description)}</div>
        <div class="ah-tx-meta">
          <span>${H(fmt.date(t.date))}</span>
          <span class="ah-tx-cat" style="--cat:${H(t.category_color || 'var(--text-secondary)')}">${H(t.category_icon || '🏷️')} ${H(t.category_name || 'Sem categoria')}</span>
          ${t.user_name ? `<span>👤 ${H(t.user_name)}</span>` : ''}
        </div>
      </div>
      <div class="ah-tx-side">
        <b class="money-num ${isInc ? 'is-in' : 'is-out'}">${isInc ? '+' : '−'} ${fmt.currency(t.amount)}</b>
        <span class="ah-tx-status ${isPaid ? 'is-paid' : 'is-pending'}">${status}</span>
      </div>
      <div class="ah-tx-actions">
        <button type="button" class="btn btn-secondary btn-sm hub-tx-edit" data-id="${H(t.id)}" title="Editar" aria-label="Editar ${H(t.description)}">✏️</button>
        <button type="button" class="btn btn-danger btn-sm hub-tx-del" data-id="${H(t.id)}" title="Excluir" aria-label="Excluir ${H(t.description)}">🗑</button>
      </div>
    </li>`;
}

/** O que muda na janela conforme o tipo da conta: título, dados do topo, números e textos. */
function _hubTexts(acc, monthName, periodExpense) {
  const owner = acc.user_name ? `👤 De <strong>${H(acc.user_name)}</strong>` : '';
  const details = text => [owner, text].filter(Boolean).join(' · ');
  const balance = Number(acc.balance) || 0;

  if (acc.type === 'credit') {
    const limit = acc.credit_limit || 0;
    const available = limit - acc.credit_used;
    return {
      icon: '💳',
      details: details(`Fatura fecha dia <strong>${H(acc.closing_day || '—')}</strong> e vence dia <strong>${H(acc.due_day || '—')}</strong>`),
      stats: [
        _hubStat(`Fatura de ${monthName}`, acc.month_invoice, 'warn'),
        _hubStat('Já usado', acc.credit_used, '', 'Compras e parcelas que ainda vão cair nas faturas'),
        _hubStat(available < 0 ? 'Passou do limite' : 'Ainda pode usar', available, available < 0 ? 'bad' : 'ok'),
        _hubStat('Limite do cartão', limit)
      ],
      listTab: 'Compras',
      listTitle: 'Compras de',
      emptyPlace: 'neste cartão',
      newTx: '+ Compra no cartão',
      chartTitle: 'Quanto foi gasto no cartão'
    };
  }

  const statement = { listTab: 'Extrato', listTitle: 'Movimentos de', emptyPlace: 'nesta conta' };
  if (acc.type === 'voucher') {
    return {
      ...statement,
      icon: '🎟️',
      details: details(`Recarga todo dia <strong>${H(acc.benefit_credit_day || 1)}</strong>${acc.card_last_digits ? ` · final ${H(acc.card_last_digits)}` : ''}`),
      stats: [
        _hubStat('Saldo', balance, 'ok'),
        _hubStat('Recarga por mês', Number(acc.benefit_monthly_credit) || 0),
        _hubStat(`Gasto em ${monthName}`, periodExpense, 'bad')
      ],
      newTx: '+ Gasto no benefício',
      chartTitle: 'Quanto foi gasto do benefício'
    };
  }

  const withOverdraft = balance + (Number(acc.overdraft_limit) || 0);
  return {
    ...statement,
    icon: '🏦',
    details: details(acc.agency ? `Agência ${H(acc.agency)} · conta ${H(acc.account_number || '')}` : H((BANKS[acc.bank] || BANKS.outro).name)),
    stats: [
      _hubStat('Saldo hoje', balance, balance >= 0 ? '' : 'bad'),
      _hubStat('No fim do mês', acc.projected_balance, acc.projected_balance >= 0 ? 'ok' : 'bad', 'Saldo de hoje + o que ainda vai entrar − o que ainda falta pagar nesta conta'),
      _hubStat('Entradas do mês', acc.forecasted_income, 'ok'),
      _hubStat('Saídas do mês', acc.month_expenses, 'bad'),
      acc.overdraft_limit > 0 ? _hubStat('Com cheque especial', withOverdraft, withOverdraft >= 0 ? '' : 'bad', 'Saldo somado ao limite do cheque especial') : ''
    ],
    newTx: '+ Lançar nesta conta',
    chartTitle: 'Quanto entrou e saiu'
  };
}

/** Totais por semana (ou mês) abaixo do gráfico. Entradas só fazem sentido em conta comum. */
function _hubPeriodsHtml(analytics, showIncome) {
  const row = (label, income, expense, cls = '') => `
    <li${cls}>
      <span>${H(label)}</span>
      ${showIncome ? `<span class="is-in">+ ${fmt.currency(income)}</span>` : ''}
      <span class="is-out">− ${fmt.currency(expense)}</span>
    </li>`;
  const net = analytics.totalIncome - analytics.totalExpense;
  return `
    <ul class="ah-periods">
      ${analytics.labels.map((label, i) => row(label, analytics.incomes[i] || 0, analytics.expenses[i] || 0)).join('')}
      ${row('Total', analytics.totalIncome, analytics.totalExpense, ' class="ah-periods-total"')}
    </ul>
    ${showIncome ? `<p class="ah-net ${net >= 0 ? 'is-in' : 'is-out'}">${net >= 0 ? `Sobrou ${fmt.currency(net)} no período.` : `Saiu ${fmt.currency(-net)} a mais do que entrou no período.`}</p>` : ''}`;
}

async function openAccountHubModal(accountId, initialTab = 'txs', periodMode = 'month') {
  try {
    const period = { month: State.currentMonth, year: State.currentYear };
    const [accounts, categories, users] = await Promise.all([
      window.api.accounts.getAll({ userId: State.user.id, ...period }),
      window.api.categories.getAll(State.user.id),
      window.api.auth.getUsers().catch(() => []),
      // Resultado não usado: a chamada gera as contas fixas do mês antes de buscarmos o extrato abaixo.
      window.api.dashboard.getSummary({ userId: State.user.id, ...period }).catch(() => null)
    ]);

    const acc = (accounts || []).find(a => a.id === accountId);
    if (!acc) return toast('Conta não encontrada', 'error');

    let analytics = { labels: [], incomes: [], expenses: [], totalIncome: 0, totalExpense: 0 };
    let txs = [];
    try {
      const [anRes, txRes] = await Promise.all([
        window.api.accounts.getAnalytics({ accountId, periodMode, ...period }),
        window.api.accounts.getTransactions({ accountId, ...period })
      ]);
      if (anRes && Array.isArray(anRes.labels)) analytics = anRes;
      if (Array.isArray(txRes)) txs = txRes;
    } catch (apiErr) {
      console.warn('[Janela da conta] Aviso ao carregar gráfico/extrato:', apiErr);
    }

    const isDebit = acc.type !== 'credit' && acc.type !== 'voucher';
    const monthName = fmt.monthName(State.currentMonth).toLowerCase();
    const texts = _hubTexts(acc, monthName, analytics.totalExpense);
    const tabBtn = (id, icon, label) =>
      `<button type="button" role="tab" class="ah-tab" id="hub-tab-${id}"><span aria-hidden="true">${icon}</span> ${label}</button>`;

    Modal.open(`${texts.icon} ${acc.name}`, `
    <div class="ah-hub">
      <div class="ah-head">
        ${bankLogo(acc.bank, 42)}
        <div class="ah-head-text">
          <div class="ah-head-name">${H(acc.name)} <span class="account-type-badge">${ACCOUNT_TYPES[acc.type] || 'Conta'}</span></div>
          <div class="ah-head-details">${texts.details}</div>
        </div>
      </div>

      <div class="ah-stats">${texts.stats.join('')}</div>

      <div class="ah-tabs" role="tablist">
        ${tabBtn('txs', '📝', `${texts.listTab} (${txs.length})`)}
        ${tabBtn('chart', '📊', 'Gráfico')}
        ${tabBtn('edit', '⚙️', 'Editar')}
      </div>

      <div id="hub-content-txs">
        <div class="ah-bar">
          <div class="ah-bar-title">${texts.listTitle} ${monthName} de ${H(State.currentYear)}</div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-hub-new-tx">${texts.newTx}</button>
        </div>
        ${txs.length === 0
          ? `<div class="ah-empty">📭 Nada lançado em ${monthName} ${texts.emptyPlace}. Use o botão acima para lançar.</div>`
          : `<ul class="ah-tx-list">${txs.map(_hubTxRow).join('')}</ul>`}
      </div>

      <div id="hub-content-chart">
        <div class="ah-bar">
          <div class="ah-bar-title">${texts.chartTitle}</div>
          <div class="ah-seg" role="group" aria-label="Período do gráfico">
            <button type="button" class="${periodMode === 'month' ? 'active' : ''}" id="hub-toggle-month">Este mês</button>
            <button type="button" class="${periodMode === 'year' ? 'active' : ''}" id="hub-toggle-year">Ano de ${State.currentYear}</button>
          </div>
        </div>
        <div class="ah-chart"><canvas id="hub-chart-canvas"></canvas></div>
        ${_hubPeriodsHtml(analytics, isDebit)}
      </div>

      <div id="hub-content-edit">${hubEditFormHtml(acc, users || [])}</div>
    </div>`, true);

    const selectTab = (tabName) => {
      for (const tab of HUB_TABS) {
        const btn = document.getElementById(`hub-tab-${tab}`);
        btn.classList.toggle('active', tab === tabName);
        btn.setAttribute('aria-selected', String(tab === tabName));
        document.getElementById(`hub-content-${tab}`).hidden = tab !== tabName;
      }
      // Espera o painel aparecer: o Chart.js mede o canvas ao desenhar.
      if (tabName === 'chart') setTimeout(() => renderHubChart(analytics, !isDebit), 50);
    };
    for (const tab of HUB_TABS) document.getElementById(`hub-tab-${tab}`).onclick = () => selectTab(tab);
    selectTab(initialTab);

    document.getElementById('hub-toggle-month').onclick = () => openAccountHubModal(accountId, 'chart', 'month');
    document.getElementById('hub-toggle-year').onclick = () => openAccountHubModal(accountId, 'chart', 'year');

    document.getElementById('btn-hub-new-tx').onclick = () => {
      Modal.close();
      openAvulsoModal(accounts, categories, null, 'expense', { accountId: acc.id });
    };

    const onTxButton = (selector, action) => document.querySelectorAll(selector).forEach(btn => {
      btn.onclick = () => action(txs.find(t => t.id === parseInt(btn.dataset.id)));
    });
    onTxButton('.hub-tx-edit', (tx) => {
      Modal.close();
      openAvulsoModal(accounts, categories, tx, tx.type);
    });
    onTxButton('.hub-tx-del', async (tx) => {
      if (await Modal.confirm(`Excluir o lançamento "${tx.description}"?`)) {
        await window.api.transactions.delete(tx.id);
        toast('Lançamento excluído');
        renderAccounts();
        openAccountHubModal(accountId, 'txs', periodMode);
      }
    });

    bindHubEditForm(acc, () => {
      renderAccounts();
      openAccountHubModal(accountId, 'edit', periodMode);
    });
  } catch (err) {
    console.error('[openAccountHubModal] Erro ao abrir modal:', err);
    toast('Não deu para abrir a conta: ' + (err.message || err), 'error');
  }
}

/** Gráfico (Chart.js) da janela da conta / cartão. Cartão e benefício mostram só a linha de gastos. */
function renderHubChart(analytics, onlyExpenses) {
  const canvas = document.getElementById('hub-chart-canvas');
  if (!canvas || typeof Chart === 'undefined') return;

  if (window._currentHubChart) window._currentHubChart.destroy();

  const ctx = canvas.getContext('2d');
  const line = (label, data, color, rgb) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, `rgba(${rgb}, 0.35)`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    return {
      label, data, borderColor: color, backgroundColor: gradient,
      borderWidth: 2.5, tension: 0.3, fill: true, pointRadius: 3, pointHoverRadius: 6, pointBackgroundColor: color
    };
  };

  const datasets = onlyExpenses
    ? [line('Gasto', analytics.expenses, '#f87171', '248, 113, 113')]
    : [line('Entrou', analytics.incomes, '#10b981', '16, 185, 129'), line('Saiu', analytics.expenses, '#f87171', '248, 113, 113')];

  window._currentHubChart = new Chart(ctx, {
    type: 'line',
    data: { labels: analytics.labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: !onlyExpenses, position: 'top', labels: { color: '#94a3b8', font: { size: 12, weight: '600' }, boxWidth: 12 } },
        tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${fmt.currency(c.parsed.y)}` } }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        y: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: '#94a3b8', font: { size: 11 }, callback: (v) => 'R$ ' + Number(v).toLocaleString('pt-BR') }
        }
      }
    }
  });
}
