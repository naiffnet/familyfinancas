/**
 * src/renderer/features/accounts/account-modals.js
 * Cadastro/edição de conta ou cartão e transferência entre contas.
 */

async function openAccountModal(acc) {
  const isEdit = !!acc;
  if (isEdit && !canEditOwned(acc)) {
    toast('Você só pode ver esta conta', 'error');
    return;
  }
  const users = await window.api.auth.getUsers();
  let selectedColor = acc?.color || '#10b981';

  Modal.open(isEdit ? 'Editar conta ou cartão' : 'Adicionar banco ou cartão', `
    <div class="form-group">
      <label>Que nome quer dar?</label>
      <input type="text" id="acc-name" placeholder="Ex: Nubank, conta do banco, vale-alimentação" value="${H(acc?.name || '')}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Tipo</label>
        <select id="acc-type">
          ${catalogOptionsHtml(ACCOUNT_TYPES, acc?.type)}
        </select>
      </div>
      <div class="form-group">
        <label>Banco</label>
        <select id="acc-bank">
          ${catalogOptionsHtml(BANKS, acc?.bank, bankOptionLabel)}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>De quem é?</label>
        <select id="acc-user-id">
          ${optionsHtml(users, acc ? acc.user_id : State.user.id, u => H(u.name))}
        </select>
      </div>
    </div>

    <!-- Conta de banco, poupança, carteira -->
    <div id="acc-debit-fields">
      <div class="form-group">
        <label>Quanto tem hoje? (R$)</label>
        <input type="number" id="acc-balance" step="0.01" placeholder="0,00" value="${H(acc?.balance || 0)}">
      </div>
      ${moreOptionsHtml(`
        <div class="form-group">
          <label>Onde o dinheiro fica</label>
          <select id="acc-asset-class">${catalogOptionsHtml(HUB_ASSET_CLASSES, acc?.asset_class || 'checking')}</select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Agência</label>
            <input type="text" id="acc-agency" placeholder="0001" value="${H(acc?.agency || '')}">
          </div>
          <div class="form-group">
            <label>Número da conta</label>
            <input type="text" id="acc-account-number" placeholder="00000-0" value="${H(acc?.account_number || '')}">
          </div>
        </div>
        <div class="more-options-title">Dinheiro extra que o banco empresta</div>
        <p class="more-options-hint">Não é seu saldo. O app só guarda o limite para você acompanhar.</p>
        <div class="form-row form-row-3">
          <div class="form-group">
            <label>Cheque especial (R$)</label>
            <input type="number" id="acc-overdraft" step="0.01" min="0" placeholder="0,00" value="${H(acc?.overdraft_limit || '')}">
          </div>
          <div class="form-group">
            <label>Banricompras (R$)</label>
            <input type="number" id="acc-banricompras" step="0.01" min="0" placeholder="0,00" value="${H(acc?.banricompras_limit || '')}">
          </div>
          <div class="form-group">
            <label>Crédito Minuto (R$)</label>
            <input type="number" id="acc-credit-minuto" step="0.01" min="0" placeholder="0,00" value="${H(acc?.credit_minuto_limit || '')}">
          </div>
        </div>`, !!(acc?.overdraft_limit || acc?.banricompras_limit || acc?.credit_minuto_limit))}
    </div>

    <!-- Vale (alimentação, refeição…) -->
    <div id="acc-benefit-fields">
      <div class="form-row">
        <div class="form-group">
          <label>Tipo de vale</label>
          <select id="acc-benefit-type">
            ${catalogOptionsHtml(BENEFIT_TYPES, acc?.benefit_type || 'va')}
          </select>
        </div>
        <div class="form-group">
          <label>Quanto tem hoje? (R$)</label>
          <input type="number" id="acc-benefit-balance" step="0.01" placeholder="0,00" value="${H(acc?.type === 'voucher' ? (acc.balance || 0) : '')}">
        </div>
      </div>
      <div class="form-row form-row-3">
        <div class="form-group">
          <label>Quanto entra por mês (R$)</label>
          <input type="number" id="acc-benefit-credit" step="0.01" placeholder="Ex: 800,00" value="${H(acc?.benefit_monthly_credit || '')}">
        </div>
        <div class="form-group">
          <label>Dia em que entra</label>
          <input type="number" id="acc-benefit-day" min="1" max="31" placeholder="1" value="${H(acc?.benefit_credit_day || 1)}">
        </div>
        <div class="form-group">
          <label>4 últimos números</label>
          <input type="text" id="acc-card-last-digits" maxlength="4" placeholder="Ex: 4321" value="${H(acc?.card_last_digits || '')}">
        </div>
      </div>
    </div>

    <!-- Cartão de crédito -->
    <div id="acc-credit-fields">
      <div class="form-row form-row-3">
        <div class="form-group">
          <label>Limite do cartão (R$)</label>
          <input type="number" id="acc-limit" placeholder="0,00" value="${H(acc?.credit_limit || '')}">
        </div>
        <div class="form-group">
          <label>Dia que a fatura fecha</label>
          <input type="number" id="acc-closing" min="1" max="31" placeholder="15" value="${H(acc?.closing_day || '')}">
        </div>
        <div class="form-group">
          <label>Dia que a fatura vence</label>
          <input type="number" id="acc-due" min="1" max="31" placeholder="22" value="${H(acc?.due_day || '')}">
        </div>
      </div>
    </div>

    <div class="form-group" style="margin-top:12px">
      <label>Cor</label>
      <div class="color-picker" id="acc-color-picker">
        ${colorSwatchesHtml(selectedColor)}
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="acc-cancel">Cancelar</button>
      <button class="btn btn-primary" id="acc-save">${isEdit ? 'Salvar' : 'Adicionar'}</button>
    </div>
  `);

  bindPicker('acc-color-picker', color => { selectedColor = color; });
  showAccountTypeFields('acc', acc?.type);
  document.getElementById('acc-type').onchange = (e) => showAccountTypeFields('acc', e.target.value);

  document.getElementById('acc-cancel').onclick = Modal.close;
  document.getElementById('acc-save').onclick = async () => {
    const text = id => document.getElementById(id).value.trim();
    const money = (id, fallback = 0) => { const n = parseFloat(text(id)); return isNaN(n) ? fallback : n; };
    const int = (id, fallback = null) => { const n = parseInt(text(id)); return isNaN(n) ? fallback : n; };

    const name = text('acc-name');
    if (!name) { toast('Informe o nome', 'error'); return; }

    const type = text('acc-type');
    const isVoucher = type === 'voucher';
    const isDebit = !isVoucher && type !== 'credit';

    const data = {
      user_id: parseInt(text('acc-user-id')),
      name,
      type,
      bank: text('acc-bank'),
      balance: money(isVoucher ? 'acc-benefit-balance' : 'acc-balance'),
      color: selectedColor,
      credit_limit: money('acc-limit', null),
      closing_day: int('acc-closing'),
      due_day: int('acc-due'),
      agency: isVoucher ? null : (text('acc-agency') || null),
      account_number: isVoucher ? null : (text('acc-account-number') || null),
      overdraft_limit: isDebit ? money('acc-overdraft') : 0,
      banricompras_limit: isDebit ? money('acc-banricompras') : 0,
      credit_minuto_limit: isDebit ? money('acc-credit-minuto') : 0,
      benefit_type: isVoucher ? text('acc-benefit-type') : null,
      benefit_monthly_credit: isVoucher ? money('acc-benefit-credit') : 0,
      benefit_credit_day: isVoucher ? int('acc-benefit-day', 1) : 1,
      card_last_digits: text('acc-card-last-digits') || null,
      asset_class: text('acc-asset-class'),
    };
    if (isEdit) data.id = acc.id;

    const res = await (isEdit ? window.api.accounts.update(data) : window.api.accounts.create(data));
    if (res && res.error) {
      toast(`Não deu para salvar: ${res.error}`, 'error');
      return;
    }
    toast('Salvo!');
    Modal.close();
    renderAccounts();
  };
}

