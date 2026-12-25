/**
 * src/renderer/features/auth/user-modals.js
 * Modais de criar/editar pessoa da família, com papéis, permissões e menus liberados.
 */
const MENU_PERMISSIONS = {
  dashboard: '📊 Dashboard',
  recurring: '🔄 Planejamento',
  accounts:  '🏦 Contas',
  budget:    '📋 Orçamento',
  goals:     '🎯 Metas',
  reports:   '📈 Relatórios',
};

// Papéis atribuíveis (profile_type) e o que cada um libera por padrão. `about` é HTML fixo.
const FAMILY_ROLES = {
  2: {
    option: 'Responsável pela família (vê e mexe em tudo)',
    fullAccess: true,
    menus: Object.keys(MENU_PERMISSIONS),
    title: '🔓 Adm da Família',
    color: 'var(--accent-light)',
    about: `
      <strong>Acesso Livre:</strong> Todos os menus do aplicativo.<br>
      <strong>Ações:</strong> Gerencia membros da família, define orçamentos e vê lançamentos de todos.`,
  },
  3: {
    option: 'Filho(a) mais velho(a) (vê os próprios gastos e cofrinhos)',
    fullAccess: false,
    menus: ['dashboard', 'recurring', 'goals'],
    title: '🛡️ Filho Primogênito',
    color: '#3b82f6',
    about: `
      <strong>Menus Disponíveis:</strong> Dashboard, Planejamento (Apenas Leitura), Metas e Configurações Básicas.<br>
      <strong>Menus Bloqueados:</strong> Contas, Orçamento e Relatórios.<br>
      <strong>Ações:</strong> Insere lançamentos, coopera com metas e recebe avisos discretos de limites.`,
  },
  4: {
    option: 'Filho(a) do meio (tela inicial e cofrinhos)',
    fullAccess: false,
    menus: ['dashboard', 'goals'],
    title: '⚡ Filho do Meio',
    color: '#8b5cf6',
    about: `
      <strong>Menus Disponíveis:</strong> Dashboard, Metas e Configurações Básicas.<br>
      <strong>Menus Bloqueados:</strong> Planejamento, Contas, Orçamento e Relatórios.<br>
      <strong>Ações:</strong> Insere despesas e receitas avulsas, gerencia suas próprias Metas e recebe avisos de limites.`,
  },
  5: {
    option: 'Filho(a) mais novo(a) (tela bem simples)',
    fullAccess: false,
    menus: ['dashboard'],
    title: '👶 Filho Caçula',
    color: '#f59e0b',
    about: `
      <strong>Interface Especial:</strong> Sem barra lateral. Tela única focada para crianças.<br>
      <strong>Recursos Didáticos:</strong> Botão rápido <code>⚡ Registrar Gasto</code>, card com total gasto, card com limite e círculo de progresso radial de gastos.`,
  },
};

function openRegisterModal() {
  Modal.open('Adicionar Usuário', `
    <div class="form-group"><label>Nome completo</label><input type="text" id="mod-name" placeholder="Nome"></div>
    <div class="form-group"><label>Usuário</label><input type="text" id="mod-username" placeholder="Login"></div>
    <div class="form-group"><label>Senha</label><input type="password" id="mod-password" placeholder="Senha"></div>
    <p class="auth-error" id="mod-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="mod-cancel">Cancelar</button>
      <button class="btn btn-primary" id="mod-save">Criar</button>
    </div>`);
  document.getElementById('mod-cancel').onclick = Modal.close;
  document.getElementById('mod-save').onclick = async () => {
    const name = document.getElementById('mod-name').value.trim();
    const username = document.getElementById('mod-username').value.trim();
    const password = document.getElementById('mod-password').value;
    const err = document.getElementById('mod-error');
    if (!name || !username || !password) { err.textContent = 'Preencha todos os campos'; return; }
    const r = await window.api.auth.register({ name, username, password, familyId: State.user.family_id });
    if (!r.success) { err.textContent = r.error; return; }
    toast('Usuário criado!'); Modal.close(); renderSettings();
  };
}

