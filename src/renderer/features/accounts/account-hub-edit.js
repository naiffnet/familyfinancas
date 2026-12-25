/**
 * src/renderer/features/accounts/account-hub-edit.js
 * Aba "Editar" da janela da conta: formulário com os dados do cadastro e gravação.
 */

const HUB_ASSET_CLASSES = {
  checking: '🏦 Conta do banco',
  cash: '💵 Dinheiro vivo',
  cdb_di: '🛡️ Poupança / aplicação segura',
  stocks_fii: '📈 Ações e fundos',
  crypto: '🪙 Criptomoedas',
  real_estate: '🏠 Bens e imóveis'
};

function hubEditFormHtml(acc, users) {
  return `
    <form id="form-hub-edit-account" data-prevent-submit="1">
      <div class="form-group">
        <label for="hub-acc-name">Nome</label>
        <input type="text" id="hub-acc-name" value="${H(acc.name || '')}" required placeholder="Ex: Conta do banco, Nubank, Vale-alimentação">
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="hub-acc-type">Tipo</label>
          <select id="hub-acc-type">
            ${catalogOptionsHtml(ACCOUNT_TYPES, acc.type)}
          </select>
        </div>
        <div class="form-group">
          <label for="hub-acc-bank">Banco</label>
          <select id="hub-acc-bank">
            ${catalogOptionsHtml(BANKS, acc.bank, bankOptionLabel)}
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="hub-acc-user-id">De quem é</label>
          <select id="hub-acc-user-id">
            ${optionsHtml(users, acc.user_id)}
          </select>
        </div>
        <div class="form-group">
          <label for="hub-acc-asset-class" title="Usado na tela Tudo o que temos">Onde o dinheiro fica</label>
          <select id="hub-acc-asset-class">
            ${catalogOptionsHtml(HUB_ASSET_CLASSES, acc.asset_class || 'checking')}
          </select>
        </div>
      </div>

      <div id="hub-credit-fields">
        <div class="form-row form-row-3">
          <div class="form-group">
            <label for="hub-acc-credit-limit">Limite do cartão (R$)</label>
            <input type="number" id="hub-acc-credit-limit" step="0.01" min="0" value="${H(acc.credit_limit || '')}" placeholder="0,00">
          </div>
          <div class="form-group">
            <label for="hub-acc-closing-day">Dia que a fatura fecha</label>
            <input type="number" id="hub-acc-closing-day" min="1" max="31" value="${H(acc.closing_day || '')}" placeholder="15">
          </div>
          <div class="form-group">
            <label for="hub-acc-due-day">Dia que vence</label>
            <input type="number" id="hub-acc-due-day" min="1" max="31" value="${H(acc.due_day || '')}" placeholder="22">
          </div>
        </div>
      </div>

      <div id="hub-benefit-fields">
        <div class="form-row">
          <div class="form-group">
            <label for="hub-acc-benefit-type">Tipo do benefício</label>
            <select id="hub-acc-benefit-type">
              ${catalogOptionsHtml(BENEFIT_TYPES, acc.benefit_type || 'va')}
            </select>
          </div>
          <div class="form-group">
            <label for="hub-acc-benefit-balance">Saldo hoje (R$)</label>
            <input type="number" id="hub-acc-benefit-balance" step="0.01" value="${H(acc.balance || 0)}" placeholder="0,00">
          </div>
        </div>
        <div class="form-row form-row-3">
          <div class="form-group">
            <label for="hub-acc-benefit-credit">Recarga por mês (R$)</label>
            <input type="number" id="hub-acc-benefit-credit" step="0.01" value="${H(acc.benefit_monthly_credit || '')}" placeholder="Ex: 800,00">
          </div>
          <div class="form-group">
            <label for="hub-acc-benefit-day">Dia da recarga</label>
            <input type="number" id="hub-acc-benefit-day" min="1" max="31" value="${H(acc.benefit_credit_day || 1)}">
          </div>
          <div class="form-group">
            <label for="hub-acc-card-last-digits">Últimos 4 números</label>
            <input type="text" id="hub-acc-card-last-digits" maxlength="4" inputmode="numeric" value="${H(acc.card_last_digits || '')}" placeholder="Ex: 1234">
          </div>
        </div>
      </div>

      <div id="hub-debit-fields">
        <div class="form-row form-row-3">
          <div class="form-group">
            <label for="hub-acc-balance">Saldo hoje (R$)</label>
            <input type="number" id="hub-acc-balance" step="0.01" value="${H(acc.balance || 0)}">
          </div>
          <div class="form-group">
            <label for="hub-acc-agency">Agência <small>(opcional)</small></label>
            <input type="text" id="hub-acc-agency" value="${H(acc.agency || '')}" placeholder="0001">
          </div>
          <div class="form-group">
            <label for="hub-acc-number">Número da conta <small>(opcional)</small></label>
            <input type="text" id="hub-acc-number" value="${H(acc.account_number || '')}" placeholder="00000-0">
          </div>
        </div>

        <details class="more-options" ${(acc.overdraft_limit || acc.banricompras_limit || acc.credit_minuto_limit) ? 'open' : ''}>
          <summary>Limites extras do banco (opcional)</summary>
          <div class="form-row form-row-3">
            <div class="form-group">
              <label for="hub-acc-overdraft">Cheque especial (R$)</label>
              <input type="number" id="hub-acc-overdraft" step="0.01" min="0" value="${H(acc.overdraft_limit || '')}" placeholder="0,00">
            </div>
            <div class="form-group">
              <label for="hub-acc-banricompras">Banricompras (R$)</label>
              <input type="number" id="hub-acc-banricompras" step="0.01" min="0" value="${H(acc.banricompras_limit || '')}" placeholder="0,00">
            </div>
            <div class="form-group">
              <label for="hub-acc-credit-minuto">Crédito Minuto (R$)</label>
              <input type="number" id="hub-acc-credit-minuto" step="0.01" min="0" value="${H(acc.credit_minuto_limit || '')}" placeholder="0,00">
            </div>
          </div>
        </details>
      </div>

      <div class="ah-save">
        <button type="button" class="btn btn-primary" id="btn-hub-save-account">Salvar</button>
      </div>
    </form>`;
}

