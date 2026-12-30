/**
 * src/renderer/features/quick-entry/avulso-modal.js
 * Formulário completo de um gasto ou entrada (criar/editar) e o aviso sobre o limite depois de salvar.
 */

/** Quem não edita tudo (filhos) recebe um retorno sobre o limite da categoria em vez de um "salvo" seco. */
async function showDidacticFeedback(data) {
  if (State.permissions.can_edit_all === 1) {
    toast('Salvo!', 'success');
    return;
  }
  if (data.type === 'income') {
    toast('Anotado! Entrou dinheiro para você. ⭐', 'success');
    return;
  }
  if (data.type === 'expense') {
    try {
      const parts = data.date.split('-');
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const budgets = await window.api.budgets.getAll({ userId: State.user.id, month, year });
      const b = budgets.find(x => x.category_id === data.category_id);
      
      if (b) {
        const pct = b.amount > 0 ? (b.spent / b.amount) * 100 : 0;
        if (b.spent > b.amount) {
          toast(`Passou ${fmt.currency(b.spent - b.amount)} do combinado em ${b.category_name}. Converse com seus pais.`, 'warning');
        } else if (pct >= 80) {
          toast(`Anotado! Está quase no limite de ${b.category_name}: restam ${fmt.currency(b.amount - b.spent)}.`, 'warning');
        } else {
          toast(`Anotado! Ainda pode gastar ${fmt.currency(b.amount - b.spent)} em ${b.category_name}.`, 'success');
        }
      } else {
        toast('Anotado! Bom trabalho cuidando do seu dinheiro.', 'success');
      }
    } catch (err) {
      console.error('Error showing didactic feedback:', err);
      toast('Salvo!', 'success');
    }
  } else {
    toast('Salvo!', 'success');
  }
}

/**
 * Também aceita openAvulsoModal('expense' | 'income') e openAvulsoModal({ accountId }).
 * Sem contas ou categorias, carrega as do usuário.
 */