function permissionSwitchHtml(id, title, description, checked) {
  return `
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: rgba(255,255,255,0.02); border-radius: var(--radius-sm); border: 1px solid var(--border);">
      <div style="display: flex; flex-direction: column;">
        <span style="font-size: 13px; font-weight: 600;">${title}</span>
        <span style="font-size: 11px; color: var(--text-muted);">${description}</span>
      </div>
      <label class="switch-toggle">
        <input type="checkbox" id="${id}" ${checked ? 'checked' : ''}>
        <span class="switch-slider"></span>
      </label>
    </div>`;
}

function userPermissionsHtml(user, userPerm) {
  return `
    <div class="settings-section" style="border-top: 1px solid var(--border); padding-top: 16px; margin-top: 16px;">
      <div style="font-size: 13px; font-weight: 700; color: var(--accent-light); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
        <span>🔒</span> Controle de Acessos & Restrições de Perfil
      </div>

      <div class="form-group" style="margin-bottom: 12px;">
        <label>Papel na família</label>
        <select id="edit-user-profile-type" style="width: 100%; padding: 10px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text-primary); font-size: 14px;">
          ${Object.entries(FAMILY_ROLES).map(([type, role]) =>
            `<option value="${type}" ${user.profile_type === Number(type) ? 'selected' : ''}>${role.option}</option>`).join('')}
        </select>
      </div>

      <div id="profile-explanation" class="card" style="padding: 12px; margin-bottom: 16px; border: 1px dashed var(--border); background: rgba(255,255,255,0.01);"></div>

      <div style="margin-bottom: 12px;">
        <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); cursor: pointer;">
          <input type="checkbox" id="toggle-custom-perms" style="cursor: pointer;">
          <span>🔧 Customizar permissões manualmente (Avançado)</span>
        </label>
      </div>

      <div id="custom-perms-section" style="display: none;">
        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px;">
          ${permissionSwitchHtml('edit-user-view-all', 'Ver tudo', 'Visualizar lançamentos de toda a família', userPerm.can_view_all === 1)}
          ${permissionSwitchHtml('edit-user-edit-all', 'Editar tudo / Administrador', 'Acesso administrativo completo de gestão', userPerm.can_edit_all === 1)}
        </div>

        <div style="font-size: 11px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px;">Menus Permitidos</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          ${Object.entries(MENU_PERMISSIONS).map(([menu, label]) => `
            <label style="display: flex; align-items: center; gap: 8px; font-size: 13px; cursor: pointer; padding: 6px 10px; background: rgba(255,255,255,0.01); border-radius: var(--radius-sm); border: 1px solid var(--border);">
              <input type="checkbox" id="edit-user-menu-${menu}" ${userPerm['allow_' + menu] !== 0 ? 'checked' : ''}>
              <span>${label}</span>
            </label>`).join('')}
        </div>
      </div>
    </div>`;
}

function bindUserPermissions() {
  const typeSelect = document.getElementById('edit-user-profile-type');
  const toggleCustom = document.getElementById('toggle-custom-perms');

  const applyRole = () => {
    const role = FAMILY_ROLES[typeSelect.value];
    document.getElementById('profile-explanation').innerHTML = `
      <div style="font-weight:600; color:${role.color}; margin-bottom: 4px;">${role.title}</div>
      <p style="font-size:12px; color:var(--text-muted); line-height:1.4; margin:0;">${role.about}</p>`;

    if (toggleCustom.checked) return;
    document.getElementById('edit-user-edit-all').checked = role.fullAccess;
    document.getElementById('edit-user-view-all').checked = role.fullAccess;
    for (const menu of Object.keys(MENU_PERMISSIONS)) {
      document.getElementById(`edit-user-menu-${menu}`).checked = role.menus.includes(menu);
    }
  };

  typeSelect.onchange = applyRole;
  toggleCustom.onchange = () => {
    document.getElementById('custom-perms-section').style.display = toggleCustom.checked ? 'block' : 'none';
    if (!toggleCustom.checked) applyRole();
  };
  applyRole();
}

