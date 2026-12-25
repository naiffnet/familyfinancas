/**
 * src/renderer/features/house/house-modals.js
 * Janelas de "Nossa Casa": marcar ajuda, conferir, combinar com o filho e dividir um passeio.
 */
const _houseFooter = (label) => `
  <div class="modal-footer" style="padding:0;border:none;margin-top:12px">
    <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
    <button type="button" class="btn btn-primary" id="house-save">${label}</button>
  </div>`;

/** Liga o botão principal, sem deixar salvar duas vezes enquanto o servidor responde. */
function _houseOnSave(run) {
  const btn = document.getElementById('house-save');
  btn.onclick = async () => {
    btn.disabled = true;
    try { await run(); } finally { btn.disabled = false; }
  };
}
const _houseVal = id => document.getElementById(id)?.value.trim() || '';
const _houseMoneyAccounts = async () => {
  const accounts = await window.api.accounts.getAll(State.user.id);
  return (Array.isArray(accounts) ? accounts : []).filter(a => a.type !== 'credit');
};

/** O filho diz que deu dinheiro, pagou uma conta ou quer ajudar numa meta da família. */
async function openHouseHelpModal({ kind = 'money', goal = null, noAccount = false }) {
  const accounts = noAccount ? [] : (await _houseMoneyAccounts()).filter(a => a.user_id === State.user.id);
  const isBill = kind === 'bill' && !goal;
  const title = goal ? `Ajudar: ${goal.name}` : isBill ? 'Paguei uma conta da casa' : 'Já dei o dinheiro';
  Modal.open(title, `
    <p class="more-options-hint">${isBill ? 'Conte qual conta você pagou.' : 'Conte quanto você entregou.'} Um responsável vai conferir.</p>
    <div class="form-group"><label for="house-amount">Quanto? (R$)</label><input type="number" id="house-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00"></div>
    ${isBill ? '<div class="form-group"><label for="house-desc">Qual conta?</label><input type="text" id="house-desc" maxlength="100" placeholder="Ex: Luz, internet, mercado"></div>' : ''}
    <div class="form-group"><label for="house-date">Quando?</label><input type="date" id="house-date" value="${fmt.dateDb(new Date())}"></div>
    ${accounts.length ? `
    <div class="form-group">
      <label for="house-account">De onde saiu o dinheiro?</label>
      <select id="house-account">${optionsHtml(accounts, accounts[0].id)}<option value="">Não quero descontar de nenhuma conta</option></select>
    </div>` : ''}
    ${_houseFooter('Marcar')}`);
  _houseOnSave(async () => {
    const amount = parseFloat(_houseVal('house-amount'));
    if (!(amount > 0)) { toast('Digite o valor', 'error'); return; }
    if (isBill && !_houseVal('house-desc')) { toast('Diga qual conta foi', 'error'); return; }
    await _houseDo(window.api.house.create({
      kind, amount, date: _houseVal('house-date'), description: _houseVal('house-desc'),
      accountId: Number(_houseVal('house-account')) || null, familyGoalId: goal?.id || null,
    }), 'Marcado! Um responsável vai conferir.');
  });
}

/** O responsável confirma. Dinheiro: em que conta entrou. Conta paga: qual conta da casa ela quitou. */
async function openHouseReviewModal(item) {
  const isMoney = item.kind === 'money';
  const options = isMoney ? await _houseMoneyAccounts() : await window.api.house.getOpenBills({ contributionId: item.id });
  const none = isMoney ? 'Só anotar, sem mexer em nenhuma conta' : 'Nenhuma destas: só anotar a ajuda';
  const label = isMoney ? 'Em qual conta o dinheiro entrou?' : 'Qual conta da casa foi paga?';
  Modal.open('Foi para a casa', `
    <p class="more-options-hint"><strong>${H(_houseFirst(item.user_name))}</strong> · ${H(item.description)} · <b class="money-num">${fmt.currency(item.amount)}</b></p>
    <div class="form-group">
      <label for="house-target">${label}</label>
      <select id="house-target">
        ${optionsHtml(options, options[0]?.id, o => (isMoney ? H(o.name) : `${H(o.description)} · ${fmt.currency(o.amount)} · vence ${fmt.date(o.date)}`))}
        <option value="">${none}</option>
      </select>
    </div>
    <p class="more-options-hint">${isMoney
      ? 'O valor entra na conta escolhida e passa a contar na renda da família.'
      : 'A conta escolhida fica como paga. O saldo da casa não muda, porque quem pagou foi o filho.'}</p>
    ${_houseFooter('Confirmar')}`);
  _houseOnSave(() => {
    const chosen = Number(_houseVal('house-target')) || null;
    return _houseDo(window.api.house.review({
      contributionId: item.id, decision: 'approve', [isMoney ? 'accountId' : 'billTransactionId']: chosen,
    }), `Conferido! ${_houseFirst(item.user_name)} vai ver que deu certo.`);
  });
}

