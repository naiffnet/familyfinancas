// ════════════════════════════════════════
// COFRINHOS & SONHOS — metas em linguagem simples
// (o cálculo de quanto guardar por mês e do rendimento vem de goals.getSimulations)
// ════════════════════════════════════════

const GOAL_TYPES_SIMPLE = {
  general: { label: '🎯 Outro objetivo' },
  emergency_fund: { label: '🛡️ Reserva para emergências' },
  dream: { label: '✨ Sonho ou viagem' },
  purchase: { label: '🚗 Compra grande' },
  debt_payoff: { label: '💳 Pagar dívida' },
  investment: { label: '📈 Investimento' }
};

// Atalhos para quem nunca criou um cofrinho
const GOAL_STARTERS = [
  { name: 'Reserva para emergências', goal_type: 'emergency_fund', icon: '🛡️', color: '#3b82f6' },
  { name: 'Viagem da família', goal_type: 'dream', icon: '✈️', color: '#f59e0b' },
  { name: 'Carro ou moto', goal_type: 'purchase', icon: '🚗', color: '#ec4899' },
  { name: 'Reforma da casa', goal_type: 'purchase', icon: '🏠', color: '#10b981' }
];

const CHILD_GOAL_STARTERS = [
  { name: 'Jogo', goal_type: 'purchase', icon: '🎮', color: '#8b5cf6' },
  { name: 'Celular', goal_type: 'purchase', icon: '📱', color: '#3b82f6' },
  { name: 'Passeio', goal_type: 'dream', icon: '🏖️', color: '#f59e0b' },
  { name: 'Presente', goal_type: 'purchase', icon: '🎁', color: '#ec4899' }
];

function _goalDeadlineText(g) {
  if (!g.deadline) return 'Sem data marcada';
  const [y, m] = String(g.deadline).split('-').map(Number);
  const when = `${(MONTHS[m - 1] || '').toLowerCase()} de ${y}`;
  if (g.deadline < fmt.dateDb(new Date())) return `A data (${when}) já passou`;
  const n = Number(g.monthsRemaining) || 0;
  return `Até ${when} · ${n === 1 ? 'falta 1 mês' : `faltam ${n} meses`}`;
}

function _goalTip(g) {
  if (g.is_completed || g.remainingAmount <= 0) return '<div class="gs-tip ok">🎉 Conseguiu! O dinheiro todo já está guardado.</div>';
  if (!g.deadline) return '<div class="gs-tip">Guarde quando puder. Se marcar uma data, o app diz quanto separar por mês.</div>';
  if (g.deadline < fmt.dateDb(new Date())) return '<div class="gs-tip warn">A data já passou. Que tal marcar uma nova data em ✏️?</div>';
  const yieldLine = g.yield_rate > 0 && g.projectedYield > 0
    ? `<small>Rendendo ${H(g.yield_rate)}% ao ano, o dinheiro ganha cerca de ${fmt.currency(g.projectedYield)} até lá.</small>` : '';
  if (!(g.suggestedMonthlyDeposit > 0)) return `<div class="gs-tip ok">Só com o rendimento já chega lá no prazo. ${yieldLine}</div>`;
  return `<div class="gs-tip">Guarde <strong>${fmt.currency(g.suggestedMonthlyDeposit)} por mês</strong> para chegar lá na data. ${yieldLine}</div>`;
}

