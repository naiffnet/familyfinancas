/**
 * src/renderer/features/dashboard/dashboard-page.js
 * Página inicial, a mesma no computador e no celular: cabeçalho, abas "Meu Mês" (montada em
 * dashboard-simple.js) e "Tudo o que temos", e os cliques da tela. Só o perfil Caçula tem tela própria.
 */

function openSmartQuickEntry(type = 'expense', accountId = null) {
  MobileQuickEntry.open(type, accountId);
}

const privacyButtonLabel = () => document.body.classList.contains('privacy-blur') ? '🙈 Mostrar valores' : '👁️ Ocultar valores';

function togglePrivacyMode() {
  const isHidden = document.body.classList.toggle('privacy-blur');
  localStorage.setItem('ff_privacy_blur', isHidden ? '1' : '0');
  document.querySelectorAll('.privacy-eye-btn').forEach(btn => { btn.textContent = privacyButtonLabel(); });
}

// Restaurar preferência de privacidade ao iniciar
if (localStorage.getItem('ff_privacy_blur') === '1') {
  document.body?.classList.add('privacy-blur');
}

async function renderDashboard() {
  const page = document.getElementById('page-dashboard');
  if (!page) return;

  if (localStorage.getItem('ff_privacy_blur') === '1') {
    document.body.classList.add('privacy-blur');
  }

  if (State.user.profile_type === 5) {
    await renderCaculaDashboard(page);
    return;
  }

  const firstName = (State.user?.name || 'Usuário').split(' ')[0];
  const isLight   = document.documentElement.getAttribute('data-theme') === 'light';

  page.innerHTML = `
    <div class="fintech-topbar">
      <div class="fintech-topbar-left">
        <div>
          <div class="fintech-greeting-row">
            <h2 class="fintech-greeting">Olá, ${escapeHtml(firstName)}</h2>
            ${State.familyName ? `<span class="dash-family-pill">🏠 ${escapeHtml(State.familyName)}</span>` : ''}
          </div>
          <p class="fintech-sub" id="dash-subtitle">Carregando resumo do mês...</p>
        </div>
      </div>

      <div class="fintech-topbar-right">
        <div class="fintech-segmented-tabs" id="dashboard-tabs" ${State.user.profile_type > 2 ? 'hidden' : ''}>
          <button class="fintech-seg-btn ${State.activeDashTab === 'mensal' ? 'active' : ''}" data-tab="mensal">Meu Mês</button>
          <button class="fintech-seg-btn ${State.activeDashTab === 'geral' ? 'active' : ''}" data-tab="geral">Tudo o que temos</button>
        </div>
        <div id="dash-period-wrapper"></div>
        <button type="button" class="fintech-util-pill privacy-eye-btn" id="dash-privacy-btn" title="Ocultar ou mostrar valores em R$">
          ${privacyButtonLabel()}
        </button>
        <button type="button" class="fintech-util-pill" id="dash-theme-pill" title="Trocar entre tela clara e escura">
          ${isLight ? '🌙 Escuro' : '☀️ Claro'}
        </button>
      </div>
    </div>

    <div id="dashboard-tab-content" class="dashboard-view-fade"></div>
  `;

  document.getElementById('dash-privacy-btn').addEventListener('click', togglePrivacyMode);
  document.getElementById('dash-theme-pill').addEventListener('click', () => {
    document.getElementById('app-theme-toggle')?.click();
    setTimeout(() => renderDashboard(), 40);
  });

  document.querySelectorAll('#dashboard-tabs .fintech-seg-btn').forEach(btn => {
    btn.onclick = () => {
      const tab = btn.getAttribute('data-tab');
      if (State.activeDashTab === tab) return;
      State.activeDashTab = tab;
      if (State.charts.patrimony) { State.charts.patrimony.destroy(); delete State.charts.patrimony; }
      renderDashboard();
    };
  });

  if (State.activeDashTab === 'mensal') await renderMonthlyDashboardTab();
  else await renderGeneralDashboardTab();
}

