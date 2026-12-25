/**
 * src/renderer/features/accounts/account-modals.js
 * Cadastro/edição de conta ou cartão e transferência entre contas.
 */

const ACCOUNT_ASSET_CLASSES = {
  checking: '🏦 Conta Corrente / Caixa',
  cash: '💵 Dinheiro Físico',
  cdb_di: '🛡️ Renda Fixa / CDI / Poupança',
  stocks_fii: '📈 Renda Variável / Ações / FIIs',
  crypto: '🪙 Criptoativos',
  real_estate: '🏠 Bens / Imóveis / Patrimônio'
};

async function openAccountModal(acc) {
  const isEdit = !!acc;
  if (isEdit && !canEditOwned(acc)) {
    toast('Você não tem permissão para editar esta conta', 'error');
    return;
  }
  const users = await window.api.auth.getUsers();
  let selectedColor = acc?.color || '#10b981';

  Modal.open(isEdit ? 'Editar Conta / Cartão' : 'Nova Conta / Cartão', `
    <div class="form-group">
      <label>Nome de Identificação</label>
      <input type="text" id="acc-name" placeholder="Ex: Flash Jenny, VR Banrisul, Nubank..." value="${H(acc?.name || '')}">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Tipo de Conta / Cartão</label>
        <select id="acc-type">
          ${catalogOptionsHtml(ACCOUNT_TYPES, acc?.type)}
        </select>
      </div>
      <div class="form-group">
        <label>Banco / Operadora</label>
        <select id="acc-bank">
          ${catalogOptionsHtml(BANKS, acc?.bank, bankOptionLabel)}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Perfil / Titular</label>
        <select id="acc-user-id">
          ${optionsHtml(users, acc ? acc.user_id : State.user.id, u => `${H(u.name)} (@${H(u.username)})`)}
        </select>
      </div>
      <div class="form-group">
        <label>Classe Patrimonial de Ativo</label>
        <select id="acc-asset-class">
          ${catalogOptionsHtml(ACCOUNT_ASSET_CLASSES, acc?.asset_class || 'checking')}
        </select>
      </div>
    </div>

    <!-- Conta corrente / poupança / carteira -->
    <div id="acc-debit-fields">
      <div class="form-row">
        <div class="form-group">
          <label>Saldo inicial (R$)</label>
          <input type="number" id="acc-balance" step="0.01" placeholder="0,00" value="${H(acc?.balance || 0)}">
        </div>
        <div class="form-group">
          <label>Agência</label>
          <input type="text" id="acc-agency" placeholder="0001" value="${H(acc?.agency || '')}">
        </div>
      </div>
      <div class="form-group">
        <label>Número da conta</label>
        <input type="text" id="acc-account-number" placeholder="00000-0" value="${H(acc?.account_number || '')}">
      </div>

      <div style="background: var(--bg-surface); padding: 12px; border-radius: var(--radius-sm); border: 1px solid var(--border); margin-top: 12px;">
        <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 8px;">
          📋 Limites Integrados da Conta (Opcional)
        </div>
        <div class="form-row">
          <div class="form-group">
            <label style="font-size: 12px;">🔴 Cheque Especial (R$)</label>
            <input type="number" id="acc-overdraft" step="0.01" min="0" placeholder="0,00" value="${H(acc?.overdraft_limit || '')}">
          </div>
          <div class="form-group">
            <label style="font-size: 12px;">🛍️ Banricompras (R$)</label>
            <input type="number" id="acc-banricompras" step="0.01" min="0" placeholder="0,00" value="${H(acc?.banricompras_limit || '')}">
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label style="font-size: 12px;">⚡ Crédito Minuto (R$)</label>
          <input type="number" id="acc-credit-minuto" step="0.01" min="0" placeholder="0,00" value="${H(acc?.credit_minuto_limit || '')}">
        </div>
      </div>
    </div>

    <!-- Cartão benefício / voucher -->
    <div id="acc-benefit-fields">
      <div class="form-row">
        <div class="form-group">
          <label>Modalidade do Benefício</label>
          <select id="acc-benefit-type">
            ${catalogOptionsHtml(BENEFIT_TYPES, acc?.benefit_type || 'va')}
          </select>
        </div>
        <div class="form-group">
          <label>Saldo atual no cartão (R$)</label>
          <input type="number" id="acc-benefit-balance" step="0.01" placeholder="0,00" value="${H(acc?.type === 'voucher' ? (acc.balance || 0) : '')}">
        </div>
      </div>
      <div class="form-row form-row-3">
        <div class="form-group">
          <label>Recarga mensal (R$)</label>
          <input type="number" id="acc-benefit-credit" step="0.01" placeholder="Ex: 800,00" value="${H(acc?.benefit_monthly_credit || '')}">
        </div>
        <div class="form-group">
          <label>Dia da recarga</label>
          <input type="number" id="acc-benefit-day" min="1" max="31" placeholder="Dia 01" value="${H(acc?.benefit_credit_day || 1)}">
        </div>
        <div class="form-group">
          <label>Final do Cartão (Opcional)</label>
          <input type="text" id="acc-card-last-digits" maxlength="4" placeholder="Ex: 4321" value="${H(acc?.card_last_digits || '')}">
        </div>
      </div>
    </div>

    <!-- Cartão de crédito -->
    <div id="acc-credit-fields">
      <div class="form-row form-row-3">
        <div class="form-group">
          <label>Limite (R$)</label>
          <input type="number" id="acc-limit" placeholder="0,00" value="${H(acc?.credit_limit || '')}">
        </div>
        <div class="form-group">
          <label>Fecha dia</label>
          <input type="number" id="acc-closing" min="1" max="31" placeholder="15" value="${H(acc?.closing_day || '')}">
        </div>
        <div class="form-group">
          <label>Vence dia</label>
          <input type="number" id="acc-due" min="1" max="31" placeholder="22" value="${H(acc?.due_day || '')}">
        </div>
      </div>
    </div>

    <div class="form-group" style="margin-top:12px">
      <label>Cor de destaque</label>
      <div class="color-picker" id="acc-color-picker">
        ${colorSwatchesHtml(selectedColor)}
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="acc-cancel">Cancelar</button>
      <button class="btn btn-primary" id="acc-save">${isEdit ? 'Salvar' : 'Criar conta / cartão'}</button>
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
      toast(`Erro ao ${isEdit ? 'atualizar' : 'criar'} conta: ${res.error}`, 'error');
      return;
    }
    toast(`Conta / cartão ${isEdit ? 'atualizado' : 'criado'} com sucesso!`);
    Modal.close();
    renderAccounts();
  };
}

function openTransferModal(accounts) {
  Modal.open('Transferência entre Contas', `
    <div class="form-group"><label>Da conta</label><select id="tf-from">${optionsHtml(accounts, null, a => `${H(a.name)} (${fmt.currency(a.balance)})`)}</select></div>
    <div class="form-group"><label>Para a conta</label><select id="tf-to">${optionsHtml(accounts)}</select></div>
    <div class="form-row">
      <div class="form-group"><label>Valor (R$)</label><input type="number" id="tf-amount" step="0.01" min="0" placeholder="0,00"></div>
      <div class="form-group"><label>Data</label><input type="date" id="tf-date" value="${fmt.todayUtc()}"></div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="tf-cancel">Cancelar</button>
      <button class="btn btn-primary" id="tf-save">Transferir</button>
    </div>
  `);
  document.getElementById('tf-cancel').onclick = Modal.close;
  document.getElementById('tf-save').onclick = async () => {
    const from = parseInt(document.getElementById('tf-from').value);
    const to = parseInt(document.getElementById('tf-to').value);
    const amount = parseFloat(document.getElementById('tf-amount').value);
    const date = document.getElementById('tf-date').value;
    if (from === to) { toast('Selecione contas diferentes', 'error'); return; }
    if (!amount || amount <= 0) { toast('Informe o valor', 'error'); return; }
    await window.api.accounts.transfer({ from_account_id: from, to_account_id: to, amount, date, user_id: State.user.id });
    toast('Transferência realizada');
    Modal.close();
    renderAccounts();
  };
}
