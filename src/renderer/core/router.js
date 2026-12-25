/**
 * src/renderer/core/router.js
 * Casca da interface: toast, modal global, navegação entre páginas (com carga do chunk),
 * seletor de competência e a delegação dos cliques marcados com data-action.
 */

function toast(message, type = 'success') {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const c = document.getElementById('toast-container');
  if (!c) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  // Monta via textContent para que a mensagem (que pode conter dados do usuário/servidor) nunca seja interpretada como HTML
  const iconEl = document.createElement('span');
  iconEl.className = 'toast-icon';
  iconEl.textContent = icons[type] || 'ℹ️';
  const msgEl = document.createElement('span');
  msgEl.className = 'toast-message';
  msgEl.textContent = message === null || message === undefined ? '' : String(message);
  el.append(iconEl, msgEl);
  c.appendChild(el);
  setTimeout(() => {
    el.classList.add('removing');
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

const Modal = {
  open(title, bodyHTML, wide = false, isSettings = false) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal').className = `modal${wide ? ' modal-lg' : ''}${isSettings ? ' modal-no-scroll' : ''}`;
    document.getElementById('modal-overlay').classList.remove('hidden');
  },
  close() {
    document.getElementById('modal-overlay').classList.add('hidden');
    document.getElementById('modal-body').innerHTML = '';
  },
  /**
   * Diálogo de confirmação próprio (Promise<boolean>), sobreposto ao modal atual sem
   * substituir seu conteúdo — usado ao excluir conta/lançamento de dentro de outro modal.
   * Montado só com DOM API/textContent: a mensagem pode conter nomes vindos do banco.
   */
  confirm(message, { confirmLabel = 'Excluir', cancelLabel = 'Cancelar', danger = true } = {}) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.style.cssText = 'position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.55);';
      const box = document.createElement('div');
      box.className = 'modal';
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.style.cssText = 'max-width:420px;width:calc(100% - 32px);padding:20px;';
      const text = document.createElement('p');
      text.style.cssText = 'margin:0 0 20px;font-size:14px;line-height:1.5;';
      text.textContent = message === null || message === undefined ? '' : String(message);
      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-secondary';
      cancelBtn.textContent = cancelLabel;
      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.className = danger ? 'btn btn-danger' : 'btn btn-primary';
      okBtn.textContent = confirmLabel;
      actions.append(cancelBtn, okBtn);
      box.append(text, actions);
      overlay.appendChild(box);

      const finish = (value) => {
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        resolve(value);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') { e.stopPropagation(); finish(false); }
        else if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      };
      cancelBtn.addEventListener('click', () => finish(false));
      okBtn.addEventListener('click', () => finish(true));
      overlay.addEventListener('click', (e) => { if (e.target === overlay) finish(false); });
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(overlay);
      cancelBtn.focus();
    });
  }
};
document.getElementById('modal-close').onclick = Modal.close;
document.getElementById('modal-overlay').onclick = (e) => { if (e.target.id === 'modal-overlay') Modal.close(); };

async function navigate(page) {
  if (page === 'settings') {
    // O proxy de lazy-proxies.js carrega o chunk na primeira abertura
    await window.openSettingsModal('profile');
    return;
  }

  if (page === 'families') {
    if (!State.user || (State.user.profile_type !== 1 && State.user.is_system_admin !== 1)) {
      toast('Acesso restrito ao Administrador Geral (ADM Dono do APP).', 'warning');
      return navigate('dashboard');
    }
  }

  if (State.permissions && State.permissions['allow_' + page] === 0) {
    const menus = ['dashboard', 'recurring', 'accounts', 'budget', 'goals', 'reports'];
    page = menus.find(m => State.permissions['allow_' + m] !== 0) || 'dashboard';
  }

  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.mobile-nav-tab').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelector(`.sidebar-nav [data-page="${page}"]`)?.classList.add('active');
  document.querySelector(`.mobile-bottom-nav [data-page="${page}"]`)?.classList.add('active');

  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) {
    pageEl.classList.add('active');
    const chunkName = ChunkLoader.PAGE_TO_CHUNK[page];
    if (chunkName && !ChunkLoader.isLoaded(chunkName) && !pageEl.innerHTML.trim()) {
      pageEl.innerHTML = '<div style="padding:48px 20px;text-align:center;color:var(--text-muted);font-size:13px;">⚡ Carregando módulo...</div>';
    }
  }

  State.currentPage = page;
  await renderPage(page);
}

async function renderPage(page) {
  await ChunkLoader.ensurePageChunk(page);
  const renders = {
    dashboard: () => window.renderDashboard?.(),
    recurring: () => window.renderRecurring?.(),
    accounts:  () => window.renderAccounts?.(),
    budget:    () => window.renderBudget?.(),
    goals:     () => window.renderGoals?.(),
    reports:   () => window.renderReports?.(),
    manual:    () => window.renderManual?.(),
    settings:  () => window.renderSettings?.(),
    families:  () => window.renderFamilies?.(),
  };
  if (renders[page]) await renders[page]();
}

