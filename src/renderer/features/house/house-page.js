/**
 * src/renderer/features/house/house-page.js
 * Tela "Nossa Casa". O filho vê o combinado, marca o que foi para a casa e acompanha o que o
 * responsável liberou; o adulto confere as ajudas, combina com cada filho e divide passeios.
 */
const HOUSE_STATUS = {
  pending:  { label: '⏳ Esperando conferir', cls: 'warn' },
  approved: { label: '✅ Foi para a casa', cls: 'ok' },
  rejected: { label: '↩️ Ficou como gasto seu', cls: 'bad' },
};

const _houseFirst = name => String(name || '').split(' ')[0];
const _housePct = (part, whole) => (whole > 0 ? Math.min(100, Math.round((part / whole) * 100)) : 0);
const _houseBar = (pct, label) => `
  <div class="nc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${label}"><span style="width:${pct}%"></span></div>`;
const _houseCard = (title, sub, body, action = '') => `
  <section class="nc-card">
    <header class="nc-card-head"><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}</div>${action}</header>
    ${body}
  </section>`;

async function renderHouse() {
  const page = document.getElementById('page-house');
  const isChild = State.user.profile_type > 2;
  const period = { month: State.currentMonth, year: State.currentYear };

  page.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">Nossa Casa</h2>
        <p class="page-subtitle">${isChild ? 'O que você ajuda na casa e como o dinheiro da família é usado.' : 'Quem ajuda com quanto, e para onde vai o dinheiro da família.'}</p>
      </div>
      <div id="house-period"></div>
    </div>
    <div id="house-content"><p class="nc-empty">Carregando…</p></div>`;
  page.querySelector('#house-period').replaceChildren(buildPeriodSelector(renderHouse));

  const [data, goals] = await Promise.all([
    isChild ? window.api.house.getMine(period) : window.api.house.getFamily(period),
    window.api.goals.getSimulations(State.user.id),
  ]);
  const content = page.querySelector('#house-content');
  if (!data || data.error) {
    content.innerHTML = '<p class="nc-empty">Não deu para abrir agora. Tente de novo.</p>';
    return;
  }
  const familyGoals = (Array.isArray(goals) ? goals : []).filter(g => g.is_family);
  content.innerHTML = isChild ? _houseChildHtml(data, familyGoals) : _houseFamilyHtml(data, familyGoals);
  _bindHouse(content, data, familyGoals);
}

// ── Visão do filho ─────────────────────
function _houseChildHtml(data, goals) {
  return `
    <div class="nc-privacy ${data.enabled ? 'is-private' : ''}">
      <span aria-hidden="true">${data.enabled ? '🔒' : '👀'}</span>
      <p>${data.enabled
        ? '<strong>Este espaço é seu.</strong> Suas contas, seus gastos e seus cofrinhos só você vê. A família só vê o que você marcar aqui como ajuda.'
        : '<strong>Seus responsáveis veem o que você anota no app.</strong> Se quiser um espaço só seu, converse com eles: eles ligam essa opção.'}</p>
    </div>
    ${data.enabled ? `<div class="nc-grid">${_houseMyDeal(data)}${_houseMyItems(data)}</div>${_houseMyExpenses(data)}` : ''}
    ${_houseGoals(goals, true)}
    ${data.house ? _houseSummaryHtml(data.house) : ''}`;
}

function _houseMyDeal({ target, approved, pending }) {
  const left = Math.max(0, target - approved);
  const done = target > 0 && left === 0;
  const text = !target
    ? 'Vocês ainda não combinaram um valor por mês. Mesmo assim, você pode marcar o que ajudou.'
    : done ? '👏 Combinado cumprido este mês! A família conta com você.'
      : `Falta <b class="money-num">${fmt.currency(left)}</b> para cumprir o combinado de <b class="money-num">${fmt.currency(target)}</b>.`;
  return _houseCard('Sua ajuda neste mês', '', `
    <div class="nc-big"><b class="money-num">${fmt.currency(approved)}</b>${target ? `<span>de ${fmt.currency(target)}</span>` : '<span>já conferidos</span>'}</div>
    ${target ? _houseBar(_housePct(approved, target), 'Quanto do combinado já foi cumprido') : ''}
    <p class="nc-text ${done ? 'is-done' : ''}">${text}</p>
    ${pending > 0 ? `<p class="nc-text">⏳ <b class="money-num">${fmt.currency(pending)}</b> esperando um responsável conferir.</p>` : ''}
    <div class="nc-actions">
      <button type="button" class="btn btn-primary" data-house="money">💵 Já dei o dinheiro</button>
      <button type="button" class="btn btn-secondary" data-house="bill">🧾 Paguei uma conta</button>
    </div>`);
}

function _houseItemHtml(item, action, who = '') {
  const status = HOUSE_STATUS[item.status];
  return `
    <li>
      <span class="nc-icon" aria-hidden="true">${item.goal_name ? '🎯' : item.kind === 'money' ? '💵' : '🧾'}</span>
      <span class="nc-item-text">
        <strong>${H(item.description)}</strong>
        <small>${[who, fmt.date(item.date)].filter(Boolean).map(H).join(' · ')}</small>
        ${status ? `<small class="nc-chip ${status.cls}">${status.label}</small>` : ''}
        ${item.note ? `<small>💬 ${H(item.note)}</small>` : ''}
      </span>
      <b class="money-num">${fmt.currency(item.amount)}</b>
      ${action}
    </li>`;
}

function _houseMyItems({ items }) {
  return _houseCard('O que você marcou', 'Um responsável confere cada um.', items.length
    ? `<ul class="nc-list">${items.map(i => _houseItemHtml(i, i.status === 'approved' ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-cancel="${i.id}">Tirar</button>`)).join('')}</ul>`
    : '<p class="nc-empty">Nada marcado neste mês ainda.</p>');
}

function _houseMyExpenses({ expenses }) {
  if (!expenses.length) return '';
  return _houseCard('Algum destes foi para a casa?', 'Só você vê esta lista. O que você marcar vai para um responsável conferir.', `
    <ul class="nc-list">${expenses.slice(0, 8).map(e => _houseItemHtml(e, `<button type="button" class="btn btn-secondary btn-sm" data-mark="${e.id}">Foi para a casa</button>`)).join('')}</ul>`);
}

// ── Visão do responsável ───────────────
function _houseFamilyHtml(data, goals) {
  const { pending, members, others } = data;
  return `
    ${pending.length ? _houseCard(`Para conferir (${pending.length})`, 'Diga se cada um foi mesmo para a casa. Só depois disso conta na renda da família.', `
      <ul class="nc-list">${pending.map(i => _houseItemHtml(i, `
        <span class="nc-review">
          <button type="button" class="btn btn-primary btn-sm" data-approve="${i.id}">Foi para a casa</button>
          <button type="button" class="btn btn-secondary btn-sm" data-reject="${i.id}">Foi gasto pessoal</button>
        </span>`, `${_houseFirst(i.user_name)} · ${i.goal_name ? 'quer ajudar a meta' : i.kind === 'money' ? 'entregou dinheiro' : 'pagou uma conta'}`)).join('')}</ul>`) : ''}
    ${members.length || others.length ? _houseCard('A ajuda de cada filho', 'Quem tem espaço só dele escolhe o que marcar. Você combina o valor e confere.', `
      <div class="nc-people">${members.map(_houseMemberHtml).join('')}${others.map(o => `
        <article class="nc-person">
          <header><strong>${H(_houseFirst(o.name))}</strong><button type="button" class="btn btn-secondary btn-sm" data-settings="${o.id}">Dar um espaço só dele(a)</button></header>
          <p class="nc-text">Hoje você vê tudo o que ${H(_houseFirst(o.name))} anota.</p>
        </article>`).join('')}</div>`) : ''}
    ${_houseGoals(goals, false)}
    ${_houseSummaryHtml(data.house, true)}`;
}

function _houseMemberHtml(m) {
  const done = m.target > 0 && m.approved >= m.target;
  return `
    <article class="nc-person">
      <header><strong>${H(_houseFirst(m.name))} 🔒</strong><button type="button" class="btn btn-ghost btn-sm" data-settings="${m.id}">Combinar</button></header>
      <div class="nc-big"><b class="money-num">${fmt.currency(m.approved)}</b><span>${m.target ? `de ${fmt.currency(m.target)}` : 'sem valor combinado'}</span></div>
      ${m.target ? _houseBar(_housePct(m.approved, m.target), `Quanto ${H(_houseFirst(m.name))} já cumpriu`) : ''}
      ${done ? '<p class="nc-text is-done">👏 Cumpriu o combinado. Que tal um elogio?</p>' : ''}
      ${m.items.length ? `<details><summary>Ver o que já foi conferido (${m.items.length})</summary><ul class="nc-list">${m.items.map(i =>
        _houseItemHtml(i.status === 'rejected' ? { ...i, status: null, note: `Gasto pessoal${i.note ? `: ${i.note}` : ''}` } : i, `<button type="button" class="btn btn-ghost btn-sm" data-undo="${i.id}">Desfazer</button>`)).join('')}</ul></details>` : ''}
    </article>`;
}

// ── Partes comuns ──────────────────────
function _houseGoals(goals, isChild) {
  if (!goals.length && isChild) return '';
  return _houseCard('🎯 Metas da família', 'Um sonho de todos: cada um ajuda como pode.', goals.length ? `
    <div class="nc-people">${goals.map(g => `
      <article class="nc-person">
        <header><strong>${H(g.icon || '🎯')} ${H(g.name)}</strong><span>${Math.round(g.progressPct)}%</span></header>
        ${_houseBar(Math.round(g.progressPct), 'Quanto já foi guardado')}
        <p class="nc-text"><b class="money-num">${fmt.currency(g.current_amount)}</b> de ${fmt.currency(g.target_amount)}</p>
        ${g.helpers?.length ? `<p class="nc-text">Quem ajudou: ${g.helpers.map(h => `${H(_houseFirst(h.name))} <b class="money-num">${fmt.currency(h.amount)}</b>`).join(' · ')}</p>` : ''}
        ${g.is_completed ? '<p class="nc-text is-done">🎉 A família conseguiu!</p>'
          : isChild ? `<button type="button" class="btn btn-primary btn-sm" data-goal="${g.id}">Quero ajudar</button>` : ''}
      </article>`).join('')}</div>`
    : '<p class="nc-empty">Nenhuma ainda. Pode ser uma viagem, uma TV nova, uma reforma.</p>',
  isChild ? '' : '<button type="button" class="btn btn-secondary btn-sm" data-house="goals">Criar ou mudar</button>');
}

function _houseSummaryHtml(h, isGuardian = false) {
  const top = h.categories[0]?.amount || 0;
  const people = h.full ? h.helpers : [];
  const parents = Math.max(0, h.spent - h.contributed);
  return `
    ${_houseCard('Para onde foi o dinheiro da casa', '', `
      <div class="nc-totals">
        <div><span>Já gastou</span><b class="money-num">${fmt.currency(h.spent)}</b></div>
        <div><span>Falta pagar</span><b class="money-num">${fmt.currency(h.owed)}</b></div>
        <div><span>Ajuda dos filhos</span><b class="money-num">${fmt.currency(h.contributed)}</b></div>
      </div>
      ${h.categories.length ? `<ul class="nc-cats">${h.categories.slice(0, 6).map(c => `
        <li><span>${H(c.icon)} ${H(c.name)}</span><b class="money-num">${fmt.currency(c.amount)}</b>${_houseBar(_housePct(c.amount, top), H(c.name))}</li>`).join('')}</ul>` : '<p class="nc-empty">Nenhum gasto da casa neste mês.</p>'}
      ${h.full ? '' : '<p class="nc-text">Aqui aparece só o resumo. Quer saber mais? Pergunte aos seus responsáveis.</p>'}`)}
    ${people.length ? _houseCard('Quem pagou o quê neste mês', 'Do total que a casa gastou.', `
      <ul class="nc-cats">${[...people.map(p => ({ name: _houseFirst(p.name), amount: p.amount })), { name: 'Responsáveis', amount: parents }].map(p => `
        <li><span>${H(p.name)}</span><b class="money-num">${p.amount > 0 ? fmt.currency(p.amount) : 'Nada neste mês'}</b>${_houseBar(_housePct(p.amount, h.spent), H(p.name))}</li>`).join('')}</ul>`) : ''}
    ${h.full && (isGuardian || h.outings.length) ? _houseCard('🍕 Passeios divididos', 'Quanto saiu para cada um.', h.outings.length ? `
      <div class="nc-people">${h.outings.map(o => `
        <article class="nc-person">
          <header><strong>${H(o.name)}</strong><span>${H(fmt.date(o.date))}</span></header>
          <div class="nc-big"><b class="money-num">${fmt.currency(o.perPerson)}</b><span>por pessoa</span></div>
          <p class="nc-text">${o.items.map(i => `${H(i.label)}: <b class="money-num">${fmt.currency(i.total)}</b>${i.each ? ` (${fmt.currency(i.amount)} cada)` : ''}`).join('<br>')}</p>
          <p class="nc-text">Total <b class="money-num">${fmt.currency(o.total)}</b> para ${o.count} ${o.count === 1 ? 'pessoa' : 'pessoas'}: ${o.people.map(n => H(_houseFirst(n))).join(', ')}${o.guests ? `${o.people.length ? ' e ' : ''}${o.guests} ${o.guests === 1 ? 'convidado' : 'convidados'}` : ''}.</p>
          ${isGuardian ? `<button type="button" class="btn btn-ghost btn-sm" data-outing="${o.id}">Apagar</button>` : ''}
        </article>`).join('')}</div>` : '<p class="nc-empty">Foi a um rodízio, cinema ou praia? Some tudo e veja quanto deu para cada um.</p>',
    isGuardian ? '<button type="button" class="btn btn-primary btn-sm" data-house="outing">Dividir um passeio</button>' : '') : ''}
    ${h.full && !isGuardian && h.expenses.length ? _houseCard('Cada gasto da casa', 'Seus responsáveis deixaram você ver tudo.', `
      <details><summary>Ver os ${h.expenses.length} gastos</summary><ul class="nc-list">${h.expenses.map(e => `
        <li><span class="nc-icon" aria-hidden="true">${H(e.icon)}</span><span class="nc-item-text"><strong>${H(e.description || 'Gasto')}</strong><small>${H(fmt.date(e.date))} · ${H(_houseFirst(e.user_name))}</small></span><b class="money-num">${fmt.currency(e.amount)}</b></li>`).join('')}</ul></details>`) : ''}`;
}

/** Chama a rota, avisa o que aconteceu e atualiza a tela. Devolve se deu certo. */
async function _houseDo(promise, message) {
  const res = await promise.catch(() => null);
  if (!res?.success) {
    toast(res?.error || 'Não deu para salvar. Tente de novo.', 'error');
    return false;
  }
  toast(message);
  Modal.close();
  refreshActiveView();
  return true;
}

function _bindHouse(root, data, goals) {
  const on = (key, fn) => root.querySelectorAll(`[data-${key}]`).forEach(btn => { btn.onclick = () => fn(btn.dataset[key]); });
  const api = window.api.house;
  const actions = {
    money: () => openHouseHelpModal({ kind: 'money' }),
    bill: () => openHouseHelpModal({ kind: 'bill' }),
    goals: () => navigate('goals'),
    outing: () => openHouseOutingModal(),
  };
  on('house', name => actions[name]());
  on('goal', id => openHouseHelpModal({ goal: goals.find(g => g.id === Number(id)), noAccount: !data.enabled }));
  on('mark', id => _houseDo(api.create({ transactionId: Number(id) }), 'Marcado! Um responsável vai conferir.'));
  on('cancel', async id => {
    if (await Modal.confirm('Tirar esta marcação? Se o app lançou um gasto junto com ela, ele também sai.', { confirmLabel: 'Tirar' })) {
      _houseDo(api.cancel({ contributionId: Number(id) }), 'Tirado.');
    }
  });
  on('approve', id => openHouseReviewModal(data.pending.find(i => i.id === Number(id))));
  on('reject', id => openHouseRejectModal(data.pending.find(i => i.id === Number(id))));
  on('undo', id => _houseDo(api.review({ contributionId: Number(id), decision: 'undo' }), 'Voltou para conferir.'));
  on('settings', id => openHouseSettingsModal([...data.members, ...data.others].find(m => m.id === Number(id))));
  on('outing', async id => {
    if (await Modal.confirm('Apagar este passeio? O gasto que ele lançou na conta também sai.')) {
      _houseDo(api.deleteOuting({ outingId: Number(id) }), 'Passeio apagado.');
    }
  });
}