async function renderMonthlyDashboardTab() {
  const userId = State.user.id;
  const month = State.currentMonth;
  const year = State.currentYear;

  document.getElementById('dash-subtitle').innerText = `Como está o dinheiro em ${fmt.monthYear(month, year)}`;
  document.getElementById('dash-period-wrapper').replaceChildren(buildPeriodSelector(renderDashboard));

  const memberFilter = State.dashboardCardMemberFilter || 'all';
  const showAll = memberFilter === 'all';

  // A fatura do mês anterior costuma vencer neste mês: também entra em "Para fazer agora"
  const invoicesOf = (m, y) => window.api.invoices.getMonthly({ userId, month: m, year: y }).catch(() => []);
  const [prevMonth, prevYear] = month === 1 ? [12, year - 1] : [month - 1, year];

  const [summary, monthly, cashflow, duplicates, monthInvoices, prevInvoices, budgetList, house] = await Promise.all([
    window.api.dashboard.getSummary({ userId, month, year }),
    window.api.dashboard.getMonthlyChart({ userId, months: 6 }),
    window.api.reports.getCashflow({ userId, month, year }),
    window.api.sync.findDuplicates({ familyId: State.user.family_id || State.user.familyId || 1, userId, daysWindow: 45, minScore: 75 }).catch(() => []),
    invoicesOf(month, year),
    invoicesOf(prevMonth, prevYear),
    window.api.budgets.getAll({ userId: showAll ? userId : Number(memberFilter), month, year }).catch(() => []),
    (State.user.profile_type > 2 ? window.api.house.getMine({ month, year }) : window.api.house.getFamily({ month, year })).catch(() => null)
  ]);

  const allAccounts = summary.accounts || [];
  const allTxs = cashflow || [];
  // As vencidas de outros meses já vêm em summary.overduePreviousItems
  const cardInvoices = [...(prevInvoices || []).filter(inv => inv.due_date >= fmt.todayUtc()), ...(monthInvoices || [])];

  // Cachear contas no State para o Quick Entry abrir instantaneamente
  if (allAccounts.length > 0) State.accounts = allAccounts;

  const membersMap = new Map();
  for (const row of [...allAccounts, ...allTxs]) {
    if (row.user_name && row.user_id && !membersMap.has(row.user_id)) {
      membersMap.set(row.user_id, { id: row.user_id, name: row.user_name, color: row.user_avatar_color || '#10b981' });
    }
  }
  const members = [...membersMap.values()];

  const isMember = id => String(id) === String(memberFilter);
  const ofMember = list => showAll ? list : list.filter(row => isMember(row.user_id));

  const accounts = ofMember(allAccounts);
  const txs = ofMember(allTxs);
  const viewSummary = {
    ...summary,
    // O FinancialCoach só lê estes totais quando não há lançamentos na visão, e aí são zero mesmo:
    // sem isto, filtrar um membro sem lançamentos mostraria os totais da família.
    income: 0,
    expense: 0,
    pending: 0,
    accounts,
    overduePreviousItems: ofMember(summary.overduePreviousItems || []),
  };

  // Compras no cartão não são "contas a pagar" uma a uma: quem se paga é a fatura.
  // A lista "Para fazer agora" recebe as faturas abertas no lugar das compras soltas.
  const creditIds = new Set(allAccounts.filter(a => a.type === 'credit').map(a => a.id));
  const visibleCardIds = new Set(accounts.filter(a => a.type === 'credit').map(a => a.id));

  const budgets = Array.isArray(budgetList) ? budgetList : [];
  const contentDiv = document.getElementById('dashboard-tab-content');
  renderSimpleHomeDashboard(contentDiv, {
    members,
    activeMemberFilter: memberFilter,
    activeMemberName: (!showAll && members.find(m => isMember(m.id))?.name) || null,
    summary: viewSummary,
    monthly,
    txs,
    potentialDuplicates: (duplicates || []).filter(d => showAll || isMember(d.user_id_1) || isMember(d.user_id_2)),
    unpaidBills: txs.filter(t => t.type === 'expense' && (t.is_paid === 0 || t.is_paid === false) && !creditIds.has(t.account_id)),
    openInvoices: cardInvoices
      .filter(inv => !inv.is_paid && Number(inv.amount) > 0 && (showAll || visibleCardIds.has(inv.card_account_id))),
    coach: FinancialCoach.analyze({ summary: viewSummary, txs, month, year }),
    budgets,
    house,
  });

  bindDashboardEvents(contentDiv, { overdueItems: viewSummary.overduePreviousItems, txs, budgets, invoices: cardInvoices, accounts: allAccounts });
}

