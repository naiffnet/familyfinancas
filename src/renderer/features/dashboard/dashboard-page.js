/**
 * src/renderer/features/dashboard/dashboard-page.js
 * Página inicial no PC/web: cabeçalho, abas "Meu Mês" (montada em dashboard-simple.js) e
 * "Patrimônio & Cofrinhos", e os cliques da tela. Perfil Caçula e celular têm telas próprias.
 */

function openSmartQuickEntry(type = 'expense', accountId = null) {
  MobileQuickEntry.open(type, accountId);
}

function togglePrivacyMode() {
  const isHidden = document.body.classList.toggle('privacy-blur');
  localStorage.setItem('ff_privacy_blur', isHidden ? '1' : '0');
  document.querySelectorAll('.privacy-eye-btn').forEach(btn => {
    btn.innerHTML = isHidden ? '🙈 Mostrar valores' : '👁️ Ocultar valores';
  });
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

  if (document.body.classList.contains('is-mobile-env') || window.innerWidth <= 768) {
    await renderMobileAppDashboard(page);
    return;
  }

  const firstName = (State.user?.name || 'Usuário').split(' ')[0];
  const isHidden  = document.body.classList.contains('privacy-blur');
  const isLight   = document.documentElement.getAttribute('data-theme') === 'light';

  page.innerHTML = `
    <div class="fintech-topbar">
      <div class="fintech-topbar-left">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <h2 class="fintech-greeting">Olá, ${escapeHtml(firstName)}</h2>
            ${State.familyName ? `<span class="dash-family-pill">🏠 ${escapeHtml(State.familyName)}</span>` : ''}
          </div>
          <p class="fintech-sub" id="dash-subtitle">Carregando resumo do mês...</p>
        </div>
      </div>

      <div class="fintech-topbar-right">
        <div class="fintech-segmented-tabs" id="dashboard-tabs">
          <button class="fintech-seg-btn ${State.activeDashTab === 'mensal' ? 'active' : ''}" data-tab="mensal">Meu Mês</button>
          <button class="fintech-seg-btn ${State.activeDashTab === 'geral' ? 'active' : ''}" data-tab="geral">Patrimônio & Cofrinhos</button>
        </div>
        <div id="dash-period-wrapper"></div>
        <button type="button" class="fintech-util-pill privacy-eye-btn" id="dash-privacy-btn" title="Ocultar ou mostrar valores em R$">
          ${isHidden ? '🙈 Mostrar' : '👁️ Valores'}
        </button>
        <button type="button" class="fintech-util-pill" id="dash-theme-pill" title="Alternar entre Modo Claro e Escuro">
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

  document.getElementById('dash-subtitle').innerText = `Resumo simples e guiado de ${fmt.monthYear(month, year)}`;
  document.getElementById('dash-period-wrapper').replaceChildren(buildPeriodSelector(renderDashboard));

  const [summary, monthly, cashflow, duplicates, cardInvoices] = await Promise.all([
    window.api.dashboard.getSummary({ userId, month, year }),
    window.api.dashboard.getMonthlyChart({ userId, months: 6 }),
    window.api.reports.getCashflow({ userId, month, year }),
    window.api.sync.findDuplicates({ familyId: State.user.family_id || State.user.familyId || 1, userId, daysWindow: 45, minScore: 75 }).catch(() => []),
    window.api.invoices.getMonthly({ userId, month, year }).catch(() => [])
  ]);

  const allAccounts = summary.accounts || [];
  const allTxs = cashflow || [];

  // Cachear contas no State para o Quick Entry abrir instantaneamente
  if (allAccounts.length > 0) State.accounts = allAccounts;

  const membersMap = new Map();
  for (const row of [...allAccounts, ...allTxs]) {
    if (row.user_name && row.user_id && !membersMap.has(row.user_id)) {
      membersMap.set(row.user_id, { id: row.user_id, name: row.user_name, color: row.user_avatar_color || '#10b981' });
    }
  }
  const members = [...membersMap.values()];

  const memberFilter = State.dashboardCardMemberFilter || 'all';
  const showAll = memberFilter === 'all';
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
    openInvoices: (Array.isArray(cardInvoices) ? cardInvoices : [])
      .filter(inv => !inv.is_paid && Number(inv.amount) > 0 && (showAll || visibleCardIds.has(inv.card_account_id))),
    coach: FinancialCoach.analyze({ summary: viewSummary, txs, month, year }),
  });

  bindDashboardEvents(contentDiv, viewSummary.overduePreviousItems);
}

async function renderGeneralDashboardTab() {
  document.getElementById('dash-subtitle').innerText = 'Patrimônio consolidado da família e evolução dos seus sonhos';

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
        <div class="kpi-label">Patrimônio Livre da Família</div>
        <div class="kpi-value money-num" style="color:var(--accent-light)">${fmt.currency(summaryGeral.totalNet)}</div>
        <div class="kpi-sub">dinheiro nas contas − faturas abertas</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Saldo nas Contas</div>
        <div class="kpi-value money-num">${fmt.currency(summaryGeral.totalAssets)}</div>
        <div class="kpi-sub">${debitCount} conta(s) ativas</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Preso nos Cartões</div>
        <div class="kpi-value money-num" style="color:#ef4444">${fmt.currency(summaryGeral.totalCardSpent)}</div>
        <div class="kpi-sub">${creditCount} cartão(ões) ativos</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Guardado em Cofrinhos</div>
        <div class="kpi-value money-num" style="color:#a855f7">${fmt.currency(totalSavedGoals)}</div>
        <div class="kpi-sub">${summaryGeral.goals.length} sonho(s) em andamento</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(340px, 1fr));gap:16px;margin-bottom:16px">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div style="font-size:15px;font-weight:800;color:var(--text-primary);">🎯 Cofrinhos & Sonhos</div>
          <button type="button" class="btn btn-secondary btn-sm" data-action="navigate" data-page="goals">Gerenciar →</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;padding-right:4px">
          ${summaryGeral.goals.length === 0
            ? `<div class="no-data">Nenhum cofrinho criado ainda.<br><small>Crie um cofrinho para reserva de emergência ou viagem.</small></div>`
            : summaryGeral.goals.map(renderDashboardGoalItem).join('')
          }
        </div>
      </div>

      <div class="chart-card">
        <div style="font-size:15px;font-weight:800;color:var(--text-primary);margin-bottom:12px;">Evolução do Patrimônio (12 meses)</div>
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
        label: 'Patrimônio Livre',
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
        <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--text-muted)">
          <span>Salvo: <b>${fmt.currency(goal.current_amount)}</b> de ${fmt.currency(goal.target_amount)}</span>
          <span>Falta: <b>${fmt.currency(remaining)}</b></span>
        </div>
      </div>
    </div>`;
}

