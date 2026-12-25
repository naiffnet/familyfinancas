/**
 * src/renderer/features/planning/planning-invoices.js
 * Cartões das faturas do mês e o destaque dos lançamentos que compõem uma fatura ou conta.
 */

/** Liga/desliga o destaque da fatura clicada e repinta os cartões e os lançamentos. */
function toggleInvoiceHighlight(cardId, cardColor, cardName, invoiceId) {
  if (State.highlightCardId === cardId || (invoiceId && State.highlightInvoiceId === invoiceId)) {
    State.highlightCardId = null;
    State.highlightCardColor = null;
    State.highlightCardName = null;
    State.highlightInvoiceId = null;
    toast(`Destaque de fatura desativado`);
  } else {
    State.highlightCardId = cardId || null;
    State.highlightCardColor = cardColor || '#3b82f6';
    State.highlightCardName = cardName || 'Cartão';
    State.highlightInvoiceId = invoiceId || null;
  }

  document.querySelectorAll('.invoice-card-item').forEach(cardEl => {
    const color = cardEl.dataset.bankColor || '#3b82f6';
    const isSelected = isInvoiceHighlighted(parseInt(cardEl.dataset.cardId), parseInt(cardEl.dataset.invoiceId));

    cardEl.classList.toggle('invoice-card-selected', isSelected);
    cardEl.style.background = `${color}${isSelected ? '25' : '15'}`;
    cardEl.style.borderColor = isSelected ? color : `${color}44`;
    cardEl.style.boxShadow = isSelected ? `0 0 22px ${color}55, inset 0 0 10px ${color}22` : 'none';
  });

  applyTransactionCardHighlight();
}

function isInvoiceHighlighted(cardId, invoiceId) {
  return !!((State.highlightCardId && State.highlightCardId === cardId)
    || (State.highlightInvoiceId && State.highlightInvoiceId === invoiceId));
}

function applyTransactionCardHighlight() {
  const cardId = State.highlightCardId;
  const invoiceId = State.highlightInvoiceId;
  const name = State.highlightCardName || 'Cartão';
  highlightTransactions({
    kind: 'card', accountId: cardId, invoiceId, name,
    color: State.highlightCardColor || '#3b82f6',
    pillText: `💳 ${name} • Composição da Fatura`,
    foundMsg: count => `✨ ${count} lançamento(s) do cartão ${name} destacado(s)`,
    emptyMsg: `Nenhum lançamento avulso ou fixo deste mês encontrado para o cartão ${name}.`,
  });
}

function applyTransactionAccountHighlight() {
  const name = State.highlightAccountName || 'Conta';
  highlightTransactions({
    kind: 'account', accountId: State.highlightAccountId, name,
    color: State.highlightAccountColor || '#10b981',
    pillText: `🏦 ${name} • Composição do Rendimento ✕`,
    foundMsg: count => `✨ ${count} provento(s) da conta ${name} destacado(s)`,
    emptyMsg: `Nenhum provento deste mês encontrado para a conta ${name}.`,
    onPillClick: () => {
      State.highlightAccountId = null;
      State.highlightAccountColor = null;
      State.highlightAccountName = null;
      applyTransactionAccountHighlight();
      toast('Destaque de conta desativado');
    },
  });
}

/**
 * Destaca os lançamentos da conta, da fatura ou de nome parecido e esmaece os demais.
 * `kind` ('card' | 'account') define as classes CSS usadas.
 */
function highlightTransactions({ kind, accountId, invoiceId, name, color, pillText, foundMsg, emptyMsg, onPillClick }) {
  const cleanName = name.toLowerCase().trim();
  let firstMatchedEl = null;
  let matchCount = 0;

  document.querySelectorAll('#fixed-container .transaction-item, #variable-container .transaction-item').forEach(itemEl => {
    itemEl.classList.remove(`${kind}-highlight-active`, 'card-highlight-dimmed');
    for (const prop of ['border', 'border-color', 'border-left', 'background', 'box-shadow', 'transform']) {
      itemEl.style.removeProperty(prop);
    }
    itemEl.querySelector(`.${kind}-highlight-pill`)?.remove();

    if (!accountId && !invoiceId && !cleanName) return;

    const itemName = (itemEl.dataset.accountName || '').toLowerCase().trim();
    const isMatch = (accountId && parseInt(itemEl.dataset.accountId) === accountId)
      || (invoiceId && parseInt(itemEl.dataset.invoiceId) === invoiceId)
      || (cleanName && itemName && (cleanName.includes(itemName) || itemName.includes(cleanName)));
    if (!isMatch) {
      itemEl.classList.add('card-highlight-dimmed');
      return;
    }

    matchCount++;
    if (!firstMatchedEl) firstMatchedEl = itemEl;

    itemEl.classList.add(`${kind}-highlight-active`);
    itemEl.style.setProperty('border', `2px solid ${color}`, 'important');
    itemEl.style.setProperty('border-left', `8px solid ${color}`, 'important');
    itemEl.style.setProperty('background', `${color}18`, 'important');
    itemEl.style.setProperty('box-shadow', `0 4px 20px ${color}48`, 'important');
    itemEl.style.setProperty('transform', 'translateX(6px)', 'important');

    const descEl = itemEl.querySelector('.transaction-desc');
    if (!descEl) return;
    const pill = document.createElement('span');
    pill.className = `${kind}-highlight-pill`;
    pill.style.cssText = `font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 12px; background: ${color}; color: #ffffff; margin-left: 6px; display: inline-flex; align-items: center; gap: 4px; box-shadow: 0 2px 6px ${color}66; animation: popIn 0.3s ease;`;
    pill.textContent = pillText;
    if (onPillClick) {
      pill.style.cursor = 'pointer';
      pill.title = 'Clique para desmarcar o destaque';
      pill.onclick = (e) => { e.stopPropagation(); onPillClick(); };
    }
    descEl.appendChild(pill);
  });

  if (!accountId && !invoiceId) return;
  if (firstMatchedEl) {
    firstMatchedEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(foundMsg(matchCount));
  } else {
    toast(emptyMsg);
  }
}

