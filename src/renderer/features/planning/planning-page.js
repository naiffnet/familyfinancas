/**
 * src/renderer/features/planning/planning-page.js
 * Tela "Contas & Gastos": abas, busca, ordenação e as listas de contas fixas e gastos do dia a dia.
 * As linhas usam planning-entry-row.js; editar e excluir abrem planning-dialogs.js.
 */

async function renderRecurring() {
  const page = document.getElementById('page-recurring');
  const [accounts, categories] = await Promise.all([
    window.api.accounts.getAll(State.user.id),
    window.api.categories.getAll(State.user.id),
  ]);
  // Compras/parcelas no cartão não "vencem" sozinhas: são pagas na fatura (ver badge "💳 Na fatura").
  State.planningCards = new Map((accounts || []).filter(a => a.type === 'credit').map(a => [a.id, a]));

  if (!State.currentRecurringTab || State.currentRecurringTab === 'avulso') {
    State.currentRecurringTab = 'expense';
  }
  const currentTab = State.currentRecurringTab;

  page.innerHTML = `
    <div class="page-header">
      <div><h2 class="page-title">Contas & Gastos</h2><p class="page-subtitle">Tudo o que sai e entra no mês. Marque ✓ quando pagar ou receber.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-secondary" id="btn-scan-nfce-planning" title="Ler o QR Code do cupom fiscal"><span>📷</span> Ler cupom</button>
        <button class="btn btn-secondary" id="btn-new-recurring" title="Uma conta ou renda que se repete">${(PLANNING_COPY[currentTab] || PLANNING_COPY.expense).addFixed}</button>
        <button class="btn btn-primary" id="btn-new-avulso">+ Anotar</button>
      </div>
    </div>
    <div class="report-tabs" id="rec-tabs">
      <button class="report-tab ${currentTab === 'expense' ? 'active' : ''}" data-tab="expense">${PLANNING_COPY.expense.tab}</button>
      <button class="report-tab ${currentTab === 'income' ? 'active' : ''}" data-tab="income">${PLANNING_COPY.income.tab}</button>
      <button class="report-tab ${currentTab === 'calendar' ? 'active' : ''}" data-tab="calendar">📅 Calendário</button>
    </div>
    <div style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;" id="rec-controls-wrap">
      <div style="flex:1 1 250px;position:relative">
        <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:14px;color:var(--text-muted);pointer-events:none">🔍</span>
        <input type="text" id="rec-search-input" class="search-control-input" placeholder="Procurar por nome, valor, conta ou tipo de gasto…">
      </div>
      <div style="display:flex;align-items:center;gap:6px">
        <span style="font-size:12px;color:var(--text-muted)">Ordem:</span>
        <select id="rec-sort-select" class="search-control-select">
          <option value="manual" ${State.currentSort === 'manual' ? 'selected' : ''}>👆 Do meu jeito</option>
          <option value="newest" ${State.currentSort === 'newest' ? 'selected' : ''}>📅 Mais recentes</option>
          <option value="oldest" ${State.currentSort === 'oldest' ? 'selected' : ''}>📅 Mais antigos</option>
          <option value="highest" ${State.currentSort === 'highest' ? 'selected' : ''}>📈 Maior valor</option>
          <option value="lowest" ${State.currentSort === 'lowest' ? 'selected' : ''}>📉 Menor valor</option>
        </select>
      </div>
      <div id="rec-period-wrap-main" style="margin-left:auto"></div>
    </div>
    <div id="rec-content"></div>
  `;

  document.getElementById('rec-period-wrap-main').appendChild(buildPeriodSelector(() => renderRecurring()));

  document.getElementById('rec-sort-select').onchange = (e) => {
    State.currentSort = e.target.value;
    loadPlanningTab(State.currentRecurringTab, accounts, categories);
  };
  document.getElementById('btn-scan-nfce-planning').onclick = () => openNFCeScannerModal();
  document.getElementById('btn-new-avulso').onclick = () => openAvulsoModal(accounts, categories, null, State.currentRecurringTab === 'income' ? 'income' : 'expense');
  document.getElementById('btn-new-recurring').onclick = () => openRecurringModal(null, accounts, categories, State.currentRecurringTab === 'income' ? 'income' : 'expense');

  const tabs = document.querySelectorAll('#rec-tabs .report-tab');
  tabs.forEach(btn => {
    btn.onclick = () => {
      tabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      State.currentRecurringTab = btn.dataset.tab;
      document.getElementById('btn-new-recurring').textContent = (PLANNING_COPY[btn.dataset.tab] || PLANNING_COPY.expense).addFixed;
      loadPlanningTab(State.currentRecurringTab, accounts, categories);
    };
  });

  await loadPlanningTab(currentTab, accounts, categories);
}

