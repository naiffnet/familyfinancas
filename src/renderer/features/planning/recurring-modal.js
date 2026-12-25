/**
 * src/renderer/features/planning/recurring-modal.js
 * Formulários da conta fixa (cadastro completo) e do lançamento dela em um único mês.
 */

/** Mostra no modal o que a leitura do QR Code preencheu; `prefix` é o prefixo dos ids. */
function showScannedFields(prefix, fields) {
  const infoBox = document.getElementById(`${prefix}-scanned-info`);
  if (!infoBox) return;
  infoBox.style.display = 'block';
  document.getElementById(`${prefix}-scanned-text`).innerHTML = `✅ <strong>Preenchemos para você:</strong> ${fields.map(H).join(' • ')}`;
}

async function openRecurringModal(item, accounts, categories, type) {
  if (typeof item === 'string') {
    type = item;
    item = null;
  }
  if (!type) type = 'expense';

  if (!Array.isArray(accounts) || accounts.length === 0) {
    try {
      const accRes = await window.api.accounts.getAll(State.user?.id || 1);
      accounts = Array.isArray(accRes) ? accRes : [];
    } catch (e) {
      accounts = [];
    }
  }

  if (!Array.isArray(categories) || categories.length === 0) {
    if (Array.isArray(State.categories) && State.categories.length > 0) {
      categories = State.categories;
    } else {
      try {
        const catRes = await window.api.categories.getAll(State.user?.id || 1);
        categories = Array.isArray(catRes) ? catRes : [];
      } catch (e) {
        categories = [];
      }
    }
  }

  const isEdit = !!item;
  if (isEdit && !canEditOwned(item)) {
    toast('Você só pode ver este lançamento', 'error');
    return;
  }
  const filteredCats = categories.filter(c => c.type === type || c.type === 'both');
  const days = Array.from({length:31}, (_,i) => i+1);

  const defaultStartMonth = fmt.monthDb(State.currentYear, State.currentMonth);
  const startMonthVal = isEdit && item.created_at ? item.created_at.slice(0, 7) : defaultStartMonth;
  let competenceMonthVal = startMonthVal;
  if (isEdit && item.competence_offset !== undefined && item.competence_offset !== null) {
    const [sy, sm] = startMonthVal.split('-').map(Number);
    let compMonth = sm + item.competence_offset;
    const compYear = sy + Math.floor((compMonth - 1) / 12);
    compMonth = ((compMonth - 1) % 12 + 12) % 12 + 1;
    competenceMonthVal = fmt.monthDb(compYear, compMonth);
  }

  let icon = item?.icon || (type === 'income' ? '💰' : '📋');
  let color = item?.color || '#10b981';

  Modal.open(`${isEdit ? 'Editar' : 'Nova'} ${type === 'income' ? 'renda' : 'conta'} de todo mês`, `
    <div style="margin-bottom: 14px;">
      <button type="button" class="btn btn-outline" id="rec-scan-qr" style="width: 100%; border-color: rgba(16, 185, 129, 0.4); background: rgba(16, 185, 129, 0.08); color: var(--accent-light); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 8px; font-size: 13px;">
        <span>📷</span> Ler cupom, boleto ou PIX
      </button>
    </div>
    <div id="rec-scanned-info" style="display:none; margin-bottom:12px; padding:8px 12px; border-radius:6px; background:rgba(6,182,212,0.1); border:1px solid rgba(6,182,212,0.3); font-size:12px; color:#38bdf8; animation:fadeIn 0.25s ease;">
      <div id="rec-scanned-text">⚡ Leitura feita!</div>
    </div>
    <div id="rec-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    <div class="form-group">
      <label>Nome</label>
      <input type="text" id="rec-name" placeholder="${type === 'income' ? 'Ex: Salário, Freelance...' : 'Ex: Aluguel, Netflix, Luz...'}" value="${H(item?.name || '')}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor (R$)</label>
        <input type="number" id="rec-amount" step="0.01" min="0" placeholder="0,00" value="${H(item?.amount || '')}">
      </div>
      <div class="form-group">
        <label>Todo dia</label>
        <select id="rec-due-day">
          ${days.map(d => `<option value="${d}" ${(item?.due_day ?? 1) === d ? 'selected' : ''}>${d}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>${type === 'income' ? 'Tipo de entrada' : 'Tipo de gasto'}</label>
        <select id="rec-category">
          <option value="">Sem tipo</option>
          ${optionsHtml(filteredCats, item?.category_id, c => `${H(c.icon)} ${H(c.name)}`)}
        </select>
      </div>
      <div class="form-group">
        <label>${type === 'income' ? 'Entra em' : 'Paga com'}</label>
        <select id="rec-account">
          <option value="">Escolha…</option>
          ${optionsHtml(accounts, item?.account_id, a => `${H(a.name)} (${H(ACCOUNT_TYPES[a.type])})`)}
        </select>
      </div>
    </div>
    ${!isEdit ? `
    <div class="form-group">
      <label><input type="checkbox" id="rec-paid"> ${type === 'income' ? '💰 Já foi recebida este mês' : '💸 Já foi paga este mês'}</label>
    </div>
    ` : ''}
    ${moreOptionsHtml(`
      <div class="form-row">
        <div class="form-group">
          <label>Começa em</label>
          <input type="month" id="rec-start-month" value="${H(startMonthVal)}">
        </div>
        <div class="form-group">
          <label>É de qual mês?</label>
          <input type="month" id="rec-competence-month" value="${H(competenceMonthVal)}" title="Exemplo: a luz de março que vence em abril se refere a março">
        </div>
      </div>
      <div class="form-group">
        <label>Por quantos meses? (deixe vazio se não tem fim)</label>
        <input type="number" id="rec-repeat-months" min="0" placeholder="Sem fim" value="${H(item?.repeat_months || '')}">
      </div>
      <div class="form-group" id="row-start-installment" style="display: ${item?.repeat_months > 0 ? 'block' : 'none'};">
        <label>A primeira que vai aparecer é qual parcela?</label>
        <input type="number" id="rec-start-installment" min="1" placeholder="Se já pagou 4, coloque 5" value="${H(item?.start_installment || 1)}">
      </div>
      <div class="form-group">
        <label><input type="checkbox" id="rec-priority" ${item?.is_priority ? 'checked' : ''}> ⭐ Conta importante (aparece com estrela)</label>
      </div>
      ${lateFeesFieldsHtml('rec', item)}
      <div class="form-group">
        <label>Anotação</label>
        <input type="text" id="rec-notes" placeholder="O que quiser lembrar" value="${H(item?.notes || '')}">
      </div>
      <div class="form-group">
        <label>Desenho</label>
        <div class="icon-picker" id="rec-icon-picker">
          ${(type === 'income' ? ICONS_INCOME : ICONS_EXPENSE).map(ic =>
            `<button type="button" class="icon-btn ${icon === ic ? 'selected' : ''}" data-icon="${ic}">${ic}</button>`
          ).join('')}
        </div>
      </div>
      <div class="form-group">
        <label>Cor</label>
        <div class="color-picker" id="rec-color-picker">${colorSwatchesHtml(color)}</div>
      </div>`,
      isEdit && !!(item.repeat_months || item.interest_rate || item.penalty_fixed_rate || item.competence_offset))}
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="rec-cancel">Cancelar</button>
      <button class="btn btn-primary" id="rec-save">Salvar</button>
    </div>
  `);

  document.getElementById('rec-scan-qr').onclick = () => {
    openNFCeScannerModal((parsed) => {
      if (!parsed) return;
      const updated = [];
      // O campo pode ter sumido se o modal foi fechado durante a leitura
      const fill = (id, value, label) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.value = value;
        updated.push(label);
      };

      const currentName = document.getElementById('rec-name')?.value;
      if (parsed.description && (!currentName || currentName.startsWith('Nova '))) {
        fill('rec-name', parsed.description, `Nome: "${parsed.description}"`);
      }
      if (parsed.amount > 0) fill('rec-amount', parsed.amount, `Valor: ${fmt.currency(parsed.amount)}`);
      const day = parseInt((parsed.dueDate || parsed.date || '').split('-')[2], 10);
      if (day >= 1 && day <= 31) fill('rec-due-day', day, `Dia: ${day}`);
      if (parsed.competence) fill('rec-competence-month', parsed.competence, `Mês: ${fmtCompetence(parsed.competence)}`);
      if (parsed.suggestedCategory) {
        const suggested = parsed.suggestedCategory.toLowerCase();
        const matchCat = filteredCats.find(c => c.name.toLowerCase().includes(suggested) || suggested.includes(c.name.toLowerCase()));
        if (matchCat) fill('rec-category', matchCat.id, `Tipo: ${matchCat.name}`);
      }
      const notesEl = document.getElementById('rec-notes');
      if (notesEl && (parsed.pixCode || parsed.notes)) {
        const extra = parsed.pixCode ? `PIX: ${parsed.pixCode}` : parsed.notes;
        notesEl.value = (notesEl.value ? notesEl.value + ' | ' : '') + extra;
      }

      showScannedFields('rec', updated);
      toast('✅ Pronto! Confira os campos e salve.', 'success');
    });
  };

  bindPicker('rec-icon-picker', v => { icon = v; });
  bindPicker('rec-color-picker', v => { color = v; });

  const repeatMonthsInput = document.getElementById('rec-repeat-months');
  repeatMonthsInput.oninput = () => {
    document.getElementById('row-start-installment').style.display = parseInt(repeatMonthsInput.value) > 0 ? 'block' : 'none';
  };

  // O mês de referência acompanha o mês de vencimento até alguém mexer nela
  const startMonthInput = document.getElementById('rec-start-month');
  const compMonthInput = document.getElementById('rec-competence-month');
  let compManuallyChanged = isEdit && item.competence_offset !== 0 && item.competence_offset !== undefined;
  compMonthInput.onchange = () => { compManuallyChanged = true; };
  startMonthInput.onchange = () => {
    if (!compManuallyChanged && startMonthInput.value) {
      compMonthInput.value = startMonthInput.value;
    }
  };

  attachRealtimeDuplicateChecker({
    amountInput: document.getElementById('rec-amount'),
    // A data vem de dois campos (mês de início + dia); imita a parte de <input> que o verificador usa
    dateInput: {
      get value() {
        const m = document.getElementById('rec-start-month')?.value || defaultStartMonth;
        const d = String(document.getElementById('rec-due-day')?.value || 1).padStart(2, '0');
        return `${m}-${d}`;
      },
      addEventListener(evt, fn) {
        document.getElementById('rec-start-month')?.addEventListener(evt, fn);
        document.getElementById('rec-due-day')?.addEventListener(evt, fn);
      }
    },
    descInput: document.getElementById('rec-name'),
    accountSelect: document.getElementById('rec-account'),
    typeGetter: () => type,
    excludeId: item?.id,
    containerEl: document.getElementById('rec-dup-warning')
  });

  document.getElementById('rec-cancel').onclick = Modal.close;
  document.getElementById('rec-save').onclick = async () => {
    try {
      const name = document.getElementById('rec-name').value.trim();
      const amount = parseFloat(document.getElementById('rec-amount').value);
      const account_id = parseInt(document.getElementById('rec-account').value) || null;
      if (!name) { toast('Informe o nome', 'error'); return; }
      if (!amount || amount <= 0) { toast('Informe um valor', 'error'); return; }
      if (!account_id) { toast('Escolha a conta', 'error'); return; }

      const startMonth = document.getElementById('rec-start-month').value;
      const competenceMonth = document.getElementById('rec-competence-month')?.value || startMonth;
      const created_at = startMonth ? `${startMonth}-01 00:00:00` : null;

      let competence_offset = 0;
      if (startMonth && competenceMonth) {
        const [sy, sm] = startMonth.split('-').map(Number);
        const [cy, cm] = competenceMonth.split('-').map(Number);
        competence_offset = (cy - sy) * 12 + (cm - sm);
      }

      // Anota o mês de referência na observação quando ele difere do mês de vencimento
      let notesVal = document.getElementById('rec-notes').value;
      if (competenceMonth && competenceMonth !== startMonth && !notesVal.includes('Ref.:')) {
        const [cy, cm] = competenceMonth.split('-');
        const compLabel = `${MONTHS[parseInt(cm, 10) - 1]}/${cy}`;
        notesVal = notesVal ? `${notesVal} | Ref.: ${compLabel}` : `Ref.: ${compLabel}`;
      }

      const data = {
        user_id: State.user.id, name, type, amount,
        category_id: parseInt(document.getElementById('rec-category').value) || null,
        account_id,
        due_day: parseInt(document.getElementById('rec-due-day').value),
        is_priority: document.getElementById('rec-priority').checked ? 1 : 0,
        icon, color,
        notes: notesVal,
        repeat_months: parseInt(document.getElementById('rec-repeat-months').value) || 0,
        start_installment: parseInt(document.getElementById('rec-start-installment').value) || 1,
        competence_offset,
        interest_rate: parseFloat(document.getElementById('rec-interest-rate')?.value) || 0,
        interest_type: document.getElementById('rec-interest-type')?.value || 'daily',
        penalty_fixed_rate: parseFloat(document.getElementById('rec-penalty-fixed-rate')?.value) || 0,
        created_at
      };
      const res = isEdit
        ? await window.api.recurring.update({ ...data, id: item.id })
        : await window.api.recurring.create({ ...data, is_paid: document.getElementById('rec-paid').checked ? 1 : 0 });
      if (res && res.error) {
        toast(res.error, 'error');
        return;
      }
      toast(isEdit ? 'Salvo!' : 'Salvo! Já aparece neste mês.');
      Modal.close();
      renderRecurring();
    } catch (err) {
      console.error(err);
      toast('Não deu para salvar: ' + err.message, 'error');
    }
  };
}

/** 'AAAA-MM' ou 'AAAA-MM-DD' vira 'Mar/AAAA'. */
function fmtCompetence(compStr) {
  if (!compStr) return '';
  const [y, m] = compStr.split('-');
  return m === undefined ? compStr : `${MONTHS[parseInt(m, 10) - 1]?.slice(0, 3)}/${y}`;
}

/** Edita só o lançamento do mês; o cadastro fixo (`item`) serve de valor padrão. */
function openEditMonthTransactionModal(tx, item, accounts, categories, type) {
  const dateVal = tx.date ? tx.date.split(' ')[0] : fmt.todayUtc();
  const amountVal = tx.amount || item.amount;
  const descVal = tx.description || item.name;
  const accountVal = tx.account_id || item.account_id || (accounts[0]?.id || '');
  const categoryVal = tx.category_id || item.category_id || '';
  
  const defaultComp = tx.competence_date ? tx.competence_date.slice(0,7) : fmt.monthDb(State.currentYear, State.currentMonth);
  let scannedPixCode = tx.pix_code || (item && item.pix_code) || null;
  let currentNotes = tx.notes || (item && item.notes) || '';

  Modal.open(`Editar só ${fmt.monthYear(State.currentMonth, State.currentYear)}`, `
    <div style="margin-bottom: 14px;">
      <button type="button" class="btn btn-outline" id="mod-tx-scan-qr" style="width: 100%; border-color: rgba(16, 185, 129, 0.4); background: rgba(16, 185, 129, 0.08); color: var(--accent-light); font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 8px; font-size: 13px;">
        <span>📷</span> Ler cupom, boleto ou PIX
      </button>
    </div>
    <div id="mod-tx-scanned-info" style="display: ${scannedPixCode ? 'block' : 'none'}; margin-bottom: 12px; padding: 8px 12px; border-radius: 6px; background: rgba(6, 182, 212, 0.1); border: 1px solid rgba(6, 182, 212, 0.3); font-size: 12px; color: #38bdf8; animation: fadeIn 0.25s ease;">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;">
        <span id="mod-tx-scanned-text">${scannedPixCode ? '⚡ Esta conta tem código PIX' : '⚡ Leitura feita!'}</span>
        ${scannedPixCode ? `<span class="badge badge-cyan" style="font-size: 12px; padding: 2px 6px;">PIX guardado</span>` : ''}
      </div>
    </div>
    <div id="mod-tx-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor deste mês (R$)</label>
        <input type="number" id="mod-tx-amount" step="0.01" min="0" placeholder="0,00" value="${H(amountVal)}">
      </div>
      <div class="form-group">
        <label>Vence em</label>
        <input type="date" id="mod-tx-date" value="${H(dateVal)}">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Nome</label>
        <input type="text" id="mod-tx-desc" placeholder="Ex: Conta de luz" value="${H(descVal)}">
      </div>
      <div class="form-group">
        <label>É de qual mês?</label>
        <input type="month" id="mod-tx-competence" value="${H(defaultComp)}" title="Exemplo: a luz de março que vence em abril se refere a março">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>${type === 'income' ? 'Entra em' : 'Paga com'}</label>
        <select id="mod-tx-account">
          <option value="">Escolha…</option>
          ${optionsHtml(accounts, accountVal)}
        </select>
      </div>
      <div class="form-group">
        <label>${type === 'income' ? 'Tipo de entrada' : 'Tipo de gasto'}</label>
        <select id="mod-tx-category">
          <option value="">Sem tipo</option>
          ${optionsHtml(categories.filter(c => c.type === type || c.type === 'both'), categoryVal, c => `${H(c.icon)} ${H(c.name)}`)}
        </select>
      </div>
    </div>
    <p style="font-size:12px;color:var(--text-muted);margin-top:8px;margin-bottom:16px;">
      🔒 <em>A mudança vale <strong>só para este mês</strong>. Os outros meses continuam iguais.</em>
    </p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="mod-tx-cancel">Cancelar</button>
      <button class="btn btn-primary" id="mod-tx-save">Salvar este mês</button>
    </div>
  `);

  document.getElementById('mod-tx-scan-qr').onclick = () => {
    openNFCeScannerModal((parsed) => {
      if (!parsed) return;
      const updatedFields = [];
      // O campo pode ter sumido se o modal foi fechado durante a leitura
      const fill = (id, value, label) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.value = value;
        el.style.borderColor = 'var(--accent)';
        updatedFields.push(label);
      };

      if (parsed.amount > 0) fill('mod-tx-amount', parsed.amount, `Valor: ${fmt.currency(parsed.amount)}`);
      const targetDate = parsed.dueDate || parsed.date;
      if (targetDate) fill('mod-tx-date', targetDate, `Vencimento: ${fmt.date(targetDate)}`);
      const targetComp = parsed.competence || (targetDate ? targetDate.slice(0, 7) : null);
      if (targetComp) fill('mod-tx-competence', targetComp, `Mês: ${fmtCompetence(targetComp)}`);
      if (parsed.pixCode) {
        scannedPixCode = parsed.pixCode;
        updatedFields.push('código PIX');
      }
      if (parsed.notes) {
        currentNotes = (currentNotes ? currentNotes + '\n' : '') + parsed.notes;
      }

      showScannedFields('mod-tx', updatedFields);
      toast('✅ Pronto! Confira os campos e salve.', 'success');
    });
  };

  attachRealtimeDuplicateChecker({
    amountInput: document.getElementById('mod-tx-amount'),
    dateInput: document.getElementById('mod-tx-date'),
    descInput: document.getElementById('mod-tx-desc'),
    accountSelect: document.getElementById('mod-tx-account'),
    typeGetter: () => type,
    excludeId: tx?.id,
    containerEl: document.getElementById('mod-tx-dup-warning')
  });

  document.getElementById('mod-tx-cancel').onclick = Modal.close;

  document.getElementById('mod-tx-save').onclick = async () => {
    const amount = parseFloat(document.getElementById('mod-tx-amount').value);
    const date = document.getElementById('mod-tx-date').value;
    const description = document.getElementById('mod-tx-desc').value.trim();
    const competence_date = document.getElementById('mod-tx-competence').value;
    const account_id = parseInt(document.getElementById('mod-tx-account').value);
    const category_id = parseInt(document.getElementById('mod-tx-category').value) || null;

    if (!amount || isNaN(amount) || amount <= 0) {
      toast('Informe um valor válido', 'error');
      return;
    }
    if (!description) {
      toast('Informe o nome', 'error');
      return;
    }

    try {
      const res = await window.api.transactions.update({
        id: tx.id,
        user_id: tx.user_id,
        account_id,
        category_id,
        type: tx.type,
        amount,
        description,
        date,
        competence_date,
        is_paid: tx.is_paid,
        notes: currentNotes || tx.notes,
        pix_code: scannedPixCode || tx.pix_code || null
      });
      if (res && res.error) {
        toast(res.error, 'error');
        return;
      }
      toast('Salvo!');
      Modal.close();
      renderRecurring();
    } catch (err) {
      console.error(err);
      toast('Não deu para salvar: ' + err.message, 'error');
    }
  };
}