async function renderGeneralDashboardTab() {
  document.getElementById('dash-subtitle').innerText = 'O dinheiro da família hoje, o que falta pagar nos cartões e os cofrinhos';

  const [summaryGeral, patrimony] = await Promise.all([
    window.api.dashboard.getGeneralSummary({ userId: State.user.id }),
    window.api.reports.getPatrimony({ userId: State.user.id }),
  ]);

  const creditCount = summaryGeral.accounts.filter(a => a.type === 'credit').length;
  const debitCount  = summaryGeral.accounts.length - creditCount;
  const totalSavedGoals = summaryGeral.goals.reduce((acc, g) => acc + (g.current_amount || 0), 0);

  document.getElementById('dashboard-tab-content').innerHTML = `
    <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); margin-bottom: 20px">
      <div class="kpi-card kpi-protagonist-ok">
        <div class="kpi-label">O que sobra pagando os cartões</div>
        <div class="kpi-value money-num" style="color:var(--accent-light)">${fmt.currency(summaryGeral.netWorth)}</div>
        <div class="kpi-sub">dinheiro nas contas menos as faturas</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Dinheiro nas contas</div>
        <div class="kpi-value money-num">${fmt.currency(summaryGeral.netWorth + summaryGeral.creditCardBalance)}</div>
        <div class="kpi-sub">${debitCount} ${debitCount === 1 ? 'conta' : 'contas'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Falta pagar nos cartões</div>
        <div class="kpi-value money-num" style="color:#ef4444">${fmt.currency(summaryGeral.creditCardBalance)}</div>
        <div class="kpi-sub">${creditCount} ${creditCount === 1 ? 'cartão' : 'cartões'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Guardado em cofrinhos</div>
        <div class="kpi-value money-num" style="color:#a855f7">${fmt.currency(totalSavedGoals)}</div>
        <div class="kpi-sub">${summaryGeral.goals.length} ${summaryGeral.goals.length === 1 ? 'cofrinho' : 'cofrinhos'}</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(min(100%, 340px), 1fr));gap:16px;margin-bottom:16px">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div style="font-size:15px;font-weight:800;color:var(--text-primary);">🎯 Cofrinhos & Sonhos</div>
          <button type="button" class="btn btn-secondary btn-sm" data-action="navigate" data-page="goals">Ver cofrinhos →</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;padding-right:4px">
          ${summaryGeral.goals.length === 0
            ? `<div class="no-data">Nenhum cofrinho criado ainda.<br><small>Crie um para imprevistos, uma viagem ou um sonho.</small></div>`
            : summaryGeral.goals.map(renderDashboardGoalItem).join('')
          }
        </div>
      </div>

      <div class="chart-card">
        <div style="font-size:15px;font-weight:800;color:var(--text-primary);margin-bottom:12px;">Como isso mudou nos últimos 12 meses</div>
        <canvas id="chart-patrimony" style="max-height:240px"></canvas>
      </div>
    </div>
  `;

  const ctxPat = document.getElementById('chart-patrimony').getContext('2d');
  const gradPat = ctxPat.createLinearGradient(0, 0, 0, 200);
  gradPat.addColorStop(0, 'rgba(16, 185, 129, 0.35)');
  gradPat.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

  State.charts.patrimony = new Chart(ctxPat, {
    type: 'line',
    data: {
      labels: patrimony.map(p => p.month),
      datasets: [{
        label: 'O que sobra pagando os cartões',
        data: patrimony.map(p => p.net),
        borderColor: '#10b981',
        backgroundColor: gradPat,
        fill: true,
        tension: 0.35,
        borderWidth: 3,
        pointBackgroundColor: '#10b981',
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: chartOptions('line')
  });
}

/** Linha de um objetivo/cofrinho com barra de progresso. */
function renderDashboardGoalItem(goal) {
  const pct = goal.target_amount > 0 ? Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100)) : 0;
  const remaining = Math.max(0, goal.target_amount - goal.current_amount);
  const typeIcons = {
    general: '🎯',
    emergency_fund: '🛡️',
    dream: '✨',
    investment: '📈',
    purchase: '🚗',
    debt_payoff: '💳'
  };
  const icon = goal.icon || typeIcons[goal.goal_type] || '🎯';

  return `
    <div class="dashboard-goal-item">
      <div style="font-size:22px;width:38px;height:38px;border-radius:10px;background:${H(goal.color)}22;color:${H(goal.color)};display:flex;align-items:center;justify-content:center;flex-shrink:0">
        ${H(icon)}
      </div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <span style="font-size:13px;font-weight:700;color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${H(goal.name)}</span>
          <span style="font-size:12px;font-weight:700;color:${H(goal.color)}">${pct}%</span>
        </div>
        <div class="progress-bar" style="height:6px;background:rgba(255,255,255,0.05);margin-bottom:6px">
          <div class="progress-fill" style="width:${pct}%;background:${H(goal.color)}"></div>
        </div>
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px 10px;font-size:12px;color:var(--text-secondary)">
          <span>Guardado: <b class="money-num">${fmt.currency(goal.current_amount)}</b> de ${fmt.currency(goal.target_amount)}</span>
          <span>Falta: <b class="money-num">${fmt.currency(remaining)}</b></span>
        </div>
      </div>
    </div>`;
}

/** Cliques da aba "Meu Mês"; `overdueItems` são as contas em aberto de meses anteriores. */
function bindDashboardEvents(contentDiv, { overdueItems, txs, budgets, invoices, accounts }) {
  contentDiv.querySelectorAll('.dash-filter-chip').forEach(chip => {
    chip.onclick = () => {
      State.dashboardCardMemberFilter = chip.dataset.memberFilter;
      renderDashboard();
    };
  });

  // Botões dentro de uma linha clicável: sem stopPropagation a linha também abriria Contas & Gastos
  contentDiv.querySelectorAll('.btn-dash-pay-now').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const txId = parseInt(btn.dataset.txId, 10);
      if (txId) openPaymentModal(txId, btn.dataset.txDate || null, () => renderDashboard());
    };
  });

  contentDiv.querySelectorAll('.btn-dash-pix').forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const txId = parseInt(btn.dataset.id, 10);
      if (txId) openPixPaymentModal(txId, () => renderDashboard());
    };
  });

  const pillDedup = contentDiv.querySelector('#pill-dedup');
  if (pillDedup) pillDedup.onclick = () => openDeduplicationModal();

  contentDiv.querySelectorAll('.btn-dash-pay-invoice').forEach(btn => {
    btn.onclick = () => {
      const inv = invoices.find(i => i.id === Number(btn.dataset.invoiceId));
      if (inv) openPayInvoiceModal(inv, accounts);
    };
  });

  contentDiv.querySelectorAll('[data-open-overdue]').forEach(btn => {
    btn.onclick = () => showOverdueList(contentDiv.querySelector('#dash-alerts-expanded-container'), overdueItems, accounts);
  });

  bindGoToTransaction(contentDiv, '.priority-item-clickable');

  contentDiv.querySelectorAll('.sd-acc').forEach(btn => {
    btn.onclick = () => openAccountHubModal(parseInt(btn.dataset.accId, 10));
  });

  contentDiv.querySelectorAll('[data-spending-category]').forEach(btn => {
    btn.onclick = () => openCategorySpendingModal(btn.dataset.spendingCategory, txs, budgets);
  });
  const moreCats = contentDiv.querySelector('#sd-more-cats');
  if (moreCats) moreCats.onclick = () => {
    contentDiv.querySelectorAll('.sd-cats [hidden]').forEach(li => { li.hidden = false; });
    moreCats.remove();
  };
}

