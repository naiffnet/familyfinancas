/**
 * src/renderer/features/dashboard/cacula-dashboard.js
 * Tela única da criança pequena: quanto tem, quanto já gastou, o combinado com os pais e os últimos gastos.
 */
// ── FILHO CAÇULA DASHBOARD & QUICK EXPENSE ──────────────────────────────────
async function renderCaculaDashboard(page) {
  document.body.classList.add('cacula-layout');

  const period = { userId: State.user.id, month: State.currentMonth, year: State.currentYear };
  const [summary, budgets, txs, goals] = await Promise.all([
    window.api.dashboard.getSummary(period),
    window.api.budgets.getAll(period),
    window.api.reports.getCashflow(period).catch(() => []),
    window.api.goals.getSimulations(State.user.id).catch(() => [])
  ]);
  const familyGoals = (Array.isArray(goals) ? goals : []).filter(g => g.is_family && !g.is_completed).slice(0, 2);

  const totalSpent = summary.expense || 0;
  const limit = budgets.reduce((acc, b) => acc + b.amount, 0);
  const percentage = limit > 0 ? Math.round((totalSpent / limit) * 100) : 0;
  const wallets = summary.accounts.filter(a => a.type !== 'credit');
  const balance = wallets.reduce((sum, a) => sum + (Number(a.balance) || 0), 0);
  const lastExpenses = (Array.isArray(txs) ? txs : []).filter(t => t.type === 'expense').slice(0, 5);

  const [icon, message, cls, color] =
    limit <= 0         ? ['🤝', 'Peça aos seus pais para combinar um limite com você.', 'feedback-good', '#10b981']
    : percentage > 100 ? ['😮', 'Passou do combinado. Converse com seus pais.', 'feedback-over', '#ec4899']
    : percentage > 85  ? ['🚨', 'Está quase no fim do combinado. Pense bem antes de gastar!', 'feedback-danger', '#ef4444']
    : percentage > 50  ? ['🧐', 'Você já usou mais da metade do combinado.', 'feedback-warn', '#f59e0b']
    : percentage > 25  ? ['🙂', 'Você está indo bem!', 'feedback-good', '#10b981']
    :                    ['🚀', 'Muito bem! Você gastou pouco este mês.', 'feedback-good', '#10b981'];

  page.innerHTML = `
    <div class="cacula-dashboard-container">
      <div class="cacula-header">
        <div class="cacula-avatar-badge">${renderAvatarHtml(State.user, 72)}</div>
        <h2 class="cacula-welcome">Olá, ${H(State.user.name.split(' ')[0])}! 👋</h2>
        ${wallets.length ? `<p class="cacula-balance">Você tem <strong>${fmt.currency(balance)}</strong></p>` : ''}
      </div>

      <div class="cacula-hero-button-section">
        <button class="cacula-hero-btn" id="btn-cacula-quick-expense">
          <span class="cacula-btn-icon">✏️</span>
          <span class="cacula-btn-text">Anotar um gasto</span>
        </button>
      </div>

      ${limit > 0 ? `
      <div class="cacula-progress-section">
        <div class="cacula-radial-progress-wrapper">
          <svg class="cacula-radial-svg" viewBox="0 0 100 100">
            <circle class="cacula-radial-bg" cx="50" cy="50" r="40"></circle>
            <circle class="cacula-radial-fill" cx="50" cy="50" r="40" style="stroke-dasharray: 251.2; stroke-dashoffset: ${251.2 - (251.2 * Math.min(percentage, 100) / 100)}; stroke: ${color};"></circle>
          </svg>
          <div class="cacula-radial-text-wrap">
            <span class="cacula-radial-percentage">${percentage}%</span>
            <span class="cacula-radial-label">já gasto</span>
          </div>
        </div>
      </div>` : ''}

      <div class="cacula-cards-grid">
        <div class="cacula-card card-expense">
          <span class="cacula-card-emoji">💸</span>
          <div class="cacula-card-info">
            <span class="cacula-card-title">Já gastou</span>
            <span class="cacula-card-val">${fmt.currency(totalSpent)}</span>
          </div>
        </div>
        ${limit > 0 ? `
        <div class="cacula-card card-limit">
          <span class="cacula-card-emoji">🎯</span>
          <div class="cacula-card-info">
            <span class="cacula-card-title">Combinado com seus pais</span>
            <span class="cacula-card-val">${fmt.currency(limit)}</span>
          </div>
        </div>` : ''}
      </div>

      <div class="cacula-feedback-card ${cls}">
        <span class="cacula-feedback-icon">${icon}</span>
        <span class="cacula-feedback-message">${message}</span>
      </div>

      ${familyGoals.length ? `
      <div class="cacula-last">
        <h3>A família está juntando para</h3>
        ${familyGoals.map(g => `<div><span>${H(g.icon || '🎯')} ${H(g.name)}</span><strong>${Math.round(g.progressPct)}%</strong></div>`).join('')}
      </div>` : ''}

      ${lastExpenses.length ? `
      <div class="cacula-last">
        <h3>Com o que você gastou</h3>
        ${lastExpenses.map(t => `<div><span>${H(t.description || 'Gasto')}</span><strong>${fmt.currency(t.amount)}</strong></div>`).join('')}
      </div>` : ''}

      <div style="text-align: center; margin-top: 24px;">
        <button class="btn btn-secondary" id="btn-cacula-logout">Sair</button>
      </div>
    </div>
  `;

  document.getElementById('btn-cacula-logout').onclick = logout;

  document.getElementById('btn-cacula-quick-expense').onclick = () => {
    openCaculaQuickExpenseModal(summary.accounts);
  };
}

