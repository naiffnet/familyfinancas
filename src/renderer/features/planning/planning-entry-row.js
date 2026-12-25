/**
 * src/renderer/features/planning/planning-entry-row.js
 * Situação de um lançamento (pago, atrasado, a vencer) e os pedaços de linha
 * que as listas de contas fixas e de gastos do dia a dia têm em comum.
 */

/** A conta do lançamento é um cartão de crédito? */
function isCardEntry(row) {
  return row.account_type === 'credit' || !!State.planningCards?.has(row.account_id);
}

/** Selo de compra no cartão: diz em qual fatura ela cai quando não é a do mês exibido. */
function cardInvoiceBadge(dateStr, accountId, noun) {
  const card = State.planningCards?.get(accountId);
  const ref = card ? getCardInvoiceRef(dateStr, card.closing_day, card.due_day) : null;
  const other = ref && (ref.month !== Number(State.currentMonth) || ref.year !== Number(State.currentYear));
  const label = other ? `Na fatura de ${fmt.monthName(ref.month).toLowerCase()}` : 'Na fatura';
  const title = other
    ? `Esta ${noun} entra na fatura que vence em ${fmt.date(ref.dueDate)}`
    : `Esta ${noun} é paga junto com a fatura do cartão`;
  return `<span class="transaction-status status-pending" title="${H(title)}">💳 ${H(label)}</span>`;
}

/**
 * Prazo, valores e juros projetados. `tx` pode faltar (conta fixa ainda sem lançamento no mês).
 * `dueDate` conta os dias que faltam; `dueStr` é comparado com o pagamento e base dos juros.
 */
function entrySituation(tx, { isPaid, dueStr, dueDate, baseAmount, interestRule }) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysLeft = dueDate ? Math.ceil((dueDate.getTime() - today.getTime()) / 86400000) : null;
  const payStr = tx?.payment_date ? tx.payment_date.split(' ')[0] : null;
  const penalty = tx?.penalty_amount || 0;
  const discount = tx?.discount_amount || 0;
  const isOverdue = !isPaid && daysLeft !== null && daysLeft < 0;
  const comparable = isPaid && payStr && dueStr;

  return {
    isPaid, daysLeft, payStr, penalty, discount, baseAmount, isOverdue,
    isAlert: !isPaid && daysLeft !== null && daysLeft >= 0 && daysLeft <= (State.settings?.alert_days_before || 3),
    isEarlyPaid: comparable && payStr < dueStr,
    isLatePaid: comparable && payStr > dueStr,
    netAmount: baseAmount + penalty - discount,
    projection: isOverdue ? calculateProjectedInterest(baseAmount, dueStr, fmt.todayUtc(), interestRule) : null,
  };
}

/** Selo de situação. `cardBadge` (se houver) substitui os avisos de vencimento: cartão vence na fatura. */
function entryStatusBadge(s, { paidLabel, cardBadge, pendingLabel }) {
  if (s.isPaid) {
    const paidOn = fmt.date(s.payStr);
    if (s.isEarlyPaid && s.discount > 0) {
      return `<span class="transaction-status status-paid-discount" title="Valor da conta: ${fmt.currency(s.baseAmount)}. Desconto: ${fmt.currency(s.discount)}. Você pagou: ${fmt.currency(s.netAmount)}">🏷️ Pago antes, com desconto (${paidOn})</span>`;
    }
    if (s.isEarlyPaid) {
      return `<span class="transaction-status status-paid-early" title="Pago antes do vencimento">✓ Pago antes (${paidOn})</span>`;
    }
    if (s.isLatePaid && s.penalty > 0) {
      return `<span class="transaction-status status-paid-penalty" title="Valor da conta: ${fmt.currency(s.baseAmount)}. Juros e multa: ${fmt.currency(s.penalty)}. Você pagou: ${fmt.currency(s.netAmount)}">⚠️ Pago atrasado, com juros (${paidOn})</span>`;
    }
    if (s.isLatePaid) {
      return `<span class="transaction-status status-paid-late" title="Pago depois do vencimento">⚠️ Pago atrasado (${paidOn})</span>`;
    }
    return `<span class="transaction-status status-paid">${paidLabel}</span>`;
  }
  if (cardBadge) return cardBadge;
  if (s.isOverdue) {
    const daysLate = Math.abs(s.daysLeft);
    const interest = s.projection.penaltyAmount > 0 ? `. Juros até hoje, mais ou menos: ${fmt.currency(s.projection.penaltyAmount)}` : '';
    return `<span class="transaction-status" style="background:#7f1d1d;color:#f87171" title="${daysLate} ${daysLate === 1 ? 'dia' : 'dias'} de atraso${interest}">⚠️ Atrasado ${daysLate} ${daysLate === 1 ? 'dia' : 'dias'}</span>`;
  }
  if (s.isAlert) return `<span class="transaction-status" style="background:var(--warning-dim);color:var(--warning)">🚨 ${s.daysLeft === 0 ? 'Vence hoje' : s.daysLeft === 1 ? 'Vence amanhã' : `Vence em ${s.daysLeft} dias`}</span>`;
  return `<span class="transaction-status status-pending">⏳ ${pendingLabel}</span>`;
}