async function loadPlanningTab(tab, accounts, categories) {
  const content = document.getElementById('rec-content');
  const controlsWrap = document.getElementById('rec-controls-wrap');
  const searchBox = controlsWrap?.querySelector('#rec-search-input')?.parentElement;
  const sortBox = controlsWrap?.querySelector('#rec-sort-select')?.parentElement;

  if (tab === 'calendar') {
    if (searchBox) searchBox.style.display = 'none';
    if (sortBox) sortBox.style.display = 'none';
    await renderPlanningCalendarTab(content, accounts, categories);
    return;
  }
  if (searchBox) searchBox.style.display = '';
  if (sortBox) sortBox.style.display = '';
  const copy = PLANNING_COPY[tab] || PLANNING_COPY.expense;
  content.innerHTML = `
    <div id="ps-summary-container"></div>
    ${tab === 'expense' ? '<div id="invoices-container" style="margin-bottom:24px"></div>' : ''}
    ${planningSectionTitle('📌', copy.fixed, copy.fixedHint)}
    <div id="fixed-container"></div>
    ${planningSectionTitle('📝', copy.variable, copy.variableHint)}
    <div id="variable-container"></div>
  `;

  const period = { userId: State.user.id, month: State.currentMonth, year: State.currentYear };
  const [items, monthlyTxs, allAvulsos, invoices] = await Promise.all([
    window.api.recurring.getAll(State.user.id, tab, State.currentMonth, State.currentYear),
    window.api.recurring.getMonthly(period),
    window.api.transactions.getAll({ ...period, avulsoOnly: true }),
    tab === 'expense' ? window.api.invoices.getMonthly(period).catch(e => { console.error(e); return []; }) : []
  ]);

  const avulsos = allAvulsos.filter(t => t.type === tab);
  renderPlanningMonthSummary(document.getElementById('ps-summary-container'), tab,
    (monthlyTxs || []).filter(t => items.some(i => i.id === t.recurring_item_id)), avulsos);

  const searchInput = document.getElementById('rec-search-input');
  const renderLists = () => {
    const q = (searchInput?.value || '').toLowerCase().trim();
    const visibleItems = items.filter(item => {
      const tx = monthlyTxs.find(t => t.recurring_item_id === item.id);
      return matchesEntrySearch(q, tx ? tx.description : item.name, item);
    });
    const visibleAvulsos = avulsos.filter(t => matchesEntrySearch(q, t.description, t));
    sortEntries(visibleItems, (a, b) => a.due_day - b.due_day);
    sortEntries(visibleAvulsos, (a, b) => a.date.localeCompare(b.date));

    if (tab === 'expense') {
      renderInvoicesList(document.getElementById('invoices-container'), invoices, accounts);
    }
    renderRecurringList(document.getElementById('fixed-container'), visibleItems, monthlyTxs, tab, accounts, categories);
    renderAvulsosList(document.getElementById('variable-container'), visibleAvulsos, accounts, categories, tab);

    bindPlanningEmptyCtas(document.getElementById('rec-content'));
    setupDragAndDrop(document.getElementById('recurring-list'), window.api.recurring);
    setupDragAndDrop(document.getElementById('avulso-list'), window.api.transactions);

    if (tab === 'expense' && State.highlightCardId) {
      applyTransactionCardHighlight();
    }
  };

  if (searchInput) searchInput.oninput = renderLists;
  renderLists();
}

function matchesEntrySearch(q, name, row) {
  return !q || [name, String(row.amount), fmt.currency(row.amount), row.account_name, row.category_name]
    .some(text => (text || '').toLowerCase().includes(q));
}