/** Lê o formulário. Campos que não pertencem ao tipo escolhido vão vazios, para não deixar sobra do tipo anterior. */
function _readHubEditForm(acc) {
  const text = id => document.getElementById(id).value.trim();
  const money = id => parseFloat(text(id)) || 0;
  const int = id => parseInt(text(id)) || null;

  const type = text('hub-acc-type');
  const isCredit = type === 'credit';
  const isVoucher = type === 'voucher';
  const isDebit = !isCredit && !isVoucher;

  return {
    id: acc.id,
    name: text('hub-acc-name'),
    type,
    bank: text('hub-acc-bank'),
    user_id: int('hub-acc-user-id') || State.user.id,
    asset_class: text('hub-acc-asset-class'),
    balance: isVoucher ? money('hub-acc-benefit-balance') : isDebit ? money('hub-acc-balance') : 0,
    credit_limit: isCredit ? money('hub-acc-credit-limit') : null,
    closing_day: isCredit ? int('hub-acc-closing-day') : null,
    due_day: isCredit ? int('hub-acc-due-day') : null,
    benefit_type: isVoucher ? text('hub-acc-benefit-type') : null,
    benefit_monthly_credit: isVoucher ? money('hub-acc-benefit-credit') : null,
    benefit_credit_day: isVoucher ? (int('hub-acc-benefit-day') || 1) : null,
    card_last_digits: isVoucher ? (text('hub-acc-card-last-digits') || null) : null,
    agency: isDebit ? (text('hub-acc-agency') || null) : null,
    account_number: isDebit ? (text('hub-acc-number') || null) : null,
    overdraft_limit: isDebit ? money('hub-acc-overdraft') : 0,
    banricompras_limit: isDebit ? money('hub-acc-banricompras') : 0,
    credit_minuto_limit: isDebit ? money('hub-acc-credit-minuto') : 0
  };
}

function bindHubEditForm(acc, onSaved) {
  showAccountTypeFields('hub', acc.type);
  document.getElementById('hub-acc-type').onchange = (e) => showAccountTypeFields('hub', e.target.value);

  document.getElementById('btn-hub-save-account').onclick = async () => {
    const payload = _readHubEditForm(acc);
    if (!payload.name) return toast('Digite um nome para a conta', 'error');
    try {
      await window.api.accounts.update(payload);
      toast('Dados salvos!');
      onSaved();
    } catch (err) {
      toast('Não deu para salvar: ' + (err.message || err), 'error');
    }
  };
}