function _goalCard(g) {
  const pct = Number(g.progressPct) || 0;
  const done = !!g.is_completed || g.remainingAmount <= 0;
  const type = GOAL_TYPES_SIMPLE[g.goal_type] || GOAL_TYPES_SIMPLE.general;
  return `
    <article class="gs-card${done ? ' is-done' : ''}" style="--goal:${H(g.color || '#10b981')}">
      <header class="gs-card-head">
        <span class="gs-card-icon" aria-hidden="true">${H(g.icon || '🎯')}</span>
        <div class="gs-card-title">
          <div class="gs-card-name">${H(g.name)}</div>
          <div class="gs-card-type">${g.is_family ? '🏡 Meta da família' : type.label}</div>
        </div>
        ${done ? '<span class="gs-chip">✅ Conseguiu</span>' : ''}
      </header>
      <div class="gs-card-amount">
        <b class="money-num">${fmt.currency(g.current_amount)}</b>
        <span>guardados de ${fmt.currency(g.target_amount)}</span>
      </div>
      <div class="gs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="Quanto já foi guardado"><span style="width:${pct}%"></span></div>
      <div class="gs-card-meta">
        <span><strong>${pct.toFixed(0)}%</strong>${done ? '' : ` · faltam ${fmt.currency(g.remainingAmount)}`}</span>
        <span>${_goalDeadlineText(g)}</span>
      </div>
      ${_goalTip(g)}
      ${g.helpers?.length ? `<div class="gs-card-meta"><span>Quem ajudou: ${g.helpers.map(h => `${H(h.name.split(' ')[0])} ${fmt.currency(h.amount)}`).join(' · ')}</span></div>` : ''}
      ${canEditOwned(g) ? '' : `
      <footer class="gs-card-actions">${done ? '' : `<button type="button" class="btn btn-primary btn-sm goal-help" data-id="${H(g.id)}">Quero ajudar</button>`}</footer>`}
      <footer class="gs-card-actions" ${canEditOwned(g) ? '' : 'hidden'}>
        ${done ? '' : `<button type="button" class="btn btn-primary btn-sm goal-deposit" data-id="${H(g.id)}">+ Guardar dinheiro</button>`}
        <button type="button" class="btn btn-ghost btn-sm btn-icon goal-edit" data-id="${H(g.id)}" title="Editar" aria-label="Editar ${H(g.name)}">✏️</button>
        <button type="button" class="btn btn-ghost btn-sm btn-icon goal-delete" data-id="${H(g.id)}" title="Excluir" aria-label="Excluir ${H(g.name)}">🗑</button>
      </footer>
    </article>`;
}

function _goalSummary(goals) {
  const active = goals.filter(g => !g.is_completed && g.remainingAmount > 0);
  const saved = goals.reduce((s, g) => s + (Number(g.current_amount) || 0), 0);
  const missing = active.reduce((s, g) => s + (Number(g.remainingAmount) || 0), 0);
  const today = fmt.dateDb(new Date());
  const perMonth = active.filter(g => g.deadline && g.deadline >= today).reduce((s, g) => s + (Number(g.suggestedMonthlyDeposit) || 0), 0);
  const doneCount = goals.length - active.length;
  return `
    <section class="gs-summary" aria-label="Resumo dos cofrinhos">
      <div class="gs-sum-item ok"><span>Já guardado</span><b class="money-num">${fmt.currency(saved)}</b></div>
      <div class="gs-sum-item"><span>Falta juntar</span><b class="money-num">${fmt.currency(missing)}</b></div>
      <div class="gs-sum-item"><span>Separar por mês</span><b class="money-num">${fmt.currency(perMonth)}</b></div>
      <p class="gs-sum-caption">${active.length
        ? `${active.length} ${active.length === 1 ? 'cofrinho em andamento' : 'cofrinhos em andamento'}${doneCount ? ` e ${doneCount} já ${doneCount === 1 ? 'conseguido' : 'conseguidos'} 🎉` : ''}. ${perMonth > 0 ? 'Separe esse valor logo que o dinheiro entrar, antes de gastar.' : ''}`
        : 'Todos os cofrinhos chegaram lá! 🎉 Que tal criar o próximo sonho?'}</p>
    </section>`;
}