function openCaculaQuickExpenseModal(accounts) {
  const debitAccounts = accounts.filter(a => a.type !== 'credit');
  if (debitAccounts.length === 0) {
    toast('Peça aos seus pais para criar sua carteira no app.', 'error');
    return;
  }
  const defaultAccount = debitAccounts[0];

  Modal.open('Anotar um gasto', `
    <div style="text-align: center; margin-bottom: 16px;">
      <span style="font-size: 48px;">🍦</span>
      <p style="font-size: 13px; color: var(--text-muted); margin-top: 8px;">O que você comprou?</p>
    </div>
    
    <div class="form-group">
      <label>Com o que você gastou?</label>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;" id="cacula-chips">
        <button class="cacula-chip selected" data-value="Lanche" data-icon="🍔">🍔 Lanche</button>
        <button class="cacula-chip" data-value="Brinquedo" data-icon="🧸">🧸 Brinquedo</button>
        <button class="cacula-chip" data-value="Material Escolar" data-icon="✏️">✏️ Escola</button>
        <button class="cacula-chip" data-value="Lazer/Jogo" data-icon="🎮">🎮 Jogo</button>
        <button class="cacula-chip" data-value="Doce" data-icon="🍬">🍬 Doces</button>
        <button class="cacula-chip" data-value="Outro" data-icon="🛍️">🛍️ Outro</button>
      </div>
      <input type="hidden" id="cacula-expense-description" value="Lanche 🍔">
    </div>

    <div class="form-group">
      <label for="cacula-expense-amount">Quanto custou? (R$)</label>
      <input type="number" id="cacula-expense-amount" placeholder="0,00" step="0.01" min="0.01" style="font-size: 24px; text-align: center; font-weight: 700; padding: 12px; border-color: var(--accent);">
    </div>

    <div class="modal-footer" style="padding: 0; border: none; margin-top: 16px;">
      <button class="btn btn-secondary" id="cacula-expense-cancel">Cancelar</button>
      <button class="btn btn-primary" id="cacula-expense-save">Salvar</button>
    </div>
  `);

  let currentDescription = 'Lanche 🍔';
  const chips = document.querySelectorAll('#cacula-chips .cacula-chip');
  chips.forEach(chip => {
    chip.onclick = () => {
      chips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      currentDescription = `${chip.dataset.value} ${chip.dataset.icon}`;
      document.getElementById('cacula-expense-description').value = currentDescription;
    };
  });

  document.getElementById('cacula-expense-cancel').onclick = Modal.close;
  document.getElementById('cacula-expense-save').onclick = async () => {
    const amountVal = parseFloat(document.getElementById('cacula-expense-amount').value);
    if (isNaN(amountVal) || amountVal <= 0) {
      toast('Digite quanto custou.', 'error');
      return;
    }

    const allCategories = await window.api.categories.getAll(State.user.id);
    const lowercaseDesc = currentDescription.toLowerCase();
    
    let matchedCat = allCategories.find(c => c.name.toLowerCase().includes('lazer')) || allCategories[0];
    if (lowercaseDesc.includes('lanche') || lowercaseDesc.includes('doce')) {
      matchedCat = allCategories.find(c => c.name.toLowerCase().includes('aliment') || c.name.toLowerCase().includes('lanche')) || matchedCat;
    } else if (lowercaseDesc.includes('escola') || lowercaseDesc.includes('material')) {
      matchedCat = allCategories.find(c => c.name.toLowerCase().includes('educa')) || matchedCat;
    } else if (lowercaseDesc.includes('brinquedo')) {
      matchedCat = allCategories.find(c => c.name.toLowerCase().includes('lazer') || c.name.toLowerCase().includes('outros')) || matchedCat;
    }

    const payload = {
      user_id: State.user.id,
      account_id: defaultAccount.id,
      category_id: matchedCat ? matchedCat.id : null,
      type: 'expense',
      amount: amountVal,
      description: currentDescription,
      date: fmt.dateDb(new Date()),
      is_paid: 1,
      is_avulso: 1
    };

    const r = await window.api.transactions.create(payload);
    if (r.success) {
      toast('Anotado! 🌟');
      Modal.close();
      renderDashboard();
    } else {
      toast('Não deu para salvar: ' + (r.error || 'tente de novo'), 'error');
    }
  };
}
