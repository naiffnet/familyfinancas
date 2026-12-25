/**
 * src/renderer/features/dashboard/cacula-dashboard.js
 * Experiência gamificada de educação financeira para o perfil Filho Caçula.
 */
// ── FILHO CAÇULA DASHBOARD & QUICK EXPENSE ──────────────────────────────────
async function renderCaculaDashboard(page) {
  // Add cacula-layout class to body to hide sidebar and style it
  document.body.classList.add('cacula-layout');

  const [summary, budgets] = await Promise.all([
    window.api.dashboard.getSummary({ userId: State.user.id, month: State.currentMonth, year: State.currentYear }),
    window.api.budgets.getAll({ userId: State.user.id, month: State.currentMonth, year: State.currentYear })
  ]);

  const totalSpent = summary.expense || 0;
  const proposedLimit = budgets.reduce((acc, b) => acc + b.amount, 0) || 100;
  const percentage = proposedLimit > 0 ? Math.round((totalSpent / proposedLimit) * 100) : 0;

  let feedbackIcon = '🎈';
  let feedbackMessage = 'Parabéns! Você está economizando super bem! Continue assim! 🚀';
  let feedbackClass = 'feedback-good';
  let colorGradient = '#10b981';

  if (percentage > 50 && percentage <= 85) {
    feedbackIcon = '⚠️';
    feedbackMessage = 'Atenção! Você já usou mais da metade do seu dinheirinho. Planeje seus próximos gastos! 🧐';
    feedbackClass = 'feedback-warn';
    colorGradient = '#f59e0b';
  } else if (percentage > 85 && percentage <= 100) {
    feedbackIcon = '🚨';
    feedbackMessage = 'Cuidado! Você está bem pertinho do seu limite. Pense bem antes de gastar! 🛒';
    feedbackClass = 'feedback-danger';
    colorGradient = '#ef4444';
  } else if (percentage > 100) {
    feedbackIcon = '😱';
    feedbackMessage = 'Ops! Você passou do limite proposto! Vamos conversar com seus pais para planejar melhor? 🤝';
    feedbackClass = 'feedback-over';
    colorGradient = '#ec4899';
  }

  page.innerHTML = `
    <div class="cacula-dashboard-container">
      <div class="cacula-header">
        <div class="cacula-avatar-badge">${renderAvatarHtml(State.user, 72)}</div>
        <h2 class="cacula-welcome">Olá, ${H(State.user.name.split(' ')[0])}! 👋</h2>
        <p class="cacula-subtitle">Aprender a cuidar do seu dinheirinho é super divertido!</p>
      </div>
      
      <div class="cacula-hero-button-section">
        <button class="cacula-hero-btn" id="btn-cacula-quick-expense">
          <span class="cacula-btn-icon">⚡</span>
          <span class="cacula-btn-text">Registrar um Gasto</span>
        </button>
      </div>

      <div class="cacula-progress-section">
        <div class="cacula-radial-progress-wrapper">
          <svg class="cacula-radial-svg" viewBox="0 0 100 100">
            <circle class="cacula-radial-bg" cx="50" cy="50" r="40"></circle>
            <circle class="cacula-radial-fill" cx="50" cy="50" r="40" style="stroke-dasharray: 251.2; stroke-dashoffset: ${251.2 - (251.2 * Math.min(percentage, 100) / 100)}; stroke: ${colorGradient};"></circle>
          </svg>
          <div class="cacula-radial-text-wrap">
            <span class="cacula-radial-percentage">${percentage}%</span>
            <span class="cacula-radial-label">Utilizado</span>
          </div>
        </div>
        <div class="cacula-radial-description">
          Você já gastou <strong>${fmt.currency(totalSpent)}</strong> de <strong>${fmt.currency(proposedLimit)}</strong> propostos.
        </div>
      </div>

      <div class="cacula-cards-grid">
        <div class="cacula-card card-expense">
          <span class="cacula-card-emoji">💸</span>
          <div class="cacula-card-info">
            <span class="cacula-card-title">Total Gasto</span>
            <span class="cacula-card-val">${fmt.currency(totalSpent)}</span>
          </div>
        </div>
        
        <div class="cacula-card card-limit">
          <span class="cacula-card-emoji">🎯</span>
          <div class="cacula-card-info">
            <span class="cacula-card-title">Limite Proposto</span>
            <span class="cacula-card-val">${fmt.currency(proposedLimit)}</span>
          </div>
        </div>
      </div>

      <div class="cacula-feedback-card ${feedbackClass}">
        <span class="cacula-feedback-icon">${feedbackIcon}</span>
        <span class="cacula-feedback-message">${feedbackMessage}</span>
      </div>
      
      <div style="text-align: center; margin-top: 24px;">
        <button class="btn btn-secondary btn-sm" id="btn-cacula-logout" style="padding: 8px 16px;">⏻ Sair do Aplicativo</button>
      </div>
    </div>
  `;

  document.getElementById('btn-cacula-logout').onclick = () => {
    State.user = null;
    document.body.classList.remove('cacula-layout');
    document.getElementById('app').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    initLoginScreen();
  };

  document.getElementById('btn-cacula-quick-expense').onclick = () => {
    openCaculaQuickExpenseModal(summary.accounts);
  };
}

function openCaculaQuickExpenseModal(accounts) {
  const debitAccounts = accounts.filter(a => a.type !== 'credit');
  if (debitAccounts.length === 0) {
    toast('Nenhuma conta disponível para gastos. Fale com seus pais!', 'error');
    return;
  }
  const defaultAccount = debitAccounts[0];

  Modal.open('⚡ Registrar Gasto', `
    <div style="text-align: center; margin-bottom: 16px;">
      <span style="font-size: 48px;">🍦</span>
      <p style="font-size: 13px; color: var(--text-muted); margin-top: 8px;">Qual foi a diversão ou lanche de hoje?</p>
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
      <button class="btn btn-primary" id="cacula-expense-save">Confirmar Gasto! 🚀</button>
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
      toast('Por favor, infoorme um valor correto!', 'error');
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
      toast('Gasto registrado! Você é demais! 🌟');
      Modal.close();
      renderDashboard();
    } else {
      toast('Erro ao registrar gasto: ' + (r.error || 'Erro desconhecido'), 'error');
    }
  };
}