async function refreshActiveView() {
  await renderPage(State.currentPage || 'dashboard');
}

// ── Navegação Direta para Lançamento com Destaque Visual ──
async function goToTransaction({ recurringId, txId, type = 'expense', month, year }) {
  if (month && year) {
    State.currentMonth = parseInt(month);
    State.currentYear = parseInt(year);
  }
  State.currentRecurringTab = type || 'expense';
  navigate('recurring');

  // A página carrega em segundo plano: procura o item por até 1,5 s
  let attempts = 0;
  const interval = setInterval(() => {
    const targetEl = (recurringId && document.querySelector(`.recurring-item[data-id="${recurringId}"]`))
      || (txId && document.querySelector(`.transaction-item[data-id="${txId}"]`));

    if (targetEl) {
      clearInterval(interval);
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetEl.classList.remove('highlight-flash');
      void targetEl.offsetWidth; // força o reflow para a animação recomeçar
      targetEl.classList.add('highlight-flash');
      setTimeout(() => targetEl.classList.remove('highlight-flash'), 3500);
    } else if (++attempts >= 15) {
      clearInterval(interval);
    }
  }, 100);
}

// ── Period Selector ────────────────────
function buildPeriodSelector(onUpdate) {
  const wrap = document.createElement('div');
  wrap.className = 'period-selector';
  const prev = document.createElement('button'); prev.textContent = '‹';
  const label = document.createElement('span'); label.className = 'period-label';
  const next = document.createElement('button'); next.textContent = '›';
  const update = () => { label.textContent = fmt.monthYear(State.currentMonth, State.currentYear); onUpdate(); };
  label.textContent = fmt.monthYear(State.currentMonth, State.currentYear);
  prev.onclick = () => { if (State.currentMonth === 1) { State.currentMonth = 12; State.currentYear--; } else State.currentMonth--; update(); };
  next.onclick = () => { if (State.currentMonth === 12) { State.currentMonth = 1; State.currentYear++; } else State.currentMonth++; update(); };
  wrap.append(prev, label, next);
  return wrap;
}

// ── Delegação Global de Eventos (Etapa 2.5 / CSP estrita sem onclick inline) ──
// data-action -> (dados do elemento, evento). Usa window.X porque os destinos ficam em arquivos
// carregados depois deste. Ações dos menus móveis (sync, theme, logout...) são do MobileShell.
const CLICK_ACTIONS = {
  'navigate': (data, e) => {
    if (data.stopProp === '1') e.stopPropagation();
    if (data.page) navigate(data.page);
  },
  'quick-entry': (data) => window.openSmartQuickEntry(data.type || 'expense'),
  'open-scanner': () => window.openNFCeScannerModal(),
  'reset-member-filter': () => {
    State.dashboardCardMemberFilter = 'all';
    window.renderDashboard();
  },
  'copy-text': (data) => {
    if (!data.copy || !navigator.clipboard) return;
    navigator.clipboard.writeText(data.copy);
    toast(data.toast || 'Endereço copiado!');
  },
  'modal-close': () => Modal.close(),
  'close-more-drawer': () => window.MobileShell.toggleMoreDrawer(false),
  'open-manual-topic': (data, e) => {
    e.preventDefault();
    if (data.topic) window.openManualTopic?.(data.topic);
  },
  'mobile-quick-entry': (data) => window.openMobileQuickEntry(data.type || 'expense', data.cardId ? Number(data.cardId) : undefined),
  'go-to-tx': (data) => goToTransaction({
    recurringId: data.recurringId ? Number(data.recurringId) : '',
    txId: Number(data.txId) || 0,
    type: data.type || 'expense',
    month: Number(data.month) || 0,
    year: Number(data.year) || 0,
  }),
  'mobile-pay-tx': (data, e) => {
    e.stopPropagation();
    window.openPaymentModal(Number(data.txId) || 0, data.date || '', () => window.renderMobileAppDashboard());
  },
  'toggle-mobile-accounts': () => window.toggleMobileAccountsList(),
  'mqe-select-cat': (data) => window.MobileQuickEntry._selectCat(Number(data.catId) || 0),
  'mqe-open-full': () => window.MobileQuickEntry._openFullModal(),
  'mqe-close': () => window.MobileQuickEntry.close(),
  'mqe-switch-type': (data) => window.MobileQuickEntry._switchType(data.type || 'expense'),
  'mqe-open-scanner': () => window.MobileQuickEntry._openScanner(),
  'mqe-submit': () => window.MobileQuickEntry._submit(),
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el) CLICK_ACTIONS[el.dataset.action]?.(el.dataset, e);
});

// Equivalentes delegados de oninput/onsubmit inline (bloqueados pela CSP script-src 'self').
document.addEventListener('input', (e) => {
  if (e.target.dataset?.inputAction === 'mqe-amount') window.MobileQuickEntry._onAmountChange(e.target);
});

document.addEventListener('submit', (e) => {
  // Formulários tratados por JS: Enter não pode submeter por GET e recarregar o app.
  if (e.target.dataset?.preventSubmit === '1') e.preventDefault();
});
