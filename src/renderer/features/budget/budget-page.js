/* ===
 * budget-page.js — tela "Limites de Gasto" em linguagem simples.
 * Foco: quanto ainda dá para gastar em cada coisa; a divisão 50-30-20 fica como ajuda opcional.
 */

const BUDGET_STATUS = {
  over: { label: 'Passou do limite', cls: 'bad' },
  near: { label: 'Quase no fim', cls: 'warn' },
  ok: { label: 'Tranquilo', cls: 'ok' }
};

// Nomes simples para os três grupos da divisão 50-30-20
const BUDGET_GROUPS_SIMPLE = {
  essential: { icon: '🏠', name: 'Contas básicas', desc: 'Casa, mercado, saúde, transporte e escola', ideal: 'até metade do que entra' },
  lifestyle: { icon: '🎉', name: 'Lazer e vontades', desc: 'Passeios, delivery, roupas, assinaturas', ideal: 'até 30% do que entra' },
  financial: { icon: '🐷', name: 'Guardado para o futuro', desc: 'Cofrinhos, reserva e investimentos', ideal: 'pelo menos 20% do que entra' }
};

function _budgetState(b) {
  const amount = Number(b.amount) || 0;
  const spent = Number(b.spent) || 0;
  const pct = amount > 0 ? (spent / amount) * 100 : 0;
  const key = pct >= 100 ? 'over' : pct >= 80 ? 'near' : 'ok';
  return { amount, spent, pct, left: amount - spent, key };
}

function _budgetSummary(budgets) {
  const states = budgets.map(_budgetState);
  const total = states.reduce((s, x) => s + x.amount, 0);
  const spent = states.reduce((s, x) => s + x.spent, 0);
  const over = states.filter(x => x.key === 'over').length;
  const near = states.filter(x => x.key === 'near').length;
  const left = total - spent;
  const pct = total > 0 ? Math.min(100, (spent / total) * 100) : 0;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const worst = budgets.map(b => ({ name: b.category_name, left: _budgetState(b).left })).sort((a, b) => a.left - b.left)[0];
  const sentence = over
    ? `🔴 ${H(worst.name)} ${worst.left < 0 ? `passou <b class="money-num">${fmt.currency(-worst.left)}</b> do limite` : 'chegou no limite'}${over > 1 ? `, e mais ${plural(over - 1, 'limite também passou', 'limites também passaram')}` : ''}. Segure esse gasto até o fim do mês.`
    : near
      ? `🟡 ${plural(near, 'limite está', 'limites estão')} quase no fim. Vá com calma nesses gastos.`
      : '🟢 Tudo dentro do combinado até agora.';
  return `
    <section class="bs-summary" aria-label="Resumo dos limites">
      <div class="bs-sum-item"><span>Limite do mês</span><b class="money-num">${fmt.currency(total)}</b></div>
      <div class="bs-sum-item"><span>Já gasto</span><b class="money-num">${fmt.currency(spent)}</b></div>
      <div class="bs-sum-item ${left >= 0 ? 'ok' : 'bad'}"><span>${left >= 0 ? 'Ainda cabe nos limites' : 'Passou'}</span><b class="money-num">${fmt.currency(Math.abs(left))}</b></div>
      <div class="bs-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="Quanto do limite total já foi gasto"><span class="${left < 0 ? 'bad' : (over || near) ? 'warn' : ''}" style="width:${pct.toFixed(1)}%"></span></div>
      <p class="bs-sum-caption">${sentence}</p>
    </section>`;
}

function _monthPacingInfo() {
  const now = new Date();
  const isCurrentMonth = State.currentYear === now.getFullYear() && State.currentMonth === (now.getMonth() + 1);
  if (!isCurrentMonth) return null;
  const daysInMonth = new Date(State.currentYear, State.currentMonth, 0).getDate();
  const todayDay = now.getDate();
  const daysLeft = Math.max(1, daysInMonth - todayDay + 1);
  const idealPct = Math.min(100, Math.round((todayDay / daysInMonth) * 1000) / 10);
  return { todayDay, daysInMonth, daysLeft, idealPct };
}

