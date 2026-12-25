/**
 * src/renderer/features/planning/planning-dialogs.js
 * Perguntas antes de editar ou excluir um lançamento: só este mês ou o cadastro fixo inteiro,
 * adiar ou pular parcela, e a confirmação de exclusão de gasto avulso.
 */

// Cores dos cartões de escolha: `rgb` tinge fundo e borda, `ink` é a cor do ícone.
const CHOICE_TONES = {
  emerald: { rgb: '16, 185, 129', ink: '#10b981' },
  indigo:  { rgb: '139, 92, 246', ink: '#c084fc' },
  amber:   { rgb: '245, 158, 11', ink: '#fbbf24' },
  danger:  { rgb: '239, 68, 68',  ink: '#f87171' },
  sky:     { rgb: '14, 165, 233', ink: '#38bdf8' },
};

function choiceToneStyle(tone) {
  const { rgb, ink } = CHOICE_TONES[tone];
  return { background: `background: rgba(${rgb}, 0.12); color: ${ink};`, border: `border: 1px solid rgba(${rgb}, 0.25);` };
}

function choiceHeaderIcon(tone, icon) {
  const style = choiceToneStyle(tone);
  return `<div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 12px; ${style.background} font-size: 20px; margin-bottom: 10px; ${style.border}">${icon}</div>`;
}

function choiceCard({ id, tone, icon, title, desc }) {
  const style = choiceToneStyle(tone);
  return `
    <div class="choice-option-card card-accent-${tone}" id="${id}">
      <div class="choice-icon-wrap" style="${style.background} ${style.border}">${icon}</div>
      <div class="choice-body">
        <div class="choice-title"><span${tone === 'danger' ? ` style="color: ${CHOICE_TONES.danger.ink};"` : ''}>${title}</span></div>
        <div class="choice-desc">${desc}</div>
      </div>
      <div class="choice-chevron">›</div>
    </div>`;
}

/** Modal com uma pergunta, o nome do lançamento, os cartões de escolha e Cancelar. */
function openChoiceModal(modalTitle, { tone, icon, question, name, choices, cancelId }) {
  Modal.open(modalTitle, `
    <div style="padding: 4px 2px;">
      <div style="text-align: center; margin-bottom: 18px;">
        ${choiceHeaderIcon(tone, icon)}
        <h3 style="font-size: 15.5px; font-weight: 700; color: var(--text-primary); margin: 0 0 6px 0;">${question}</h3>
        <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 20px; font-size: 12px; color: var(--text-secondary); max-width: 90%;">
          <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600;">📌 ${H(name)}</span>
        </div>
      </div>
      <div class="choice-options-container">${choices.map(choiceCard).join('')}</div>
      <div style="margin-top: 16px; text-align: center;">
        <button class="btn btn-secondary" id="${cancelId}" style="min-width: 120px; font-size: 12.5px; border-radius: 8px;">Cancelar</button>
      </div>
    </div>
  `);
  document.getElementById(cancelId).onclick = Modal.close;
  for (const { id, onPick } of choices) document.getElementById(id).onclick = onPick;
}

const viewedMonthLabel = () => `${MONTHS[State.currentMonth - 1]} / ${State.currentYear}`;

/** Editar conta fixa: sem lançamento no mês, só resta editar o cadastro. */
function askEditRecurring(item, tx, accounts, categories, type) {
  if (!tx) {
    openRecurringModal(item, accounts, categories, type);
    return;
  }
  openChoiceModal('Editar Lançamento Fixo', {
    tone: 'emerald', icon: '✏️',
    question: 'Como deseja editar este lançamento?',
    name: tx.description || item.name,
    cancelId: 'btn-edit-cancel',
    choices: [
      {
        id: 'btn-edit-month', tone: 'emerald', icon: '📅',
        title: `Apenas este mês (${viewedMonthLabel()})`,
        desc: 'Altera valor, vencimento ou categoria somente desta ocorrência. As outras parcelas continuam inalteradas.',
        onPick: () => { Modal.close(); openEditMonthTransactionModal(tx, item, accounts, categories, type); },
      },
      {
        id: 'btn-edit-all', tone: 'indigo', icon: '⚙️',
        title: 'Cadastro Fixo Geral (Regra Mestre)',
        desc: 'Altera a regra principal de valor, repetições, conta ou vencimento para todas as parcelas e meses futuros.',
        onPick: () => { Modal.close(); openRecurringModal(item, accounts, categories, type); },
      },
    ],
  });
}