async function renderGoals() {
  const page = document.getElementById('page-goals');
  const goals = await window.api.goals.getSimulations(State.user.id);
  const list = Array.isArray(goals) ? goals : [];
  const isChild = State.user.profile_type > 2;
  // No resumo do filho entra só o que é dele; a meta da família é de todos
  const ownGoals = isChild ? list.filter(g => g.user_id === State.user.id) : list;
  const starterList = isChild ? CHILD_GOAL_STARTERS : GOAL_STARTERS;
  const hasEmergency = isChild || list.some(g => g.goal_type === 'emergency_fund' || /reserva|emerg[eê]ncia/i.test(g.name || ''));

  const starters = (items) => `
    <div class="gs-starters">
      ${items.map((s, i) => `<button type="button" class="gs-starter" data-starter="${i}"><span aria-hidden="true">${s.icon}</span> ${H(s.name)}</button>`).join('')}
    </div>`;

  const activeGoalsTab = State.currentGoalsTab === 'loans' ? 'loans' : 'goals';

  page.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">Cofrinhos & Sonhos</h2>
        <p class="page-subtitle">Junte dinheiro para cada sonho e acompanhe valores emprestados ou a receber.</p>
      </div>
      ${activeGoalsTab === 'loans'
        ? '<button class="btn btn-primary" id="btn-new-loan">+ Registrar empréstimo</button>'
        : '<button class="btn btn-primary" id="btn-new-goal">+ Novo cofrinho</button>'}
    </div>
    <div class="report-tabs" id="goals-tabs" style="margin-bottom:16px;">
      <button type="button" class="report-tab ${activeGoalsTab === 'goals' ? 'active' : ''}" data-gtab="goals">🎯 Cofrinhos & Sonhos</button>
      <button type="button" class="report-tab ${activeGoalsTab === 'loans' ? 'active' : ''}" data-gtab="loans">🤝 Emprestado / A Receber <span id="goals-loans-badge"></span></button>
    </div>
    <div id="goals-loans-container" ${activeGoalsTab === 'loans' ? '' : 'hidden'}></div>
    <div id="goals-main-container" ${activeGoalsTab === 'loans' ? 'hidden' : ''}>
    ${list.length === 0 ? `
      <div class="gs-empty">
        <div class="gs-empty-icon" aria-hidden="true">🐷</div>
        <div class="gs-empty-title">${isChild ? 'O que você quer comprar?' : 'Para o que a família quer juntar dinheiro?'}</div>
        <p>Escolha um começo rápido ou crie o seu. Você diz quanto quer juntar e até quando; o app calcula quanto guardar por mês.</p>
        ${starters(starterList)}
        <button type="button" class="btn btn-secondary" id="btn-new-goal-empty">+ Criar outro cofrinho</button>
      </div>` : `
      ${ownGoals.length ? _goalSummary(ownGoals) : ''}
      ${!hasEmergency ? `
        <div class="gs-hint">
          <span>🛡️ <strong>Dica:</strong> antes dos sonhos, tenha uma reserva para emergências (o ideal são 3 meses das contas básicas). Ela evita juros quando algo dá errado.</span>
          <button type="button" class="btn btn-secondary btn-sm gs-starter" data-starter="0">Criar reserva</button>
        </div>` : ''}
      <div class="gs-grid">${list.map(_goalCard).join('')}</div>`}
    </div>`;

  page.querySelectorAll('#goals-tabs .report-tab').forEach(btn => {
    btn.onclick = () => {
      State.currentGoalsTab = btn.dataset.gtab;
      renderGoals();
    };
  });

  const updateLoansBadge = (count) => {
    const b = document.getElementById('goals-loans-badge');
    if (b) b.textContent = count > 0 ? `(${count})` : '';
  };

  if (activeGoalsTab === 'loans') {
    const loansContainer = document.getElementById('goals-loans-container');
    const btnNewLoan = document.getElementById('btn-new-loan');
    if (btnNewLoan) btnNewLoan.onclick = () => openLoanModal(() => renderLoansSection(loansContainer, updateLoansBadge));
    await renderLoansSection(loansContainer, updateLoansBadge);
    return;
  }

  // Atualiza contador discreto na aba de empréstimos mesmo estando na aba Cofrinhos
  window.api.loans?.getAll?.(State.user.id).then(d => updateLoansBadge(d?.openCount || 0)).catch(() => {});

  page.querySelector('#btn-new-goal').onclick = () => openGoalModal(null);
  const btnNewGoalEmpty = page.querySelector('#btn-new-goal-empty');
  if (btnNewGoalEmpty) btnNewGoalEmpty.onclick = () => openGoalModal(null);
  page.querySelectorAll('.gs-starter').forEach(btn => {
    btn.onclick = () => openGoalModal(null, starterList[Number(btn.dataset.starter)] || null);
  });
  page.querySelectorAll('.goal-deposit').forEach(btn => { btn.onclick = () => openGoalDepositModal(parseInt(btn.dataset.id), list); });
  page.querySelectorAll('.goal-help').forEach(btn => {
    btn.onclick = () => openHouseHelpModal({ goal: list.find(g => g.id === Number(btn.dataset.id)), noAccount: State.permissions.private_space !== 1 });
  });
  page.querySelectorAll('.goal-edit').forEach(btn => { btn.onclick = () => openGoalModal(list.find(g => g.id === parseInt(btn.dataset.id))); });
  page.querySelectorAll('.goal-delete').forEach(btn => {
    btn.onclick = async () => {
      const g = list.find(x => x.id === parseInt(btn.dataset.id));
      const ok = await Modal.confirm(`Excluir o cofrinho "${g?.name || ''}"? O histórico do que foi guardado nele também some.`);
      if (!ok) return;
      await window.api.goals.delete(parseInt(btn.dataset.id));
      toast('Cofrinho excluído');
      renderGoals();
    };
  });
}

function openGoalModal(goal, preset = null) {
  const isEdit = !!goal;
  const base = goal || preset || {};
  let icon = base.icon || '🎯';
  let color = base.color || '#10b981';
  const typeOptions = Object.entries(GOAL_TYPES_SIMPLE)
    .map(([v, t]) => `<option value="${v}" ${(base.goal_type || 'general') === v ? 'selected' : ''}>${t.label}</option>`).join('');
  Modal.open(isEdit ? 'Editar cofrinho' : 'Novo cofrinho', `
    <div class="form-group"><label for="goal-name">Para quê?</label><input type="text" id="goal-name" placeholder="Ex: Viagem de férias, Reserva, Reforma" value="${H(base.name || '')}"></div>

    <div class="form-row">
      <div class="form-group"><label for="goal-target">Quanto quer juntar (R$)</label><input type="number" id="goal-target" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 5000,00" value="${H(base.target_amount || '')}"></div>
      <div class="form-group"><label for="goal-deadline">Até quando? <small>(opcional)</small></label><input type="date" id="goal-deadline" value="${H(base.deadline || '')}"></div>
    </div>

    ${State.user.profile_type <= 2 ? `
    <label class="terms-gate-check">
      <input type="checkbox" id="goal-family" ${base.is_family ? 'checked' : ''}>
      <span>É uma meta da família: todos acompanham e podem ajudar</span>
    </label>` : ''}

    <details class="more-options" ${base.yield_rate ? 'open' : ''}>
      <summary>Mais opções</summary>
      <div class="form-group"><label for="goal-type">Tipo de cofrinho</label><select id="goal-type">${typeOptions}</select></div>
      <div class="form-group">
        <label for="goal-yield">O dinheiro rende? Quanto por ano (%)</label>
        <input type="number" id="goal-yield" step="0.1" min="0" inputmode="decimal" placeholder="Ex: 6" value="${H(base.yield_rate || '')}">
        <small style="display:block;margin-top:6px;color:var(--text-muted)">Se o dinheiro fica na poupança ou numa conta que rende, coloque o % ao ano que o banco informa. Se não souber, deixe em branco.</small>
      </div>
      <div class="form-group"><label>Desenho</label><div class="icon-picker" id="goal-icon-picker">${['🎯','🛡️','✈️','🚗','🏠','💊','📚','💍','🎓','🏖️','💻','🎸','🌍','📱','🐕','📈'].map(i => `<button type="button" class="icon-btn ${icon === i ? 'selected' : ''}" data-icon="${i}">${i}</button>`).join('')}</div></div>
    <div class="form-group"><label>Cor</label><div class="color-picker" id="goal-color-picker">${colorSwatchesHtml(color)}</div></div>
    </details>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="goal-cancel">Cancelar</button>
      <button class="btn btn-primary" id="goal-save">${isEdit ? 'Salvar' : 'Criar cofrinho'}</button>
    </div>`);

  bindPicker('goal-icon-picker', v => { icon = v; });
  bindPicker('goal-color-picker', v => { color = v; });
  document.getElementById('goal-cancel').onclick = Modal.close;
  document.getElementById('goal-save').onclick = async () => {
    const name = document.getElementById('goal-name').value.trim();
    const target_amount = parseFloat(document.getElementById('goal-target').value);
    const goal_type = document.getElementById('goal-type').value;
    const yield_rate = parseFloat(document.getElementById('goal-yield').value) || 0;

    if (!name || !target_amount || target_amount <= 0) { toast('Diga para quê e quanto quer juntar', 'error'); return; }
    const data = {
      user_id: State.user.id,
      name,
      target_amount,
      current_amount: goal?.current_amount || 0,
      deadline: document.getElementById('goal-deadline').value || null,
      goal_type,
      is_family: document.getElementById('goal-family')?.checked ? 1 : 0,
      yield_rate,
      color,
      icon
    };

    let res;
    if (isEdit) {
      data.id = goal.id;
      res = await window.api.goals.update(data);
      if (res && res.error) { toast('Não deu para salvar: ' + res.error, 'error'); return; }
      toast('Cofrinho atualizado');
    } else {
      res = await window.api.goals.create(data);
      if (res && res.error) { toast('Não deu para criar: ' + res.error, 'error'); return; }
      toast('Cofrinho criado! 🎉');
    }
    Modal.close(); renderGoals();
  };
}

function openGoalDepositModal(goalId, goals) {
  const goal = goals.find(g => g.id === goalId);
  if (!goal) return;
  const suggestion = goal.suggestedMonthlyDeposit > 0 ? Math.min(goal.suggestedMonthlyDeposit, goal.remainingAmount) : '';
  Modal.open(`Guardar em ${goal.icon} ${goal.name}`, `
    <div style="text-align:center;margin-bottom:16px">
      <div style="font-size:36px" aria-hidden="true">${H(goal.icon)}</div>
      <div style="color:var(--text-secondary);font-size:14px">${fmt.currency(goal.current_amount)} guardados de ${fmt.currency(goal.target_amount)}</div>
    </div>
    <div class="form-group">
      <label for="dep-amount">Quanto você guardou? (R$)</label>
      <input type="number" id="dep-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00" value="${H(suggestion ? suggestion.toFixed(2) : '')}" autofocus>
      ${suggestion ? `<small style="display:block;margin-top:6px;color:var(--text-muted)">Sugestão do mês: ${fmt.currency(suggestion)}</small>` : ''}
    </div>
    <p class="more-options-hint">Aqui você só anota o que separou. O saldo da conta não muda.</p>
    <div class="form-group"><label for="dep-note">Anotação <small>(opcional)</small></label><input type="text" id="dep-note" placeholder="Ex: Separei do salário"></div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="dep-cancel">Cancelar</button>
      <button class="btn btn-primary" id="dep-save">Guardar</button>
    </div>`);
  document.getElementById('dep-cancel').onclick = Modal.close;
  document.getElementById('dep-save').onclick = async () => {
    const amount = parseFloat(document.getElementById('dep-amount').value);
    if (!amount || amount <= 0) { toast('Digite quanto você guardou', 'error'); return; }
    await window.api.goals.addDeposit({ goal_id: goalId, amount, note: document.getElementById('dep-note').value, date: fmt.dateDb(new Date()) });
    toast(amount >= goal.remainingAmount ? 'Conseguiu! Cofrinho completo 🎉' : 'Dinheiro guardado! 🎉');
    Modal.close(); renderGoals();
  };
}