function _budgetCard(b, canEdit) {
  const s = _budgetState(b);
  const st = BUDGET_STATUS[s.key];
  const pacing = _monthPacingInfo();
  const paceStatus = pacing
    ? (s.left < 0 ? 'bad' : s.pct > pacing.idealPct + 12 ? 'warn' : 'ok')
    : null;
  const perDay = pacing && s.left > 0 ? s.left / pacing.daysLeft : 0;

  return `
    <article class="bs-card ${st.cls}">
      <header class="bs-card-head">
        <span class="bs-card-icon" aria-hidden="true">${H(b.icon || '🏷️')}</span>
        <div class="bs-card-name">${H(b.category_name)}</div>
        <span class="bs-chip ${st.cls}">${st.label}</span>
      </header>
      <div class="bs-card-main">
        ${s.left >= 0
          ? `<b class="money-num">${fmt.currency(s.left)}</b><span>ainda pode gastar</span>`
          : `<b class="money-num is-bad">${fmt.currency(-s.left)}</b><span>acima do limite</span>`}
      </div>
      <div class="bs-bar cf-bar-paced">
        <span class="${st.cls}" style="width:${Math.min(100, s.pct).toFixed(1)}%"></span>
        ${pacing ? `<i class="cf-pace-marker" style="left:${pacing.idealPct}%" title="Hoje: dia ${pacing.todayDay} de ${pacing.daysInMonth} (${Math.round(pacing.idealPct)}% do mês)"></i>` : ''}
      </div>
      ${pacing ? `
      <div class="cf-pace-row">
        <span class="cf-pace-badge ${paceStatus}">${paceStatus === 'ok' ? 'No ritmo do mês' : paceStatus === 'warn' ? 'Acima do ritmo' : 'Limite estourado'}</span>
        <span>${s.left > 0 ? `Disponível: <strong class="money-num">${fmt.currency(perDay)}/dia</strong> (${pacing.daysLeft}d)` : `Faltam ${pacing.daysLeft}d para virar o mês`}</span>
      </div>` : ''}
      <footer class="bs-card-foot">
        <span>Gastou ${fmt.currency(s.spent)} de ${fmt.currency(s.amount)} (${s.pct.toFixed(0)}%)</span>
        <button type="button" class="btn btn-ghost btn-sm bs-spending" data-category="${H(b.category_name)}">Ver gastos</button>
        ${canEdit ? `<button type="button" class="btn btn-ghost btn-sm bs-edit" data-cat-id="${Number(b.category_id) || 0}" data-amount="${Number(b.amount) || 0}" data-cat-name="${H(b.category_name)}">✏️ Mudar</button>` : ''}
      </footer>
    </article>`;
}

function _budgetSplit(r) {
  if (!r || !Array.isArray(r.groups)) return '';
  const base = r.totalIncome > 0 ? r.totalIncome : r.totalExpense;
  if (!(base > 0)) return '';
  const rows = r.groups.map(g => {
    const info = BUDGET_GROUPS_SIMPLE[g.id] || { icon: '•', name: g.name, desc: '', ideal: '' };
    const good = g.status === 'safe';
    const cls = good ? 'ok' : g.status === 'warning' ? 'warn' : 'bad';
    const label = g.id === 'financial'
      ? (good ? 'Bom' : 'Abaixo do ideal')
      : (good ? 'Bom' : g.status === 'warning' ? 'Um pouco acima' : 'Bem acima');
    const width = Math.min(100, Number(g.currentPct) || 0);
    const idealAt = Number(g.targetPct) || 0;
    return `
      <li class="bs-split-row">
        <div class="bs-split-top">
          <span><span aria-hidden="true">${info.icon}</span> <strong>${info.name}</strong> <small>${info.desc}</small></span>
          <span class="bs-chip ${cls}">${label}</span>
        </div>
        <div class="bs-split-bar"><span class="${cls}" style="width:${width}%"></span><i style="left:${idealAt}%" title="Ideal"></i></div>
        <div class="bs-split-foot">${fmt.currency(g.spent)} · ${Math.round(Number(g.currentPct) || 0)}% do que entrou <span>· ideal: ${info.ideal}</span></div>
      </li>`;
  }).join('');
  return `
    <details class="bs-split">
      <summary>
        <span><span aria-hidden="true">⚖️</span> Como o dinheiro do mês foi dividido</span>
        <small>Uma regra simples: metade para o básico, 30% para vontades, 20% guardado</small>
      </summary>
      <p class="bs-split-base">Base: ${fmt.currency(base)} ${r.totalIncome > 0 ? 'que entraram' : 'gastos'} no mês.</p>
      <ul>${rows}</ul>
    </details>`;
}