function askDeleteRecurring(item, tx) {
  const choices = [{
    id: 'btn-del-all', tone: 'danger', icon: '🚫',
    title: 'Desativar Cadastro Fixo (Todos os Meses)',
    desc: 'Desativa a regra mestre e remove todas as ocorrências futuras de forma definitiva.',
    onPick: async () => {
      await window.api.recurring.delete(item.id, `${fmt.monthDb(State.currentYear, State.currentMonth)}-01`);
      finishRecurringChange('Recorrência e lançamentos subsequentes excluídos');
    },
  }];
  if (tx) {
    choices.unshift({
      id: 'btn-del-month', tone: 'amber', icon: '🗓️',
      title: `Excluir apenas neste mês (${viewedMonthLabel()})`,
      desc: 'Remove somente o lançamento desta competência. O cadastro fixo e os meses futuros continuam ativos.',
      onPick: async () => {
        // Parcelamento tem fim: é preciso saber se a parcela é adiada ou cancelada.
        if (item.repeat_months > 0) {
          askInstallmentTreatment(item, tx);
          return;
        }
        await window.api.transactions.delete(tx.id);
        finishRecurringChange('Lançamento deste mês excluído');
      },
    });
  }
  openChoiceModal('Excluir Lançamento Fixo', {
    tone: 'danger', icon: '🗑️',
    question: 'Como deseja excluir este lançamento?',
    name: item.name,
    cancelId: 'btn-del-cancel',
    choices,
  });
}

function askInstallmentTreatment(item, tx) {
  openChoiceModal('Opções do Parcelamento', {
    tone: 'sky', icon: '⏳',
    question: 'Tratamento do Parcelamento',
    name: tx.description,
    cancelId: 'btn-postpone-cancel',
    choices: [
      {
        id: 'btn-postpone', tone: 'emerald', icon: '➡️',
        title: 'Postergar Parcela (Adiar para o próximo mês)',
        desc: 'Empurra esta parcela e todas as subsequentes em 1 mês para a frente, mantendo o total de parcelas intacto.',
        onPick: async () => {
          await window.api.recurring.postponeInstallment({ txId: tx.id, itemId: item.id });
          finishRecurringChange('Parcela postergada para o próximo mês!');
        },
      },
      {
        id: 'btn-skip', tone: 'amber', icon: '⏭️',
        title: 'Pular Parcela (Cancelar apenas deste mês)',
        desc: 'Cancela a cobrança deste mês sem alterar o cronograma das parcelas dos meses seguintes.',
        onPick: async () => {
          await window.api.transactions.delete(tx.id);
          finishRecurringChange('Lançamento deste mês cancelado');
        },
      },
    ],
  });
}

function finishRecurringChange(message) {
  toast(message);
  Modal.close();
  renderRecurring();
}

function confirmDeleteAvulso(tx, txId) {
  const desc = tx && tx.description ? `"${H(tx.description)}"` : 'esta despesa variável';
  const amountStr = tx ? fmt.currency(tx.amount) : '';

  Modal.open('Excluir Lançamento Variável', `
    <div style="padding: 4px 2px;">
      <div style="text-align: center; margin-bottom: 18px;">
        ${choiceHeaderIcon('danger', '🗑️')}
        <h3 style="font-size: 15.5px; font-weight: 700; color: var(--text-primary); margin: 0 0 6px 0;">Excluir Lançamento Variável</h3>
        <p style="font-size: 13px; color: var(--text-muted); margin: 0 0 12px 0;">
          Tem certeza que deseja excluir permanentemente este lançamento?
        </p>
        <div style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; background: rgba(255,255,255,0.04); border: 1px solid var(--border); border-radius: 20px; font-size: 12.5px; color: var(--text-secondary); max-width: 90%;">
          <span>📌 <strong>${desc}</strong>${amountStr ? ' • <strong style="color:#f87171">' + amountStr + '</strong>' : ''}</span>
        </div>
      </div>

      <div style="display: flex; gap: 10px; margin-top: 20px;">
        <button class="btn btn-secondary" id="btn-cancel-delete-avl" style="flex: 1; padding: 10px; font-size: 13px; border-radius: 8px;">
          Cancelar
        </button>
        <button class="btn btn-danger" id="btn-confirm-delete-avl" style="flex: 1.3; font-weight: 700; padding: 10px; background: #ef4444; border-color: #ef4444; color: #fff; border-radius: 8px; font-size: 13px; display: flex; align-items: center; justify-content: center; gap: 6px;">
          <span>🗑️</span> Confirmar Exclusão
        </button>
      </div>
    </div>
  `);

  document.getElementById('btn-cancel-delete-avl').onclick = Modal.close;
  document.getElementById('btn-confirm-delete-avl').onclick = async () => {
    Modal.close();
    const res = await window.api.transactions.delete(txId);
    if (res && res.error) toast(res.error, 'error');
    else { toast('Despesa variável excluída com sucesso!', 'success'); renderRecurring(); }
  };
}