function openTransferModal(accounts) {
  Modal.open('Passar dinheiro entre contas', `
    <p class="more-options-hint">Isso não conta como gasto. O app só anota: a transferência é feita no seu banco.</p>
    <div class="form-group"><label>Saiu de</label><select id="tf-from">${optionsHtml(accounts, null, a => `${H(a.name)} (${fmt.currency(a.balance)})`)}</select></div>
    <div class="form-group"><label>Entrou em</label><select id="tf-to"><option value="">Escolha…</option>${optionsHtml(accounts)}</select></div>
    <div class="form-row">
      <div class="form-group"><label>Valor (R$)</label><input type="number" id="tf-amount" step="0.01" min="0" placeholder="0,00"></div>
      <div class="form-group"><label>Data</label><input type="date" id="tf-date" value="${fmt.todayUtc()}"></div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="tf-cancel">Cancelar</button>
      <button class="btn btn-primary" id="tf-save">Passar</button>
    </div>
  `);
  document.getElementById('tf-cancel').onclick = Modal.close;
  document.getElementById('tf-save').onclick = async () => {
    const from = parseInt(document.getElementById('tf-from').value);
    const to = parseInt(document.getElementById('tf-to').value);
    const amount = parseFloat(document.getElementById('tf-amount').value);
    const date = document.getElementById('tf-date').value;
    if (!to) { toast('Escolha a conta onde o dinheiro entrou', 'error'); return; }
    if (from === to) { toast('Escolha duas contas diferentes', 'error'); return; }
    if (!amount || amount <= 0) { toast('Informe o valor', 'error'); return; }
    const res = await window.api.accounts.transfer({ from_account_id: from, to_account_id: to, amount, date, user_id: State.user.id });
    if (res?.error) { toast(res.error, 'error'); return; }
    toast('Dinheiro passado de uma conta para a outra!');
    Modal.close();
    renderAccounts();
  };
}