function openHouseRejectModal(item) {
  Modal.open('Foi gasto pessoal', `
    <p class="more-options-hint"><strong>${H(_houseFirst(item.user_name))}</strong> · ${H(item.description)} · <b class="money-num">${fmt.currency(item.amount)}</b> não vai contar como ajuda para a casa.</p>
    <div class="form-group"><label for="house-note">Explique com carinho <small>(se quiser)</small></label><input type="text" id="house-note" maxlength="200" placeholder="Ex: Esse lanche foi só seu, tudo bem?"></div>
    ${_houseFooter('Salvar')}`);
  _houseOnSave(() => _houseDo(window.api.house.review({ contributionId: item.id, decision: 'reject', note: _houseVal('house-note') }), 'Salvo. O filho vê a sua explicação.'));
}

async function openHouseSettingsModal(member) {
  const perm = await window.api.permissions.get(member.id);
  Modal.open(`Combinar com ${_houseFirst(member.name)}`, `${housePermissionsHtml(perm)}${_houseFooter('Salvar')}`);
  _houseOnSave(() => _houseDo(window.api.permissions.update({ targetUserId: member.id, ...readHousePermissions() }), 'Combinado salvo!'));
}

async function openHouseOutingModal() {
  const [users, accounts] = await Promise.all([window.api.auth.getUsers(), window.api.accounts.getAll(State.user.id)]);
  const family = (Array.isArray(users) ? users : []).filter(u => u.family_id === State.user.family_id);
  const row = (label = '', each = true) => `
    <div class="nc-outing-row">
      <input type="text" class="outing-label" aria-label="O que foi" maxlength="60" placeholder="Ex: Rodízio" value="${label}">
      <input type="number" class="outing-amount" aria-label="Valor" step="0.01" min="0" inputmode="decimal" placeholder="R$ 0,00">
      <select class="outing-each" aria-label="Esse valor é"><option value="1" ${each ? 'selected' : ''}>por pessoa</option><option value="" ${each ? '' : 'selected'}>no total</option></select>
    </div>`;
  Modal.open('Dividir um passeio', `
    <div class="form-row">
      <div class="form-group"><label for="outing-name">Qual passeio?</label><input type="text" id="outing-name" maxlength="80" placeholder="Ex: Rodízio de pizza"></div>
      <div class="form-group"><label for="outing-date">Quando?</label><input type="date" id="outing-date" value="${fmt.dateDb(new Date())}"></div>
    </div>
    <div class="form-group"><label>Quem foi?</label>
      <div class="nc-checks">${family.map(u => `<label><input type="checkbox" class="outing-person" value="${u.id}" checked> ${H(_houseFirst(u.name))}</label>`).join('')}</div>
    </div>
    <div class="form-group"><label for="outing-guests">Convidados de fora da família</label><input type="number" id="outing-guests" min="0" max="50" step="1" value="0" inputmode="numeric"></div>
    <div class="form-group"><label>Quanto custou?</label>
      <div id="outing-rows">${row()}${row('Gasolina', false)}</div>
      <button type="button" class="btn btn-ghost btn-sm" id="outing-add">+ Outro gasto</button>
    </div>
    <p class="nc-outing-total" id="outing-total" aria-live="polite"></p>
    <div class="form-group"><label for="outing-account">Lançar esse gasto em alguma conta?</label>
      <select id="outing-account"><option value="">Não, eu já anotei (ou só quero dividir)</option>${optionsHtml(Array.isArray(accounts) ? accounts : [], null)}</select>
    </div>
    ${_houseFooter('Salvar')}`);

  const body = document.getElementById('modal-body');
  const read = () => ({
    people: [...body.querySelectorAll('.outing-person:checked')].map(i => Number(i.value)),
    guests: Math.max(0, parseInt(_houseVal('outing-guests'), 10) || 0),
    items: [...body.querySelectorAll('.nc-outing-row')].map(r => ({
      label: r.querySelector('.outing-label').value.trim(),
      amount: parseFloat(r.querySelector('.outing-amount').value) || 0,
      each: r.querySelector('.outing-each').value ? 1 : 0,
    })).filter(i => i.amount > 0),
  });
  const update = () => {
    const { people, guests, items } = read();
    const count = people.length + guests;
    const total = items.reduce((sum, i) => sum + (i.each ? i.amount * count : i.amount), 0);
    document.getElementById('outing-total').innerHTML = total > 0 && count
      ? `Total <b class="money-num">${fmt.currency(total)}</b> · <b class="money-num">${fmt.currency(total / count)}</b> para cada uma das ${count} pessoas`
      : 'Marque quem foi e digite os valores: a conta aparece aqui.';
  };
  body.querySelectorAll('input, select').forEach(el => { el.oninput = update; });
  document.getElementById('outing-add').onclick = () => {
    document.getElementById('outing-rows').insertAdjacentHTML('beforeend', row('', false));
    document.querySelectorAll('#outing-rows input, #outing-rows select').forEach(el => { el.oninput = update; });
  };
  update();
  _houseOnSave(() => _houseDo(window.api.house.createOuting({
    ...read(), name: _houseVal('outing-name'), date: _houseVal('outing-date'), accountId: Number(_houseVal('outing-account')) || null,
  }), 'Passeio dividido!'));
}