/** Ordena a lista conforme State.currentSort; `byAge` compara do mais antigo para o mais recente. */
function sortEntries(list, byAge) {
  const comparators = {
    newest: (a, b) => byAge(b, a),
    oldest: byAge,
    highest: (a, b) => b.amount - a.amount,
    lowest: (a, b) => a.amount - b.amount,
  };
  const compare = comparators[State.currentSort];
  if (compare) list.sort(compare);
}

/** Arrastar para reordenar; `api` é o domínio (recurring ou transactions) que grava as posições. */
function setupDragAndDrop(container, api) {
  if (!container) return;

  container.querySelectorAll('.transaction-item').forEach(item => {
    item.addEventListener('dragstart', (e) => {
      e.dataTransfer.effectAllowed = 'move';
      item.classList.add('dragging');
    });

    item.addEventListener('dragend', async () => {
      item.classList.remove('dragging');
      const positions = [...container.querySelectorAll('.transaction-item')]
        .map((el, position) => ({ id: parseInt(el.dataset.id), position }));
      try {
        await api.updatePositions(State.user.id, positions);
      } catch (err) {
        console.error('Erro ao salvar nova ordenação:', err);
        toast('Não deu para salvar a ordem', 'error');
      }
    });
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    const draggingItem = container.querySelector('.dragging');
    if (!draggingItem) return;

    const siblings = [...container.querySelectorAll('.transaction-item:not(.dragging)')];
    const nextSibling = siblings.find(sibling => {
      const rect = sibling.getBoundingClientRect();
      return e.clientY <= rect.top + rect.height / 2;
    });
    container.insertBefore(draggingItem, nextSibling);
  });
}

function renderRecurringList(container, items, monthlyTxs, type, accounts, categories) {
  if (items.length === 0) {
    const copy = PLANNING_COPY[type] || PLANNING_COPY.expense;
    container.innerHTML = planningEmptyState(copy.fixedEmpty, copy.fixedCta, 'btn-new-recurring');
    return;
  }

  container.innerHTML = `
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <span style="font-size:12px;color:var(--text-muted);margin-left:auto">${items.length} ${items.length === 1 ? 'conta' : 'contas'}</span>
    </div>
    <div class="recurring-list" id="recurring-list"></div>`;

  const list = document.getElementById('recurring-list');
  const findPair = itemId => ({
    item: items.find(i => i.id === itemId),
    tx: monthlyTxs.find(t => t.recurring_item_id === itemId),
  });

  list.innerHTML = items.map(item => recurringRowHtml(item, findPair(item.id).tx, type)).join('');

  onEntryButton(list, '.rec-pix', (targetId) => {
    const tx = monthlyTxs.find(t => t.id == targetId || t.recurring_item_id == targetId);
    if (tx) openPixPaymentModal(tx, () => renderRecurring());
  });
  onEntryButton(list, '.rec-toggle-paid', txId => toggleEntryPaid(monthlyTxs.find(t => t.id == txId), txId));
  onEntryButton(list, '.rec-priority', async (itemId) => {
    await window.api.recurring.togglePriority(itemId);
    renderRecurring();
  });
  onEntryButton(list, '.rec-edit', (itemId) => {
    const { item, tx } = findPair(itemId);
    askEditRecurring(item, tx, accounts, categories, type);
  });
  onEntryButton(list, '.rec-delete', (itemId) => {
    const { item, tx } = findPair(itemId);
    askDeleteRecurring(item, tx);
  });

  // Clique na linha abre os detalhes
  list.querySelectorAll('.recurring-item').forEach(row => {
    row.onclick = (e) => {
      if (e.target.closest('.transaction-check-btn, .rec-pix, .rec-priority, .rec-edit, .rec-delete')) return;
      const { item, tx } = findPair(parseInt(row.dataset.id));
      openTransactionDetailsModal({ tx, item, accounts, categories, type, onUpdate: () => renderRecurring() });
    };
  });
}