function renderInvoicesList(container, invoices, accounts) {
  if (!container) return;
  if (!Array.isArray(invoices) || invoices.length === 0) {
    container.innerHTML = '';
    return;
  }

  const sumNet = list => list.reduce((sum, i) => sum + (i.amount || 0) + (i.penalty_amount || 0) - (i.discount_amount || 0), 0);
  const paidInvoices = invoices.filter(i => i.is_paid);
  const openInvoices = invoices.filter(i => !i.is_paid);

  container.innerHTML = `
    <div class="invoices-section-wrap" style="margin-top: 20px; margin-bottom: 24px;">
      <!-- Título e totais -->
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
        <div style="font-size: 15.5px; font-weight: 800; color: var(--text-primary); display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 20px;">💳</span> Faturas dos cartões
          <span style="font-size: 11.5px; font-weight: 600; color: var(--text-muted); background: var(--bg-surface); padding: 3px 9px; border-radius: 12px; border: 1px solid var(--border);">
            ${invoices.length} ${invoices.length === 1 ? 'cartão' : 'cartões'} • ${MONTHS[State.currentMonth - 1] || ''}/${State.currentYear}
          </span>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 6px; background: var(--bg-surface); border: 1px solid var(--border); padding: 5px 12px; border-radius: 8px; font-size: 11.5px; box-shadow: 0 1px 4px rgba(0,0,0,0.03);">
            <span style="color: var(--text-muted);">Total Geral:</span>
            <strong style="color: var(--text-primary); font-weight: 800;">${fmt.currency(sumNet(invoices))}</strong>
          </div>
          <div style="display: flex; align-items: center; gap: 6px; background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); padding: 5px 12px; border-radius: 8px; font-size: 11.5px;">
            <span style="color: #10b981; font-weight: 700;">✓ Pago (${paidInvoices.length}):</span>
            <strong style="color: #10b981; font-weight: 800;">${fmt.currency(sumNet(paidInvoices))}</strong>
          </div>
          ${openInvoices.length > 0 ? `
          <div style="display: flex; align-items: center; gap: 6px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.25); padding: 5px 12px; border-radius: 8px; font-size: 11.5px;">
            <span style="color: #f59e0b; font-weight: 700;">⏳ Aberto (${openInvoices.length}):</span>
            <strong style="color: #f87171; font-weight: 800;">${fmt.currency(sumNet(openInvoices))}</strong>
          </div>` : ''}
        </div>
      </div>

      <div class="invoices-list" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 14px;">
        ${invoices.map(invoiceCardHtml).join('')}
      </div>
    </div>
  `;

  const toggleHighlight = ({ dataset }) =>
    toggleInvoiceHighlight(parseInt(dataset.cardId), dataset.bankColor, dataset.cardName, parseInt(dataset.invoiceId));

  container.querySelectorAll('.invoice-card-item').forEach(cardEl => {
    cardEl.onclick = (e) => {
      if (e.target.closest('.pay-invoice-btn, .renegotiate-invoice-btn, .reopen-invoice-btn, .invoice-highlight-btn, .advance-invoice-btn')) return;
      toggleHighlight(cardEl);
    };
  });

  const onButton = (selector, handler) => container.querySelectorAll(selector).forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      handler(btn);
    };
  });
  const onInvoice = (selector, handler) => onButton(selector, btn => {
    const inv = invoices.find(i => i.id === parseInt(btn.dataset.id));
    if (inv) handler(inv, btn);
  });

  onButton('.invoice-highlight-btn', btn => toggleHighlight(btn.closest('.invoice-card-item')));
  onInvoice('.advance-invoice-btn', (inv, btn) => openAdvanceInstallmentsModal(parseInt(btn.dataset.cardId), inv));
  onInvoice('.pay-invoice-btn', inv => openPayInvoiceModal(inv, accounts));
  onInvoice('.renegotiate-invoice-btn', inv => openRenegotiateInvoiceModal(inv, accounts));
  onInvoice('.reopen-invoice-btn', inv => confirmReopenInvoice(inv));
}