async function openEditUserModal(user) {
  let selectedAvatar = user.avatar_image || null;
  const userPerm = await window.api.permissions.get(user.id);
  const showPermissionsSection = State.permissions.can_edit_all === 1 && user.username !== 'adm';

  Modal.open('Editar Perfil', `
    <div class="form-group">
      <label>Nome completo</label>
      <input type="text" id="edit-user-name" value="${H(user.name)}">
    </div>
    <div class="form-group">
      <label>Usuário</label>
      <input type="text" id="edit-user-username" value="${H(user.username)}">
    </div>
    <div class="form-group">
      <label>Nova Senha</label>
      <input type="password" id="edit-user-password" placeholder="Deixe em branco para não alterar">
    </div>

    <div class="form-group">
      <label class="avatar-selector-label">Escolher Avatar</label>
      <div class="avatar-grid" id="edit-user-avatar-grid">
        ${Object.entries(AVATARS).map(([key, svg]) =>
          `<div class="avatar-grid-item ${selectedAvatar === key ? 'selected' : ''}" data-avatar-id="${key}">${svg}</div>`).join('')}
      </div>
      <button class="btn btn-secondary btn-sm" id="btn-remove-avatar" style="width: 100%;">Sem Avatar / Iniciais do Nome</button>
    </div>

    ${showPermissionsSection ? userPermissionsHtml(user, userPerm) : ''}

    <p class="auth-error" id="edit-user-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:12px">
      <button class="btn btn-secondary" id="edit-user-cancel">Cancelar</button>
      <button class="btn btn-primary" id="edit-user-save">Salvar Alterações</button>
    </div>
  `);

  const gridItems = document.querySelectorAll('#edit-user-avatar-grid .avatar-grid-item');
  const selectAvatar = (item) => {
    gridItems.forEach(i => i.classList.toggle('selected', i === item));
    selectedAvatar = item ? item.dataset.avatarId : null;
  };
  gridItems.forEach(item => { item.onclick = () => selectAvatar(item); });
  document.getElementById('btn-remove-avatar').onclick = () => selectAvatar(null);

  if (showPermissionsSection) bindUserPermissions();

  document.getElementById('edit-user-cancel').onclick = Modal.close;

  document.getElementById('edit-user-save').onclick = async () => {
    const name = document.getElementById('edit-user-name').value.trim();
    const username = document.getElementById('edit-user-username').value.trim();
    const password = document.getElementById('edit-user-password').value;
    const err = document.getElementById('edit-user-error');

    if (!name || !username) {
      err.textContent = 'Nome e Usuário são obrigatórios';
      return;
    }

    const profile_type = showPermissionsSection
      ? parseInt(document.getElementById('edit-user-profile-type').value)
      : user.profile_type;
    const r = await window.api.auth.updateUser({
      id: user.id,
      name,
      username,
      password: password || null,
      avatar_image: selectedAvatar,
      profile_type,
    });
    if (!r.success) {
      err.textContent = r.error || 'Erro ao atualizar perfil';
      return;
    }

    if (showPermissionsSection) {
      const flag = id => (document.getElementById(id).checked ? 1 : 0);
      const permissions = {
        targetUserId: user.id,
        can_view_all: flag('edit-user-view-all'),
        can_edit_all: flag('edit-user-edit-all'),
      };
      for (const menu of Object.keys(MENU_PERMISSIONS)) permissions[`allow_${menu}`] = flag(`edit-user-menu-${menu}`);
      await window.api.permissions.update(permissions);
    }

    toast('Perfil atualizado com sucesso!');

    if (user.id === State.user.id) {
      Object.assign(State.user, { name, username, avatar_image: selectedAvatar, profile_type });
      State.permissions = await window.api.permissions.get(user.id);
      applyNavigationPermissions();
      renderSidebarUser();
    }

    Modal.close();
    renderSettings();
  };
}

/** Esconde do menu lateral o que o perfil não pode abrir. O servidor valida de novo. */
function applyNavigationPermissions() {
  for (const menu of Object.keys(MENU_PERMISSIONS)) {
    const btn = document.querySelector(`.nav-item[data-page="${menu}"]`);
    if (btn) btn.style.display = State.permissions?.['allow_' + menu] === 0 ? 'none' : 'flex';
  }
}