async function renderBudget() {
  const page = document.getElementById('page-budget');
  const categories = await window.api.categories.getAll(State.user.id);
  const expCats = categories.filter(c => c.type === 'expense' || c.type === 'both');

  const isAdmin = State.permissions.can_edit_all === 1;
  let users = [];
  if (isAdmin) {
    users = await window.api.auth.getUsers();
    if (!State.budgetUserId) State.budgetUserId = State.user.id;
  } else {
    State.budgetUserId = State.user.id; // usuário restrito vê só os próprios limites
  }

  const userDropdownHtml = isAdmin && users.length > 1 ? `
    <label class="bs-user">
      <span>Limites de</span>
      <select id="budget-user-select">
        ${optionsHtml(users, State.budgetUserId)}
      </select>
    </label>` : '';

  const activeTab = State.currentBudgetTab === 'events' ? 'events' : 'monthly';

  page.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">Limites de Gasto</h2>
        <p class="page-subtitle">Combine quanto pode gastar no mês ou em projetos com prazo (viagens, reformas, festas).</p>
      </div>
      <div class="bs-actions">
        <div id="budget-period" ${activeTab === 'events' ? 'style="display:none"' : ''}></div>
        ${activeTab === 'monthly' ? userDropdownHtml : ''}
        ${activeTab === 'events'
          ? '<button class="btn btn-primary" id="btn-new-event-budget">+ Novo projeto</button>'
          : (isAdmin ? '<button class="btn btn-primary" id="btn-set-budget">+ Criar limite</button>' : '')}
      </div>
    </div>
    <div class="report-tabs" id="budget-tabs" style="margin-bottom:16px;">
      <button type="button" class="report-tab ${activeTab === 'monthly' ? 'active' : ''}" data-btab="monthly">📊 Limites do mês</button>
      <button type="button" class="report-tab ${activeTab === 'events' ? 'active' : ''}" data-btab="events">✈️ Projetos & Eventos</button>
    </div>
    <div id="budget-summary"></div>
    <div class="bs-grid" id="budget-grid"><div class="bs-loading">Carregando…</div></div>
    <div id="budget-503020-container"></div>
    <div id="budget-events-container" ${activeTab === 'events' ? '' : 'hidden'}></div>`;

  page.querySelectorAll('#budget-tabs .report-tab').forEach(btn => {
    btn.onclick = () => {
      State.currentBudgetTab = btn.dataset.btab;
      renderBudget();
    };
  });

  if (activeTab === 'events') {
    document.getElementById('budget-summary').innerHTML = '';
    document.getElementById('budget-grid').style.display = 'none';
    document.getElementById('budget-503020-container').innerHTML = '';
    const evContainer = document.getElementById('budget-events-container');
    const btnNewEv = document.getElementById('btn-new-event-budget');
    if (btnNewEv) btnNewEv.onclick = () => openEventBudgetModal(() => renderEventBudgetsSection(evContainer, isAdmin));
    await renderEventBudgetsSection(evContainer, isAdmin);
    return;
  }

  document.getElementById('budget-period').appendChild(buildPeriodSelector(renderBudget));

  if (isAdmin) {
    document.getElementById('btn-set-budget').onclick = () => openBudgetModal(expCats);
    const selectEl = document.getElementById('budget-user-select');
    if (selectEl) {
      selectEl.onchange = async () => {
        State.budgetUserId = parseInt(selectEl.value);
        await loadBudgets();
      };
    }
  }

  await loadBudgets();

  async function loadBudgets() {
    const userId = State.budgetUserId || State.user.id;
    const [budgetsRaw, split] = await Promise.all([
      window.api.budgets.getAll({ userId, month: State.currentMonth, year: State.currentYear }),
      window.api.reports.getBudget503020({ userId, month: State.currentMonth, year: State.currentYear }).catch(() => null)
    ]);
    const budgets = Array.isArray(budgetsRaw) ? budgetsRaw : [];
    const grid = document.getElementById('budget-grid');
    const summary = document.getElementById('budget-summary');
    const splitBox = document.getElementById('budget-503020-container');
    if (!grid) return;

    if (splitBox) splitBox.innerHTML = _budgetSplit(split);

    if (budgets.length === 0) {
      summary.innerHTML = '';
      grid.innerHTML = `
        <div class="bs-empty">
          <div class="bs-empty-icon" aria-hidden="true">🎯</div>
          <div class="bs-empty-title">Nenhum limite combinado ainda</div>
          <p>${isAdmin
            ? 'Comece pelos gastos que mais fogem do controle, como mercado, delivery ou lazer. Basta escolher o tipo de gasto e quanto pode gastar no mês.'
            : 'Ainda não há limites para você. Quem cuida das finanças da família pode criar.'}</p>
          ${isAdmin ? '<button type="button" class="btn btn-primary" id="bs-empty-cta">+ Criar o primeiro limite</button>' : ''}
        </div>`;
      const cta = document.getElementById('bs-empty-cta');
      if (cta) cta.onclick = () => openBudgetModal(expCats);
      return;
    }

    const order = { over: 0, near: 1, ok: 2 };
    const sorted = budgets.slice().sort((a, b) => {
      const sa = _budgetState(a), sb = _budgetState(b);
      return order[sa.key] - order[sb.key] || sb.pct - sa.pct;
    });
    summary.innerHTML = _budgetSummary(budgets);
    grid.innerHTML = sorted.map(b => _budgetCard(b, isAdmin)).join('');
    grid.querySelectorAll('.bs-spending').forEach(btn => {
      btn.onclick = async () => {
        const txs = await window.api.reports.getCashflow({ userId, month: State.currentMonth, year: State.currentYear });
        openCategorySpendingModal(btn.dataset.category, Array.isArray(txs) ? txs : [], budgets);
      };
    });
    grid.querySelectorAll('.bs-edit').forEach(btn => {
      btn.onclick = () => openBudgetModal(null, Number(btn.dataset.catId) || 0, Number(btn.dataset.amount) || 0, btn.dataset.catName);
    });
  }
}

function openBudgetModal(cats, prefillCatId = null, prefillAmt = null, prefillCatName = '') {
  const monthName = fmt.monthName(State.currentMonth).toLowerCase();
  const editing = !cats && prefillCatId;
  Modal.open(editing ? 'Mudar limite' : 'Criar limite de gasto', `
    <div class="form-group">
      <label for="budget-cat">Para qual gasto?</label>
      ${cats
        ? `<select id="budget-cat">${optionsHtml(cats, null, c => `${H(c.icon)} ${H(c.name)}`)}</select>`
        : `<input type="text" disabled value="${H(prefillCatName || 'Categoria escolhida')}" id="budget-cat" data-id="${H(prefillCatId)}">`}
    </div>
    <div class="form-group">
      <label for="budget-amount">Quanto pode gastar por mês (R$)</label>
      <input type="number" id="budget-amount" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 800,00" value="${H(prefillAmt || '')}">
      <small style="display:block;margin-top:6px;color:var(--text-muted)">Vale para ${H(monthName)} de ${State.currentYear}. O app avisa quando passar de 80%.</small>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="budget-cancel">Cancelar</button>
      <button class="btn btn-primary" id="budget-save">Salvar</button>
    </div>
  `);
  document.getElementById('budget-cancel').onclick = Modal.close;
  document.getElementById('budget-save').onclick = async () => {
    const catEl = document.getElementById('budget-cat');
    const category_id = prefillCatId || parseInt(catEl.value);
    const amount = parseFloat(document.getElementById('budget-amount').value);
    if (!category_id || !amount || amount <= 0) { toast('Escolha o gasto e digite um valor', 'error'); return; }
    const res = await window.api.budgets.set({ user_id: State.budgetUserId || State.user.id, category_id, month: State.currentMonth, year: State.currentYear, amount });
    if (res && res.error) {
      toast('Não deu para salvar: ' + res.error, 'error');
      return;
    }
    toast('Limite salvo');
    Modal.close();
    renderBudget();
  };
}