/** Cliques da aba "Meu Mês"; `overdueItems` são as contas em aberto de meses anteriores. */
function bindDashboardEvents(contentDiv, overdueItems) {
  contentDiv.querySelectorAll('.dash-filter-chip').forEach(chip => {
    chip.onclick = () => {
      State.dashboardCardMemberFilter = chip.dataset.memberFilter;
      renderDashboard();
    };
  });

  // Botões dentro de uma linha clicável: sem stopPropagation a linha também abriria o Planejamento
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

  const pillOverdue = contentDiv.querySelector('#pill-overdue');
  if (pillOverdue) pillOverdue.onclick = () => toggleOverdueList(contentDiv.querySelector('#dash-alerts-expanded-container'), overdueItems);

  bindGoToTransaction(contentDiv, '.priority-item-clickable');

  contentDiv.querySelectorAll('.wallet-card-clickable').forEach(cardEl => {
    cardEl.onclick = () => {
      const { isCredit, accId, bankColor, accName } = cardEl.dataset;
      if (isCredit === '1') {
        State.highlightCardId = parseInt(accId, 10);
        State.highlightCardColor = bankColor;
        State.highlightCardName = accName;
        State.highlightAccountId = null;
        State.currentRecurringTab = 'expense';
      } else {
        State.highlightAccountId = parseInt(accId, 10);
        State.highlightAccountColor = bankColor;
        State.highlightAccountName = accName;
        State.highlightCardId = null;
        State.currentRecurringTab = 'income';
      }
      navigate('recurring');
    };
  });
}

/** Clique abre o lançamento no Planejamento; sem data-month/data-year, vale o mês em exibição. */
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

/** Abre ou fecha, abaixo do painel, a lista de contas em aberto de meses anteriores. */
function toggleOverdueList(container, items) {
  const close = () => {
    container.style.display = 'none';
    container.innerHTML = '';
  };
  if (container.style.display === 'block') { close(); return; }

  container.style.display = 'block';
  container.innerHTML = `
    <div class="card overdue-container" style="border: 1px solid rgba(245, 158, 11, 0.4); background: var(--warning-dim); padding: 16px; border-radius: var(--radius);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <div style="font-size: 13px; font-weight: 800; color: var(--warning);">⚠️ Contas em Aberto de Meses Anteriores (${items.length})</div>
        <button class="btn btn-secondary btn-sm" id="btn-close-expanded-alerts" style="padding: 2px 8px; font-size: 11px;">✕ Fechar</button>
      </div>
      <div class="overdue-items-list" style="max-height: 240px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px;">
        ${items.map(item => {
          const [itemYear, monthStr] = (item.date || '').split('-');
          const itemMonth = parseInt(monthStr, 10);
          const isExpense = item.type === 'expense';
          return `
            <div class="overdue-item-row" data-tx-id="${H(item.id)}" data-rec-id="${H(item.recurring_item_id || '')}" data-type="${H(item.type)}" data-month="${H(itemMonth)}" data-year="${H(itemYear)}" style="background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 8px 12px; display: flex; align-items: center; justify-content: space-between; cursor: pointer;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <span class="badge" style="font-size: 9px; padding: 2px 6px;">📅 ${H(fmt.monthYear(itemMonth, itemYear))}</span>
                <span style="font-size: 12px; font-weight: 700; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(item.description || item.rec_name || '')}</span>
              </div>
              <div class="money-num" style="font-size: 12.5px; font-weight: 800; color: ${isExpense ? '#ef4444' : 'var(--accent-light)'};">
                ${isExpense ? '− ' : '+ '}${fmt.currency(item.amount)} ➔
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
  container.querySelector('#btn-close-expanded-alerts').onclick = close;
  bindGoToTransaction(container, '.overdue-item-row');
}