/** Linha de uma conta fixa. `tx` é o lançamento dela no mês, se já foi gerado. */
function recurringRowHtml(item, tx, type) {
  const isPaid = !!tx?.is_paid;
  const canEdit = canEditEntry(item);

  // Vencimento no mês exibido na tela, não no mês do lançamento
  const lastDay = new Date(State.currentYear, State.currentMonth, 0).getDate();
  const dueDate = new Date(State.currentYear, State.currentMonth - 1, Math.min(item.due_day, lastDay));
  const dueStr = tx ? tx.date.split(' ')[0] : `${fmt.monthDb(State.currentYear, State.currentMonth)}-${String(item.due_day).padStart(2, '0')}`;

  const situation = entrySituation(tx, {
    isPaid, dueStr, dueDate,
    baseAmount: tx ? tx.amount : item.amount,
    // A regra gravada no lançamento do mês vale mais que a do cadastro
    interestRule: {
      interest_rate: tx?.interest_rate !== undefined ? tx.interest_rate : item.interest_rate,
      interest_type: tx?.interest_type || item.interest_type,
      penalty_fixed_rate: tx?.penalty_fixed_rate !== undefined ? tx.penalty_fixed_rate : item.penalty_fixed_rate,
    },
  });
  const statusBadge = entryStatusBadge(situation, {
    paidLabel: type === 'income' ? '✓ Recebido' : '✓ Pago',
    cardBadge: isCardEntry(item) && cardInvoiceBadge(dueStr, item.account_id, 'parcela'),
    pendingLabel: `Dia ${H(item.due_day)}`,
  });

  return `
    <div class="transaction-item recurring-item ${isPaid ? 'recurring-paid' : ''} ${item.is_priority ? 'recurring-priority' : ''}" data-id="${item.id}" data-account-id="${H(item.account_id || '')}" data-account-name="${H((item.account_name || '').toLowerCase())}" data-invoice-id="${H(tx?.invoice_id || '')}" draggable="${State.currentSort === 'manual' ? 'true' : 'false'}">
      ${tx
        ? entryCheckButton({ canEdit, isPaid, type, cssClass: 'rec-toggle-paid', idAttr: `data-tx-id="${tx.id}"` })
        : '<button class="transaction-check-btn disabled" title="Indisponível" disabled></button>'}
      <div class="transaction-category-icon" style="background:${H(item.color)}22;font-size:20px">${H(item.icon || item.cat_icon || '📋')}</div>
      <div class="transaction-info">
        <div class="transaction-desc" style="display:flex;align-items:center;gap:6px">
          ${item.is_priority ? '<span title="Importante" style="font-size:14px">⭐</span>' : ''}
          ${H(tx ? tx.description : item.name)}
          ${competenceTag(tx)}
          ${canEdit ? '' : ENTRY_LOCK_ICON}
        </div>
        <div class="transaction-meta">
          ${item.category_name ? `${H(item.cat_icon || '')} ${H(item.category_name)} • ` : ''}
          ${entryAccountLabel(item)} • Todo dia ${H(item.due_day)}
        </div>
      </div>
      ${entryAmountColumn(situation, type, statusBadge)}
      <div class="transaction-actions">
        ${hasPixCode(tx) || hasPixCode(item) ? entryPixButton('rec-pix', tx ? tx.id : item.id) : ''}
        ${canEdit ? `
          <button class="btn btn-ghost btn-sm btn-icon rec-priority" data-id="${item.id}" title="${item.is_priority ? 'Tirar dos importantes' : 'Marcar como importante'}">${item.is_priority ? '★' : '☆'}</button>
          <button class="btn btn-ghost btn-sm btn-icon rec-edit" data-id="${item.id}" title="Editar">✏️</button>
          <button class="btn btn-danger btn-sm btn-icon rec-delete" data-id="${item.id}" title="Excluir">🗑</button>
        ` : ENTRY_LOCK_LABEL}
      </div>
    </div>`;
}