/** Botão ✓ da linha; sem permissão vira cadeado. */
function entryCheckButton({ canEdit, isPaid, type, cssClass, idAttr }) {
  if (!canEdit) {
    return `
      <button class="transaction-check-btn locked ${isPaid ? 'checked' : ''}" title="Você só pode ver" disabled>
        ${isPaid ? '✓' : '🔒'}
      </button>`;
  }
  const status = type === 'income' ? 'recebida' : 'paga';
  return `
    <button class="transaction-check-btn ${cssClass} ${isPaid ? 'checked' : ''}" ${idAttr} title="Marcar como ${isPaid ? 'não ' : ''}${status}">
      ${isPaid ? '✓' : ''}
    </button>`;
}

function competenceTag(tx) {
  return tx?.competence_date
    ? `<span style="font-size:12px;padding:1px 6px;border-radius:10px;background:var(--bg-raised);color:var(--text-muted);border:1px solid var(--border);font-weight:600;margin-left:4px" title="Mês a que esta conta se refere">Conta de ${H(fmtCompetence(tx.competence_date))}</span>`
    : '';
}

function entryAccountLabel(row) {
  return isCardEntry(row)
    ? `<span style="font-size:12px;padding:1px 6px;border-radius:6px;background:rgba(236,72,153,0.15);color:#ec4899;border:1px solid rgba(236,72,153,0.3);font-weight:600">💳 ${H(row.account_name)}</span>`
    : H(row.account_name || '—');
}

function entryPixButton(cssClass, id) {
  return `<button class="btn btn-secondary btn-sm ${cssClass}" data-id="${id}" title="Pagar com PIX (QR Code)" style="background:rgba(6,182,212,0.14);color:#38bdf8;border-color:rgba(6,182,212,0.4);font-size:12px;padding:2px 7px;border-radius:6px;font-weight:700">⚡ PIX</button>`;
}

const ENTRY_LOCK_ICON = '<span title="Você só pode ver" style="font-size: 12px; opacity: 0.7;">🔒</span>';
const ENTRY_LOCK_LABEL = '<span title="Você só pode ver" style="font-size:12px;opacity:0.6;margin-right:8px">🔒 Só ver</span>';

/** Coluna da direita: valor, valor atualizado (se atrasado), base com juros/desconto (se pago) e selo. */
function entryAmountColumn(s, type, statusBadge) {
  const isIncome = type === 'income';
  return `
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
      <div class="transaction-amount ${isIncome ? 'income' : 'expense'}">${isIncome ? '+' : '-'}${fmt.currency(s.isPaid ? s.netAmount : s.baseAmount)}</div>
      ${s.projection?.penaltyAmount > 0 ? `
        <div style="font-size:12px;font-weight:700;color:#f59e0b;margin-top:-2px" title="Com ${fmt.currency(s.projection.penaltyAmount)} de juros e multa até hoje">
          Hoje, com juros: ${fmt.currency(s.projection.projectedAmount)}
        </div>
      ` : ''}
      ${s.isPaid && (s.penalty > 0 || s.discount > 0) ? `
        <div style="font-size:12px;color:var(--text-muted);margin-top:-2px">
          Era ${fmt.currency(s.baseAmount)} • ${s.penalty > 0 ? `Juros: +${fmt.currency(s.penalty)}` : `Desconto: -${fmt.currency(s.discount)}`}
        </div>
      ` : ''}
      ${statusBadge}
    </div>`;
}

/** Liga um botão de cada linha sem disparar o clique da própria linha (que abre os detalhes). */
function onEntryButton(list, selector, handler) {
  list.querySelectorAll(selector).forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      return handler(parseInt(btn.dataset.id || btn.dataset.txId));
    };
  });
}

/** Desfaz o pagamento na hora; para pagar, pede a data antes. */
async function toggleEntryPaid(tx, txId) {
  if (tx?.is_paid) {
    await window.api.transactions.togglePaid(txId);
    toast('Marcado como não pago');
    renderRecurring();
  } else {
    openPaymentDateModal(txId, tx ? tx.date : null, () => renderRecurring());
  }
}