function invoiceCardHtml(inv) {
  const b = BANKS[inv.bank] || BANKS.outro;
  const netAmount = inv.amount + (inv.penalty_amount || 0) - (inv.discount_amount || 0);
  const userColor = H(inv.user_avatar_color || '#10b981');
  const userBadge = inv.user_name ? `<span class="profile-badge" style="background:${userColor}18;color:${userColor};border:1px solid ${userColor}33;padding:2px 7px;border-radius:10px;font-size:10.5px;font-weight:700">${H(inv.user_name)}</span>` : '';
  const cardAccountId = inv.card_account_id || inv.card_id || inv.account_id;
  const isSelected = isInvoiceHighlighted(cardAccountId, inv.id);
  const isOverdue = !inv.is_paid && inv.due_date && inv.due_date < fmt.todayUtc();

  return `
    <div class="invoice-card-item ${isSelected ? 'invoice-card-selected' : ''}"
         data-card-id="${H(cardAccountId || '')}"
         data-invoice-id="${H(inv.id || '')}"
         data-bank-color="${b.color}"
         data-card-name="${H(inv.card_name)}"
         style="--card-bank-color: ${b.color};">

      <div class="invoice-card-top-bar" style="background: linear-gradient(90deg, ${b.color}, ${b.color}88);"></div>

      <div class="invoice-card-header">
        <div class="invoice-bank-logo-wrap" style="background: ${b.color}18; border: 1px solid ${b.color}44;">
          ${bankLogo(inv.bank, 36)}
        </div>
        <div class="invoice-card-info">
          <div class="invoice-card-title">
            <span class="invoice-card-name">${H(String(inv.card_name || '').toUpperCase())}</span>
            <span class="invoice-ref-tag">Ref: ${H(String(inv.month).padStart(2,'0'))}/${H(inv.year)}</span>
            ${userBadge}
          </div>
          <div class="invoice-card-meta">
            <span class="meta-chip">📅 Vence dia <strong>${H(inv.due_day)}</strong></span>
            <span class="meta-chip">🔒 Fecha dia <strong>${H(inv.closing_day)}</strong></span>
          </div>
        </div>
      </div>

      <div class="invoice-card-middle">
        <div class="invoice-card-amount-col">
          <div class="invoice-amount-label">Valor da fatura</div>
          <div class="invoice-card-amount">
            ${fmt.currency(netAmount)}
          </div>
        </div>

        <div class="invoice-card-status-wrap">
          ${inv.is_renegotiated ? `
            <span class="invoice-status-pill status-reneg">
              <span>🤝</span> Acordo / Parcelada
            </span>
          ` : inv.is_paid ? `
            <span class="invoice-status-pill status-paid" title="${inv.payment_account_name ? 'Conta: ' + H(inv.payment_account_name) : ''}">
              <span>✓</span> Quitada ${inv.payment_date ? 'em ' + H(fmt.date(inv.payment_date)) : ''}
            </span>
          ` : `
            <span class="invoice-status-pill status-pending ${isOverdue ? 'status-overdue' : ''}">
              <span>${isOverdue ? '⚠️' : '⏳'}</span> ${isOverdue ? 'Em Atraso' : 'Aberta'} • Vence ${H(fmt.date(inv.due_date))}
            </span>
          `}
        </div>
      </div>

      <div class="invoice-card-footer">
        <button type="button" class="btn invoice-highlight-btn ${isSelected ? 'btn-highlight-active' : ''}">
          ${isSelected ? '✨ Compras destacadas' : '🔍 Ver compras desta fatura'}
        </button>

        <div class="invoice-card-actions">
          ${!inv.is_paid ? `
            <button class="btn btn-sm advance-invoice-btn" data-id="${H(inv.id)}" data-card-id="${H(cardAccountId)}" style="background: rgba(139, 92, 246, 0.1); color: #c084fc; border: 1px solid rgba(139, 92, 246, 0.35); font-weight: 700; border-radius: 8px; padding: 6px 12px;" title="Antecipar parcelas futuras com desconto">
              ⚡ Antecipar
            </button>
            <button class="btn btn-sm renegotiate-invoice-btn" data-id="${H(inv.id)}" style="background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.35); font-weight: 700; border-radius: 8px; padding: 6px 12px;">
              🤝 Acordo
            </button>
            <button class="btn btn-sm btn-primary pay-invoice-btn" data-id="${H(inv.id)}" style="background:${b.color};border-color:${b.color}; color:#fff; font-weight: 700; border-radius: 8px; padding: 6px 14px; box-shadow: 0 2px 8px ${b.color}44;">
              💳 Pagar Fatura
            </button>
          ` : `
            <button class="btn btn-sm btn-secondary reopen-invoice-btn" data-id="${H(inv.id)}" title="Reabrir fatura e restaurar lançamentos para edição" style="font-size: 11.5px; border-radius: 8px; padding: 6px 12px;">
              ${inv.is_renegotiated ? '↩️ Desfazer Acordo' : '↩️ Desfazer Pagamento'}
            </button>
          `}
        </div>
      </div>
    </div>
  `;
}