function renderAvulsosList(container, txs, accounts, categories, tabType) {
  container.innerHTML = `
    <div style="margin-bottom:8px;display:flex;align-items:center;gap:8px">
      <span style="font-size:12px;color:var(--text-muted);margin-left:auto">${txs.length} ${txs.length === 1 ? 'lançamento' : 'lançamentos'}</span>
    </div>
    <div class="transactions-list" id="avulso-list"></div>`;

  const list = document.getElementById('avulso-list');
  if (txs.length === 0) {
    const copy = PLANNING_COPY[tabType] || PLANNING_COPY.expense;
    list.innerHTML = planningEmptyState(copy.variableEmpty, copy.variableCta, 'btn-new-avulso');
    return;
  }
  list.innerHTML = txs.map(avulsoRowHtml).join('');

  const findTx = txId => txs.find(t => t.id == txId);
  onEntryButton(list, '.avl-pix', (txId) => {
    const tx = findTx(txId);
    if (tx) openPixPaymentModal(tx, () => renderRecurring());
  });
  onEntryButton(list, '.avl-toggle', txId => toggleEntryPaid(findTx(txId), txId));
  onEntryButton(list, '.avl-edit', txId => openAvulsoModal(accounts, categories, findTx(txId)));
  onEntryButton(list, '.avl-delete', txId => confirmDeleteAvulso(findTx(txId), txId));

  // Clique na linha abre os detalhes
  list.querySelectorAll('.transaction-item').forEach(row => {
    row.onclick = (e) => {
      if (e.target.closest('.transaction-check-btn, .avl-pix, .avl-edit, .avl-delete')) return;
      const tx = findTx(parseInt(row.dataset.id));
      if (tx) openTransactionDetailsModal({ tx, item: null, accounts, categories, type: tx.type, onUpdate: () => renderRecurring() });
    };
  });
}

function avulsoRowHtml(t) {
  const isPaid = t.is_paid === 1;
  const canEdit = canEditEntry(t);
  const dueStr = t.date ? t.date.split(' ')[0] : null;
  const [y, m, d] = (dueStr || '').split('-').map(Number);

  const situation = entrySituation(t, {
    isPaid, dueStr,
    dueDate: dueStr ? new Date(y, m - 1, d) : null,
    baseAmount: t.amount,
    interestRule: t,
  });
  const statusBadge = entryStatusBadge(situation, {
    paidLabel: `✓ ${t.type === 'income' ? 'Recebido' : 'Pago'}${situation.payStr ? ` (${fmt.date(situation.payStr)})` : ''}`,
    cardBadge: t.type === 'expense' && State.planningCards?.has(t.account_id) && cardInvoiceBadge(t.date, t.account_id, 'compra'),
    pendingLabel: t.type === 'income' ? 'A receber' : 'Falta pagar',
  });
  const nextBusinessDay = !isPaid && isWeekendOrHoliday(t.date) ? fmt.date(getNextBusinessDay(t.date)) : null;

  return `
    <div class="transaction-item" data-id="${t.id}" data-account-id="${H(t.account_id || '')}" data-account-name="${H((t.account_name || '').toLowerCase())}" data-invoice-id="${H(t.invoice_id || '')}" draggable="${State.currentSort === 'manual' ? 'true' : 'false'}">
      ${entryCheckButton({ canEdit, isPaid, type: t.type, cssClass: 'avl-toggle', idAttr: `data-id="${t.id}"` })}
      <div class="transaction-category-icon" style="background:${t.category_color ? H(t.category_color) + '22' : 'var(--bg-raised)'}">
        ${H(t.category_icon || (t.type === 'income' ? '💰' : '📋'))}
      </div>
      <div class="transaction-info">
        <div class="transaction-desc" style="display:flex;align-items:center;gap:6px">
          ${H(t.description || 'Sem descrição')}
          ${competenceTag(t)}
          ${canEdit ? '' : ENTRY_LOCK_ICON}
        </div>
        <div class="transaction-meta">${H(fmt.date(t.date))}${nextBusinessDay && !State.planningCards?.has(t.account_id) ? ` <span style="font-size:12px;color:var(--info);font-weight:600" title="Cai em fim de semana ou feriado. Dá para pagar sem juros até ${nextBusinessDay}">📅 Pague até ${nextBusinessDay}</span>` : ''} • ${entryAccountLabel(t)} ${t.category_name ? `• ${H(t.category_name)}` : ''}</div>
      </div>
      ${entryAmountColumn(situation, t.type, statusBadge)}
      <div class="transaction-actions">
        ${hasPixCode(t) ? entryPixButton('avl-pix', t.id) : ''}
        ${canEdit ? `
          <button class="btn btn-ghost btn-sm btn-icon avl-edit" data-id="${t.id}" title="Editar">✏️</button>
          <button class="btn btn-danger btn-sm btn-icon avl-delete" data-id="${t.id}" title="Excluir">🗑</button>
        ` : ENTRY_LOCK_LABEL}
      </div>
    </div>`;
}