async function openAvulsoModal(accounts, categories, tx = null, defaultType = 'expense', prefillData = null) {
  if (typeof accounts === 'string') {
    defaultType = accounts;
    accounts = null;
  } else if (accounts && typeof accounts === 'object' && !Array.isArray(accounts)) {
    if (accounts.accountId) {
      prefillData = prefillData || {};
      prefillData.accountId = accounts.accountId;
    }
    accounts = null;
  }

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

  const isEdit = !!tx;
  if (isEdit && !canEditEntry(tx)) {
    toast('Você só pode ver este lançamento', 'error');
    return;
  }
  const prefill = prefillData || {};
  const dateVal = isEdit && tx.date ? tx.date.split(' ')[0] : (prefill.date || fmt.todayUtc());
  const amountVal = isEdit ? tx.amount : (prefill.amount || '');
  const descVal = isEdit ? tx.description : (prefill.description || '');
  const accountVal = isEdit ? tx.account_id : (prefill.accountId || accounts[0]?.id || '');

  let categoryVal = isEdit ? (tx.category_id || '') : (prefill.categoryId || '');
  if (!categoryVal && prefill.suggestedCategory) {
    const suggested = prefill.suggestedCategory.toLowerCase();
    const matchedCat = categories.find(c => c.name.toLowerCase().includes(suggested) || suggested.includes(c.name.toLowerCase()));
    if (matchedCat) categoryVal = matchedCat.id;
  }

  const typeVal = isEdit ? tx.type : (prefill.type || defaultType);
  const paidChecked = (isEdit ? tx.is_paid : prefill.isPaid !== false) ? 'checked' : '';
  const competenceVal = isEdit && tx.competence_date ? tx.competence_date.slice(0,7) : (prefill.competence || dateVal.slice(0,7));

  Modal.open(isEdit ? 'Editar lançamento' : 'Anotar gasto ou entrada', `
    <div id="avl-dup-warning" style="display:none; margin-bottom:12px; padding:10px 14px; border-radius:8px; font-size:12px; animation:fadeIn 0.25s ease;"></div>
    
    <div style="margin-bottom: 12px; display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap;">
      ${!isEdit ? `
        <button type="button" class="btn btn-secondary btn-sm" id="avl-btn-scan-qr" style="font-size: 12px; display: inline-flex; align-items: center; gap: 6px; border-color: var(--accent); color: var(--accent-light); background: rgba(16,185,129,0.08); padding: 5px 12px; border-radius: 20px; cursor: pointer;">
          <span>📷</span> Ler cupom ou PDF
        </button>
      ` : hasPixCode(tx) ? `
        <button type="button" class="btn btn-secondary btn-sm" id="avl-btn-open-pix" style="font-size: 12px; display: inline-flex; align-items: center; gap: 6px; border-color: rgba(6,182,212,0.4); color: #38bdf8; background: rgba(6,182,212,0.12); padding: 5px 12px; border-radius: 20px; cursor: pointer; font-weight: 700;">
          <span>⚡</span> Pagar com PIX
        </button>
      ` : ''}
    </div>

    <div class="type-toggle" id="avl-type-toggle">
      <button data-type="expense" class="${typeVal === 'expense' ? 'active-expense' : ''}">💸 Gasto</button>
      <button data-type="income" class="${typeVal === 'income' ? 'active-income' : ''}">💰 Entrada</button>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Valor (R$)</label>
        <input type="number" id="avl-amount" step="0.01" min="0" placeholder="0,00" value="${H(amountVal)}">
      </div>
      <div class="form-group">
        <label>Dia</label>
        <input type="date" id="avl-date" value="${H(dateVal)}">
      </div>
    </div>
    <div class="form-group">
      <label>Com o quê?</label>
      <input type="text" id="avl-desc" placeholder="Ex: Compra no mercado, presente…" value="${H(descVal)}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Conta ou cartão</label>
        <select id="avl-account">
          <option value="">Escolha…</option>
          ${optionsHtml(accounts, accountVal)}
        </select>
      </div>
      <div class="form-group">
        <label>Tipo de gasto</label>
        <select id="avl-category">
          <!-- Preenchido dinamicamente -->
        </select>
        <span class="cf-auto-cat-hint" id="avl-auto-cat-hint" style="display:none;">✨ Categoria sugerida pelo histórico</span>
      </div>
    </div>
    <div class="form-group">
      <label><input type="checkbox" id="avl-paid" ${paidChecked}> Já foi pago ou recebido</label>
    </div>
    ${moreOptionsHtml(`
      <div class="form-group">
        <label>É de qual mês? (ex.: luz de março paga em abril)</label>
        <input type="month" id="avl-competence" value="${H(competenceVal)}" title="Exemplo: a luz de março paga em abril se refere a março">
      </div>
      <div class="form-row" id="group-credit-product-row">
        <div class="form-group">
          <label>Como foi pago</label>
          <select id="avl-credit-product">
            <option value="normal" ${(!tx || tx.credit_product === 'normal' || !tx.credit_product) ? 'selected' : ''}>💵 Dinheiro da conta</option>
            <option value="banricompras" ${(tx && tx.credit_product === 'banricompras') ? 'selected' : ''}>🛍️ Banricompras (sai em outro dia)</option>
            <option value="credito_minuto" ${(tx && tx.credit_product === 'credito_minuto') ? 'selected' : ''}>⚡ Empréstimo do banco (Crédito Minuto)</option>
          </select>
        </div>
        <div class="form-group" id="group-due-date" style="${(tx && tx.credit_product === 'banricompras') ? '' : 'display:none'}">
          <label>Dia em que sai da conta</label>
          <input type="date" id="avl-due-date" value="${H((tx && tx.due_date) ? tx.due_date : '')}">
        </div>
      </div>
      ${lateFeesFieldsHtml('avl', tx)}`,
      isEdit && !!(tx.interest_rate || tx.penalty_fixed_rate || (tx.credit_product && tx.credit_product !== 'normal') || competenceVal !== dateVal.slice(0, 7)))}
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="avl-cancel">Cancelar</button>
      <button class="btn btn-primary" id="avl-save">Salvar</button>
    </div>
  `);

  let currentType = typeVal;

  const updateAvulsoCategories = (type) => {
    const select = document.getElementById('avl-category');
    const filtered = categories.filter(c => c.type === type || c.type === 'both');
    select.innerHTML = '<option value="">Sem tipo</option>'
      + optionsHtml(filtered, select.value || categoryVal, c => `${H(c.icon)} ${H(c.name)}`);
  };

  // Carregar categorias correspondentes ao tipo inicial
  updateAvulsoCategories(typeVal);

  // Títulos Associados (auto-categoria inteligente ao digitar)
  const descInputEl = document.getElementById('avl-desc');
  const catSelectEl = document.getElementById('avl-category');
  const autoCatHint = document.getElementById('avl-auto-cat-hint');
  let categoryManuallyPicked = isEdit && !!tx.category_id;
  if (catSelectEl) {
    catSelectEl.addEventListener('change', () => {
      categoryManuallyPicked = true;
      if (autoCatHint) autoCatHint.style.display = 'none';
    });
  }
  if (descInputEl && typeof TitleSuggester !== 'undefined') {
    descInputEl.addEventListener('input', () => {
      if (categoryManuallyPicked || !catSelectEl) return;
      const suggestedId = TitleSuggester.suggest(descInputEl.value, categories, currentType);
      if (suggestedId && String(catSelectEl.value) !== String(suggestedId)) {
        catSelectEl.value = String(suggestedId);
        if (autoCatHint) autoCatHint.style.display = 'inline-block';
      }
    });
  }

  const creditProductSelect = document.getElementById('avl-credit-product');
  const groupDueDate = document.getElementById('group-due-date');
  const dateInput = document.getElementById('avl-date');
  const dueDateInput = document.getElementById('avl-due-date');
  const paidCheckbox = document.getElementById('avl-paid');
  const competenceInput = document.getElementById('avl-competence');

  // Aviso de possível duplicata enquanto a pessoa digita
  const recheckDup = attachRealtimeDuplicateChecker({
    amountInput: document.getElementById('avl-amount'),
    dateInput,
    descInput: document.getElementById('avl-desc'),
    accountSelect: document.getElementById('avl-account'),
    typeGetter: () => currentType,
    excludeId: tx?.id,
    containerEl: document.getElementById('avl-dup-warning')
  });

  // O mês de referência acompanha a data até a pessoa escolher um por conta própria
  let competenceManuallyChanged = isEdit && !!tx.competence_date;
  competenceInput.onchange = () => { competenceManuallyChanged = true; };
  dateInput.onchange = () => {
    if (!competenceManuallyChanged && dateInput.value) {
      competenceInput.value = dateInput.value.slice(0, 7);
    }
  };

  // Banricompras: ainda não saiu da conta e, por padrão, debita em 30 dias
  creditProductSelect.onchange = () => {
    const isBanri = creditProductSelect.value === 'banricompras';
    groupDueDate.style.display = isBanri ? '' : 'none';
    if (isBanri) {
      paidCheckbox.checked = false;
      if (!dueDateInput.value && dateInput.value) {
        const d = new Date(dateInput.value);
        d.setDate(d.getDate() + 30);
        dueDateInput.value = d.toISOString().split('T')[0];
      }
    }
  };

  document.querySelectorAll('#avl-type-toggle button').forEach(btn => {
    btn.onclick = () => {
      currentType = btn.dataset.type;
      document.querySelectorAll('#avl-type-toggle button').forEach(b => b.className = '');
      btn.className = currentType === 'income' ? 'active-income' : 'active-expense';
      updateAvulsoCategories(currentType);
      recheckDup();
    };
  });

  const scanQrBtn = document.getElementById('avl-btn-scan-qr');
  if (scanQrBtn) {
    scanQrBtn.onclick = () => {
      Modal.close();
      openNFCeScannerModal();
    };
  }

  const openPixBtn = document.getElementById('avl-btn-open-pix');
  if (openPixBtn) {
    openPixBtn.onclick = () => {
      Modal.close();
      openPixPaymentModal(tx);
    };
  }

  document.getElementById('avl-cancel').onclick = Modal.close;
  document.getElementById('avl-save').onclick = async () => {
    try {
      const amount = parseFloat(document.getElementById('avl-amount').value);
      const date = dateInput.value;
      const account_id = parseInt(document.getElementById('avl-account').value);
      const credit_product = creditProductSelect.value || 'normal';
      const due_date = credit_product === 'banricompras' ? dueDateInput.value : null;

      if (!amount || amount <= 0) { toast('Informe o valor', 'error'); return; }
      if (!date) { toast('Informe a data', 'error'); return; }
      if (!account_id) { toast('Escolha a conta', 'error'); return; }

      const competence_date = competenceInput.value ? `${competenceInput.value}-01` : null;

      const data = {
        user_id: State.user.id, account_id,
        category_id: parseInt(document.getElementById('avl-category').value) || null,
        recurring_item_id: isEdit ? tx.recurring_item_id : null,
        type: currentType, amount,
        description: document.getElementById('avl-desc').value,
        date, is_paid: paidCheckbox.checked ? 1 : 0,
        is_avulso: isEdit ? tx.is_avulso : 1,
        notes: isEdit ? tx.notes : null,
        credit_product,
        due_date,
        competence_date,
        interest_rate: parseFloat(document.getElementById('avl-interest-rate').value) || 0,
        interest_type: document.getElementById('avl-interest-type').value || 'daily',
        penalty_fixed_rate: parseFloat(document.getElementById('avl-penalty-fixed-rate').value) || 0
      };

      if (isEdit) data.id = tx.id;
      const res = isEdit
        ? await window.api.transactions.update(data)
        : await window.api.transactions.create(data);
      if (res && res.error) {
        toast(res.error, 'error');
        return;
      }
      if (typeof TitleSuggester !== 'undefined' && data.description && data.category_id) {
        TitleSuggester.learn(data.description, data.category_id, data.type);
      }
      await showDidacticFeedback(data);
      Modal.close();
      await refreshActiveView();
    } catch (err) {
      console.error(err);
      toast('Não deu para salvar: ' + err.message, 'error');
    }
  };
}
