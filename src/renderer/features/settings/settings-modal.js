/**
 * src/renderer/features/settings/settings-modal.js
 * Modal de Configurações: menu lateral, carga dos dados e troca de abas.
 * Cada aba fica no seu arquivo (settings-<aba>.js); para criar uma, basta incluí-la em SETTINGS_NAV.
 */

// icon: miolo do SVG 24x24. render recebe (bodyEl, { users, categories, settings, currentFamily, showTab }).
const SETTINGS_NAV = [
  { title: 'VOCÊ E A FAMÍLIA', tabs: [
    { id: 'profile', about: 'Nome, senha e quem usa o app', label: 'Meu perfil', render: renderSettingsProfileTab,
      icon: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
    { id: 'family', about: 'Nome da família e uso no celular', label: 'Família e celular', familyAdminOnly: true, render: renderSettingsFamilyTab,
      icon: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>' },
  ] },
  { title: 'DO SEU JEITO', tabs: [
    { id: 'appearance', about: 'Claro, escuro e valores escondidos', label: 'Aparência', render: renderSettingsAppearanceTab,
      icon: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>' },
    { id: 'categories', about: 'Mercado, casa, lazer e outros', label: 'Tipos de gasto', render: renderSettingsCategoriesTab,
      icon: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>' },
    { id: 'backups', about: 'Guardar uma cópia ou baixar planilha', adultOnly: true, label: 'Cópias e planilhas', render: renderSettingsBackupsTab,
      icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>' },
  ] },
  { title: 'AJUDA E SEGURANÇA', tabs: [
    { id: 'wiki', about: 'Dúvidas e primeiros passos', label: 'Como usar o app', render: renderSettingsHelpTab,
      icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
    { id: 'lgpd', about: 'O que guardamos e como apagar', label: 'Seus dados e privacidade', render: renderSettingsLgpdTab,
      icon: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' },
    { id: 'audit', about: 'Quem criou, mudou ou apagou', adultOnly: true, label: 'Quem mudou o quê', render: renderSettingsAuditTab,
      icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
    { id: 'updater', about: 'Ver se há versão nova', adultOnly: true, label: 'Versão do app', render: renderSettingsUpdaterTab,
      icon: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>' },
  ] },
];

/** Só decide o que mostrar; o servidor valida o acesso de novo. */
function isSystemAdmin() {
  return State.user.profile_type === 1 || State.user.is_system_admin === 1;
}

async function renderSettings() {
  await openSettingsModal('profile');
}

/** Com activeTab nulo (celular) abre na lista de assuntos; no computador a lista fica sempre ao lado. */
async function openSettingsModal(activeTab = 'profile') {
  if (!State.user) {
    toast('Faça login para acessar as configurações.', 'warning');
    return;
  }

  // Uma consulta que falhar não impede de abrir as outras abas
  const [categoriesRes, usersRes, settingsRes, familiesRes] = (await Promise.allSettled([
    window.api.categories.getAll(State.user.id),
    window.api.auth.getUsers(),
    window.api.settings.get(State.user.id),
    State.user.family_id ? window.api.families.getAll() : []
  ])).map(r => r.value);

  if (settingsRes) State.settings = settingsRes;
  const ctx = {
    categories: Array.isArray(categoriesRes) ? categoriesRes : [],
    users: Array.isArray(usersRes) ? usersRes : [State.user],
    settings: State.settings || {},
    currentFamily: (Array.isArray(familiesRes) && familiesRes.find(f => f.id === State.user.family_id)) || null,
    showTab,
  };
  const isFamilyAdmin = ctx.currentFamily && (State.user.profile_type === 1 || State.user.profile_type === 2);

  const canSee = tab => (!tab.familyAdminOnly || isFamilyAdmin) && (!tab.adultOnly || State.user.profile_type <= 2);

  Modal.open('Configurações', `
    <div class="settings-modal-dialog" id="settings-dialog">
      <div class="settings-modal-sidebar">
        ${SETTINGS_NAV.map(group => `
        <div class="settings-sidebar-group">
          <div class="settings-modal-group-title">${group.title}</div>
          <div class="settings-modal-nav">
            ${group.tabs.filter(canSee).map(t => `
            <button class="settings-modal-tab-btn" data-tab="${t.id}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${t.icon}</svg>
              <span>${t.label}<small>${t.about}</small></span>
            </button>`).join('')}
          </div>
        </div>`).join('')}
      </div>
      <button type="button" class="settings-back" id="settings-back">‹ Todas as configurações</button>
      <div class="settings-modal-body" id="settings-modal-tab-body"></div>
    </div>
  `, true, true);

  const bodyEl = document.getElementById('settings-modal-tab-body');
  const tabButtons = document.querySelectorAll('.settings-modal-tab-btn');
  tabButtons.forEach(btn => { btn.onclick = () => showTab(btn.dataset.tab); });
  document.getElementById('settings-back').onclick = () => showTab(null);
  await showTab(activeTab);

  async function showTab(id) {
    document.getElementById('settings-dialog').classList.toggle('is-list', !id);
    tabButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === id));
    const tab = SETTINGS_NAV.flatMap(group => group.tabs).find(t => t.id === id);
    if (tab) await tab.render(bodyEl, ctx);
  }
}

function renderSettingsHelpTab(bodyEl) {
  bodyEl.innerHTML = `
    <div class="settings-tab-header">
      <div>
        <h3>Como usar o app</h3>
        <p>A ajuda tem respostas curtas, primeiros passos e o manual completo.</p>
      </div>
    </div>
    <div class="settings-section-card st-card">
      <div>
        <div class="st-title">❓ Ajuda</div>
        <div class="st-desc">Procure sua dúvida (ex: fatura, salário, cofrinho) e vá direto para a tela certa.</div>
      </div>
      <div class="st-actions"><button type="button" class="btn btn-primary btn-sm" id="btn-settings-open-help">Abrir a Ajuda →</button></div>
    </div>`;
  document.getElementById('btn-settings-open-help').onclick = () => { Modal.close(); navigate('manual'); };
}
