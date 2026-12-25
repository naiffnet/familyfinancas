/**
 * src/renderer/features/planning/transaction-details-modal.js
 * Pop-up com os detalhes de um lançamento e os botões Excluir, Editar e Pagar.
 */

/** `tx` é o lançamento do mês; `item`, a conta fixa de origem. Pode faltar um deles, não os dois. */
function openTransactionDetailsModal({ tx, item, accounts = [], categories = [], type = 'expense', onUpdate = null }) {
  const isPaid = !!tx?.is_paid;
  const isIncome = type === 'income';
  const description = tx?.description || item?.name || 'Lançamento';
  const baseAmount = (tx || item)?.amount || 0;
  const penalty = tx?.penalty_amount || 0;
  const discount = tx?.discount_amount || 0;
  const netAmount = baseAmount + (isPaid ? (penalty - discount) : 0);

  const txDate = tx ? tx.date : (item ? `${fmt.monthDb(State.currentYear, State.currentMonth)}-${String(item.due_day || 1).padStart(2, '0')}` : null);

  // O dado do mês vale mais que o do cadastro fixo
  const acc = accounts.find(a => a.id === (tx?.account_id || item?.account_id)) || {};
  const isCreditCard = acc.type === 'credit' || item?.account_type === 'credit';

  const cat = categories.find(c => c.id === (tx?.category_id || item?.category_id)) || {};
  const catName = cat.name || tx?.category_name || item?.category_name || 'Sem tipo';
  const catIcon = cat.icon || tx?.category_icon || item?.icon || (isIncome ? '💰' : '📋');
  const catColor = H(cat.color || item?.color || '#94a3b8');

  const userName = tx?.user_name || acc.user_name || item?.user_name || State.user.name;
  const userColor = tx?.user_avatar_color || acc.user_avatar_color || '#10b981';

  const notes = tx?.notes || item?.notes || '';
  const pixCode = tx?.pix_code || item?.pix_code || (notes.includes('000201') ? notes : null);

  const todayStr = fmt.todayUtc();
  const isOverdue = !isPaid && txDate && txDate < todayStr;
  const nextBusinessDay = txDate && isWeekendOrHoliday(txDate) ? getNextBusinessDay(txDate) : null;

  let natureLabel = 'Uma vez só';
  if (item) natureLabel = item.repeat_months > 0 ? `Em ${item.repeat_months} vezes` : 'Todo mês';

  // Mais restrita que canEditEntry: não libera o perfil 2 nem itens sem dono
  const canEdit = State.user.profile_type === 1 || State.permissions?.can_edit_all || tx?.user_id === State.user.id || item?.user_id === State.user.id;
  const disabledAttr = canEdit ? '' : 'disabled';

  const statusBadge = (cssClass, text) => `<span class="badge ${cssClass}" style="font-size: 12px; padding: 4px 10px; display: inline-flex; align-items: center; gap: 4px;">${text}</span>`;
  let statusBadgeHtml = statusBadge('badge-yellow', isIncome ? '⏳ A receber' : '⏳ Falta pagar');
  if (isPaid) statusBadgeHtml = statusBadge('badge-green', `✓ ${isIncome ? 'Recebido' : 'Pago'}${tx.payment_date ? ' em ' + H(fmt.date(tx.payment_date)) : ''}`);
  else if (isOverdue) statusBadgeHtml = statusBadge('badge-danger', '⚠️ Atrasado');

  const infoTile = (label, content) => `
    <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px;">
      <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-bottom: 4px;">${label}</div>
      ${content}
    </div>`;
  const inlineValue = content => `<div style="font-size: 13px; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 6px;">${content}</div>`;

  Modal.open(isIncome ? 'Detalhes da entrada' : 'Detalhes do gasto', `
    <div style="padding: 2px;">
      <!-- Cabeçalho: nome, situação e valor -->
      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 18px; margin-bottom: 16px; position: relative; overflow: hidden;">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 14px;">
          <div style="display: flex; align-items: center; gap: 12px; min-width: 0;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: ${catColor}22; border: 1px solid ${catColor}44; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0;">
              ${H(catIcon)}
            </div>
            <div style="min-width: 0;">
              <h3 style="font-size: 16px; font-weight: 800; color: var(--text-primary); margin: 0 0 4px 0; line-height: 1.3; word-break: break-word;">
                ${item?.is_priority ? '<span title="Importante" style="margin-right: 4px;">⭐</span>' : ''}${H(description)}
              </h3>
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span class="badge ${isIncome ? 'badge-green' : 'badge-red'}" style="font-size: 12px;">
                  ${isIncome ? 'Entrada' : 'Gasto'}
                </span>
                <span class="badge" style="font-size: 12px; background: rgba(255,255,255,0.06); color: var(--text-secondary); border: 1px solid var(--border);">
                  ${natureLabel}
                </span>
                ${statusBadgeHtml}
              </div>
            </div>
          </div>
        </div>

        <div style="padding-top: 12px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 10px;">
          <div>
            <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); letter-spacing: 0.05em; margin-bottom: 2px;">
              ${isPaid ? (isIncome ? 'Você recebeu' : 'Você pagou') : 'Valor'}
            </div>
            <div style="font-size: 26px; font-weight: 900; color: ${isIncome ? 'var(--accent-light)' : '#f87171'}; letter-spacing: -0.02em;">
              ${isIncome ? '+' : '-'}${fmt.currency(netAmount)}
            </div>
          </div>
          ${(penalty > 0 || discount > 0) && isPaid ? `
            <div style="text-align: right; font-size: 12px; color: var(--text-muted); background: rgba(255,255,255,0.02); padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border);">
              <div>Valor da conta: <strong>${fmt.currency(baseAmount)}</strong></div>
              ${penalty > 0 ? `<div style="color: #f87171;">Juros e multa: +${fmt.currency(penalty)}</div>` : ''}
              ${discount > 0 ? `<div style="color: var(--accent-light);">Desconto: -${fmt.currency(discount)}</div>` : ''}
            </div>
          ` : ''}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px;">
        ${infoTile(isIncome ? '📅 Data' : '📅 Vence em', `
          <div style="font-size: 13px; font-weight: 700; color: var(--text-primary);">${txDate ? H(fmt.date(txDate)) : '—'}</div>
          ${nextBusinessDay && !isPaid ? `
            <div style="font-size: 12px; color: #60a5fa; font-weight: 600; margin-top: 2px;">
              Pode pagar até ${fmt.date(nextBusinessDay)}, porque o dia ${Number(txDate.slice(8, 10))} é fim de semana ou feriado
            </div>
          ` : ''}
          ${tx?.competence_date ? `
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
              É de ${H(fmtCompetence(tx.competence_date))}
            </div>
          ` : ''}
        `)}
        ${infoTile('💳 Conta ou cartão', `
          ${inlineValue(`${isCreditCard ? '💳' : '🏦'} ${H(acc.name || 'Não informada')}`)}
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
            ${[acc.bank && (BANKS[acc.bank]?.name || acc.bank), ACCOUNT_TYPES[isCreditCard ? 'credit' : acc.type]].filter(Boolean).map(H).join(' • ')}
          </div>
        `)}
        ${infoTile(isIncome ? '📁 Tipo de entrada' : '📁 Tipo de gasto', inlineValue(`<span>${H(catIcon)}</span> ${H(catName)}`))}
        ${infoTile('👤 De quem é', inlineValue(`
          <span style="width: 8px; height: 8px; border-radius: 50%; background: ${H(userColor)}; display: inline-block;"></span>
          ${H(userName)}
        `))}
      </div>

      ${notes ? `
        <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 10px 12px; margin-bottom: 16px;">
          <div style="font-size: 12px; color: var(--text-muted); font-weight: 600; margin-bottom: 4px;">📝 Anotação</div>
          <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.5; word-break: break-word;">${H(notes)}</div>
        </div>
      ` : ''}

      ${pixCode ? `
        <div style="background: rgba(6,182,212,0.08); border: 1px solid rgba(6,182,212,0.3); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px;">
          <div style="min-width: 0; flex: 1;">
            <div style="font-size: 12px; font-weight: 700; color: #38bdf8; display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
              <span>⚡</span> Código PIX
            </div>
            <div style="font-size: 12px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: monospace;">
              ${H(pixCode)}
            </div>
          </div>
          <button class="btn btn-sm" id="tdm-btn-copy-pix" style="background: rgba(6,182,212,0.2); color: #38bdf8; border-color: rgba(6,182,212,0.5); font-size: 12px; font-weight: 700; flex-shrink: 0; padding: 4px 10px; border-radius: 6px;">
            📋 Copiar
          </button>
        </div>
      ` : ''}

      ${item && !disabledAttr ? `<button type="button" class="btn btn-secondary btn-sm" id="tdm-btn-priority" style="margin-bottom: 14px;">${item.is_priority ? '★ Tirar dos importantes' : '☆ Marcar como importante'}</button>` : ''}
      <div style="display: flex; gap: 10px; align-items: center; padding-top: 14px; border-top: 1px solid var(--border); flex-wrap: wrap;">
        <button type="button" class="btn btn-secondary" id="tdm-btn-delete" style="border-color: rgba(239,68,68,0.4); color: #f87171; font-weight: 700; display: flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${disabledAttr}>
          <span>🗑️</span> Excluir
        </button>
        <button type="button" class="btn btn-secondary" id="tdm-btn-edit" style="border-color: rgba(139,92,246,0.4); color: #c084fc; font-weight: 700; display: flex; align-items: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${disabledAttr}>
          <span>✏️</span> Editar
        </button>
        ${isPaid ? `
          <button type="button" class="btn btn-secondary" id="tdm-btn-pay" style="flex: 1 0 auto; min-width: 150px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 16px; border-radius: 8px; background: rgba(255,255,255,0.06);" ${disabledAttr}>
            <span>↩️</span> ${isIncome ? 'Marcar como não recebido' : 'Desfazer pagamento'}
          </button>
        ` : `
          <button type="button" class="btn btn-primary" id="tdm-btn-pay" style="flex: 1 0 auto; min-width: 150px; background: #10b981; border-color: #10b981; color: #fff; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 16px; border-radius: 8px;" ${disabledAttr}>
            <span>✅</span> ${isIncome ? 'Já recebi' : 'Marcar como pago'}
          </button>
        `}
      </div>
    </div>
  `);

  if (pixCode) {
    document.getElementById('tdm-btn-copy-pix').onclick = () => {
      navigator.clipboard.writeText(pixCode);
      toast('Código PIX copiado! Cole no app do seu banco.', 'success');
    };
  }

  // Importante, Excluir e Editar reaproveitam os botões da própria linha na lista
  const clickRowButton = (action) => {
    Modal.close();
    const selector = item ? `.rec-${action}[data-id="${item.id}"]` : `.avl-${action}[data-id="${tx.id}"]`;
    document.querySelector(selector)?.click();
  };
  document.getElementById('tdm-btn-priority')?.addEventListener('click', () => clickRowButton('priority'));
  document.getElementById('tdm-btn-delete').onclick = () => clickRowButton('delete');
  document.getElementById('tdm-btn-edit').onclick = () => clickRowButton('edit');

  document.getElementById('tdm-btn-pay').onclick = async () => {
    Modal.close();
    if (isPaid) {
      await window.api.transactions.togglePaid(tx.id);
      toast('Desfeito!');
      onUpdate?.();
    } else {
      openPaymentDateModal((tx || item).id, txDate, () => onUpdate?.());
    }
  };
}