/** Clique abre o lançamento em Contas & Gastos; sem data-month/data-year, vale o mês em exibição. */
function bindGoToTransaction(container, selector) {
  container.querySelectorAll(selector).forEach(el => {
    el.onclick = (e) => {
      e.preventDefault();
      const { recId, txId, type, month, year } = el.dataset;
      goToTransaction({
        recurringId: recId,
        txId,
        type: type || 'expense',
        month: month === undefined ? State.currentMonth : parseInt(month, 10),
        year: year === undefined ? State.currentYear : parseInt(year, 10)
      });
    };
  });
}

/** Abre, abaixo do painel, a lista de contas de meses anteriores que faltam pagar. */
function showOverdueList(container, items, accounts) {
  const close = () => {
    container.style.display = 'none';
    container.innerHTML = '';
  };
  container.style.display = 'block';
  container.innerHTML = `
    <div class="card overdue-container" style="border: 1px solid rgba(245, 158, 11, 0.4); background: var(--warning-dim); padding: 16px; border-radius: var(--radius);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <div style="font-size: 13px; font-weight: 800; color: var(--warning);">⚠️ Contas de meses anteriores que faltam pagar (${items.length})</div>
        <button class="btn btn-secondary btn-sm" id="btn-close-expanded-alerts">✕ Fechar</button>
      </div>
      <div class="overdue-items-list" style="max-height: 240px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px;">
        ${items.map(item => {
          const [dateYear, monthStr] = (item.date || '').split('-');
          const itemYear = item.invoice_year || dateYear;
          const itemMonth = item.invoice_month || parseInt(monthStr, 10);
          const isExpense = item.type === 'expense';
          return `
            <div class="overdue-item-row" data-tx-id="${H(item.id)}" data-rec-id="${H(item.recurring_item_id || '')}" data-type="${H(item.type)}" data-month="${H(itemMonth)}" data-year="${H(itemYear)}" style="background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; cursor: pointer;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <span class="badge" style="font-size: 12px; padding: 2px 6px;">📅 ${H(fmt.monthYear(itemMonth, itemYear))}</span>
                <span style="font-size: 14px; font-weight: 700; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(item.description || item.rec_name || '')}</span>
              </div>
              <div class="money-num" style="font-size: 12.5px; font-weight: 800; color: ${isExpense ? '#ef4444' : 'var(--accent-light)'};">
                ${isExpense ? '− ' : '+ '}${fmt.currency(item.amount)}
              </div>
              <button type="button" class="sd-pay" data-pay-tx="${H(item.id)}" data-pay-date="${H(String(item.date || '').split(' ')[0])}" ${item.invoice_month ? `data-card-id="${H(item.account_id)}" data-invoice-month="${H(item.invoice_month)}" data-invoice-year="${H(item.invoice_year)}"` : ''}>${item.invoice_month ? 'Pagar fatura' : isExpense ? 'Paguei' : 'Recebi'}</button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  container.querySelector('#btn-close-expanded-alerts').onclick = close;
  bindGoToTransaction(container, '.overdue-item-row');
  container.querySelectorAll('.sd-pay').forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const { cardId, invoiceMonth, invoiceYear } = btn.dataset;
      if (cardId) {
        const list = await window.api.invoices.getMonthly({ userId: State.user.id, month: Number(invoiceMonth), year: Number(invoiceYear) });
        const invoice = list.find(i => i.card_account_id === Number(cardId) && !i.is_paid);
        if (invoice) openPayInvoiceModal(invoice, accounts);
        else renderDashboard();
        return;
      }
      openPaymentModal(Number(btn.dataset.payTx), btn.dataset.payDate, () => renderDashboard());
    };
  });
  container.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
