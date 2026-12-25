/**
 * src/renderer/features/auth/user-modals.js
 * Modais de criar/editar pessoa da família, com papéis, permissões e menus liberados.
 */
const MENU_PERMISSIONS = {
  dashboard: '📊 Início',
  recurring: '🔄 Contas & Gastos',
  accounts:  '🏦 Bancos & Cartões',
  budget:    '📋 Limites de Gasto',
  goals:     '🎯 Cofrinhos',
  reports:   '📈 Análises',
};

// Papéis atribuíveis (profile_type) e o que cada um libera por padrão
const FAMILY_ROLES = {
  2: {
    option: 'Adulto responsável',
    fullAccess: true,
    menus: Object.keys(MENU_PERMISSIONS),
    about: 'Vê e muda tudo: contas, cartões, limites, análises e as pessoas da família.',
  },
  3: {
    option: 'Filho(a) mais velho(a)',
    fullAccess: false,
    menus: ['dashboard', 'recurring', 'goals'],
    about: 'Vê: Início, Contas & Gastos e Cofrinhos, só com o que é dele(a). Não vê: bancos, limites e análises da família. Pode anotar e mudar os próprios gastos.',
  },
  4: {
    option: 'Filho(a) do meio',
    fullAccess: false,
    menus: ['dashboard', 'goals'],
    about: 'Vê: Início e Cofrinhos. Não vê: contas, bancos, limites e análises da família. Pode anotar os próprios gastos.',
  },
  5: {
    option: 'Criança pequena',
    fullAccess: false,
    menus: ['dashboard'],
    about: 'Uma tela só, bem simples: quanto tem, quanto já gastou e um botão para anotar.',
  },
};

const roleOptionsHtml = (selected) => Object.entries(FAMILY_ROLES).map(([type, role]) =>
  `<option value="${type}" ${selected === Number(type) ? 'selected' : ''}>${role.option}</option>`).join('');

function openRegisterModal() {
  Modal.open('Adicionar pessoa da família', `
    <div class="form-group">
      <label for="mod-role">Quem é?</label>
      <select id="mod-role"><option value="">Escolha…</option>${roleOptionsHtml()}</select>
      <p class="more-options-hint" id="mod-role-about"></p>
    </div>
    <div class="form-group"><label for="mod-name">Nome</label><input type="text" id="mod-name" placeholder="Ex: Lucas Silva"></div>
    <div class="form-group"><label for="mod-username">Nome para entrar</label><input type="text" id="mod-username" placeholder="Ex: lucas" autocomplete="off"></div>
    <div class="form-group"><label for="mod-password">Senha</label><input type="password" id="mod-password" placeholder="8 letras ou números, ou mais" autocomplete="new-password"></div>
    <label class="terms-gate-check">
      <input type="checkbox" id="mod-consent">
      <span>Tenho autorização desta pessoa para cadastrá-la. Se for menor de 18 anos, declaro que sou o pai, a mãe ou o responsável legal e autorizo o uso dos dados dela no app.</span>
    </label>
    <p class="auth-error" id="mod-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="mod-cancel">Cancelar</button>
      <button class="btn btn-primary" id="mod-save">Adicionar</button>
    </div>`);
  const byId = id => document.getElementById(id);
  byId('mod-role').onchange = () => { byId('mod-role-about').textContent = FAMILY_ROLES[byId('mod-role').value]?.about || ''; };
  byId('mod-cancel').onclick = Modal.close;
  byId('mod-save').onclick = async () => {
    const profile_type = Number(byId('mod-role').value);
    const name = byId('mod-name').value.trim();
    const username = byId('mod-username').value.trim();
    const password = byId('mod-password').value;
    const err = byId('mod-error');
    if (!profile_type) { err.textContent = 'Escolha quem é esta pessoa'; return; }
    if (!name || !username || !password) { err.textContent = 'Preencha nome, nome para entrar e senha'; return; }
    const guardian_consent = byId('mod-consent').checked;
    if (!guardian_consent) { err.textContent = 'Marque a caixinha de autorização para continuar'; return; }

    byId('mod-save').disabled = true;
    const r = await window.api.auth.register({ name, username, password, guardian_consent, familyId: State.user.family_id });
    if (!r.success) { err.textContent = r.error; byId('mod-save').disabled = false; return; }
    const roleSaved = await saveNewMemberRole({ id: r.userId, name, username, profile_type });
    Modal.close();
    if (roleSaved) toast(`${name} já pode entrar no app!`);
    else toast(`${name} foi adicionado(a), mas não deu para salvar quem é. Toque em ✏️ ao lado do nome e escolha de novo.`, 'warning');
    renderSettings();
  };
}

/** O cadastro sempre cria a pessoa como filho(a) mais velho(a); o papel escolhido é gravado em seguida. */
async function saveNewMemberRole(user) {
  try {
    const role = FAMILY_ROLES[user.profile_type];
    const updated = await window.api.auth.updateUser(user);
    if (!updated?.success) return false;
    const full = role.fullAccess ? 1 : 0;
    const permissions = { targetUserId: user.id, can_view_all: full, can_edit_all: full };
    for (const menu of Object.keys(MENU_PERMISSIONS)) permissions[`allow_${menu}`] = role.menus.includes(menu) ? 1 : 0;
    const saved = await window.api.permissions.update(permissions);
    return !saved?.error && saved?.success !== false;
  } catch (e) {
    console.error('Erro ao salvar o papel da pessoa:', e);
    return false;
  }
}

function permissionSwitchHtml(id, title, description, checked) {
  return `
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: rgba(255,255,255,0.02); border-radius: var(--radius-sm); border: 1px solid var(--border);">
      <div style="display: flex; flex-direction: column;">
        <span style="font-size: 13px; font-weight: 600;">${title}</span>
        <span style="font-size: 12px; color: var(--text-muted);">${description}</span>
      </div>
      <label class="switch-toggle">
        <input type="checkbox" id="${id}" ${checked ? 'checked' : ''}>
        <span class="switch-slider"></span>
      </label>
    </div>`;
}

/** Espaço reservado do filho: os três combinados, iguais aqui e em "Nossa Casa". */
function housePermissionsHtml(userPerm) {
  const levels = [[1, 'Só o resumo: quanto gastou e em quê'], [2, 'Tudo: cada gasto e quem ajudou'], [0, 'Nada']];
  return `
    ${permissionSwitchHtml('house-private', '🔒 Espaço só dele(a)', 'O que ele(a) anota, só ele(a) vê, nem você. Para a casa aparece o que for marcado como ajuda. Se desligar depois, tudo volta a aparecer para você, e ele(a) fica sabendo.', userPerm.private_space === 1)}
    <div class="form-group" style="margin-top:12px">
      <label for="house-amount-month">Quanto combinaram de ajuda por mês (R$)</label>
      <input type="number" id="house-amount-month" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 300,00" value="${H(userPerm.house_amount || '')}">
    </div>
    <div class="form-group">
      <label for="house-level">O que ele(a) vê do dinheiro da casa</label>
      <select id="house-level">${levels.map(([value, text]) => `<option value="${value}" ${userPerm.show_house === value ? 'selected' : ''}>${text}</option>`).join('')}</select>
    </div>`;
}

const readHousePermissions = () => ({
  private_space: document.getElementById('house-private').checked ? 1 : 0,
  house_amount: Math.max(0, parseFloat(document.getElementById('house-amount-month').value) || 0),
  show_house: Number(document.getElementById('house-level').value),
});

function userPermissionsHtml(user, userPerm) {
  return `
    <div class="settings-section" style="border-top: 1px solid var(--border); padding-top: 16px; margin-top: 16px;">
      <div style="font-size: 13px; font-weight: 700; color: var(--accent-light); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
        <span>🔒</span> O que esta pessoa pode ver e fazer
      </div>

      <div class="form-group" style="margin-bottom: 12px;">
        <label for="edit-user-profile-type">Quem é?</label>
        <select id="edit-user-profile-type" style="width: 100%; padding: 10px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-sm); color: var(--text-primary); font-size: 14px;">
          ${roleOptionsHtml(user.profile_type)}
        </select>
      </div>

      <div id="profile-explanation" class="more-options-hint"></div>
      <div id="house-perms-section">${housePermissionsHtml(userPerm)}</div>

      <div style="margin-bottom: 12px;">
        <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); cursor: pointer;">
          <input type="checkbox" id="toggle-custom-perms" style="cursor: pointer;">
          <span>Escolher o que esta pessoa vê</span>
        </label>
      </div>

      <div id="custom-perms-section" style="display: none;">
        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px;">
          ${permissionSwitchHtml('edit-user-view-all', 'Ver tudo', 'Vê os gastos e entradas de toda a família', userPerm.can_view_all === 1)}
          ${permissionSwitchHtml('edit-user-edit-all', 'Mudar tudo', 'Pode mudar contas, limites e pessoas da família', userPerm.can_edit_all === 1)}
        </div>

        <div style="font-size: 12px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px;">Telas que aparecem</div>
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

/** As permissões gravadas são diferentes das que o papel daria sozinho? */
function hasCustomPermissions(role, userPerm) {
  const full = role.fullAccess ? 1 : 0;
  return userPerm.can_view_all !== full || userPerm.can_edit_all !== full
    || Object.keys(MENU_PERMISSIONS).some(menu => (userPerm['allow_' + menu] !== 0) !== role.menus.includes(menu));
}

function bindUserPermissions(userPerm) {
  const typeSelect = document.getElementById('edit-user-profile-type');
  const toggleCustom = document.getElementById('toggle-custom-perms');
  // Abre já no modo personalizado para que salvar o nome, por exemplo, não desfaça as permissões da pessoa
  toggleCustom.checked = hasCustomPermissions(FAMILY_ROLES[typeSelect.value], userPerm);
  document.getElementById('custom-perms-section').style.display = toggleCustom.checked ? 'block' : 'none';

  const applyRole = () => {
    const role = FAMILY_ROLES[typeSelect.value];
    document.getElementById('profile-explanation').textContent = role.about;
    // Só filhos mais velhos e do meio têm espaço reservado
    document.getElementById('house-perms-section').hidden = !['3', '4'].includes(typeSelect.value);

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

  Modal.open(user.id === State.user.id ? 'Mudar meus dados' : `Mudar dados de ${user.name}`, `
    <div class="form-group">
      <label for="edit-user-name">Nome</label>
      <input type="text" id="edit-user-name" value="${H(user.name)}">
    </div>
    <div class="form-group">
      <label for="edit-user-username">Nome para entrar</label>
      <input type="text" id="edit-user-username" value="${H(user.username)}">
    </div>
    <div class="form-group">
      <label for="edit-user-password">Senha nova</label>
      <input type="password" id="edit-user-password" placeholder="Deixe em branco para não mudar" autocomplete="new-password">
    </div>
    ${user.id === State.user.id ? `
    <div class="form-group">
      <label>Senha atual <small>(só para trocar a senha)</small></label>
      <input type="password" id="edit-user-current-password" autocomplete="current-password">
    </div>` : ''}

    <div class="form-group">
      <label class="avatar-selector-label">Escolha uma figura</label>
      <div class="avatar-grid" id="edit-user-avatar-grid">
        ${Object.entries(AVATARS).map(([key, svg]) =>
          `<div class="avatar-grid-item ${selectedAvatar === key ? 'selected' : ''}" data-avatar-id="${key}">${svg}</div>`).join('')}
      </div>
      <button class="btn btn-secondary btn-sm" id="btn-remove-avatar" style="width: 100%;">Usar só as letras do nome</button>
    </div>

    ${showPermissionsSection ? userPermissionsHtml(user, userPerm) : ''}

    <p class="auth-error" id="edit-user-error"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:12px">
      <button class="btn btn-secondary" id="edit-user-cancel">Cancelar</button>
      <button class="btn btn-primary" id="edit-user-save">Salvar</button>
    </div>
  `);

  const gridItems = document.querySelectorAll('#edit-user-avatar-grid .avatar-grid-item');
  const selectAvatar = (item) => {
    gridItems.forEach(i => i.classList.toggle('selected', i === item));
    selectedAvatar = item ? item.dataset.avatarId : null;
  };
  gridItems.forEach(item => { item.onclick = () => selectAvatar(item); });
  document.getElementById('btn-remove-avatar').onclick = () => selectAvatar(null);

  if (showPermissionsSection) bindUserPermissions(userPerm);

  document.getElementById('edit-user-cancel').onclick = Modal.close;

  document.getElementById('edit-user-save').onclick = async () => {
    const name = document.getElementById('edit-user-name').value.trim();
    const username = document.getElementById('edit-user-username').value.trim();
    const password = document.getElementById('edit-user-password').value;
    const err = document.getElementById('edit-user-error');

    if (!name || !username) {
      err.textContent = 'Preencha o nome e o nome para entrar';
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
      current_password: document.getElementById('edit-user-current-password')?.value,
      avatar_image: selectedAvatar,
      profile_type,
    });
    if (!r.success) {
      err.textContent = r.error || 'Não deu para salvar. Tente de novo.';
      return;
    }

    if (showPermissionsSection) {
      const flag = id => (document.getElementById(id).checked ? 1 : 0);
      const permissions = {
        targetUserId: user.id,
        can_view_all: flag('edit-user-view-all'),
        can_edit_all: flag('edit-user-edit-all'),
        ...readHousePermissions(),
      };
      for (const menu of Object.keys(MENU_PERMISSIONS)) permissions[`allow_${menu}`] = flag(`edit-user-menu-${menu}`);
      await window.api.permissions.update(permissions);
    }

    toast('Dados salvos!');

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

/** Esconde todo atalho (menu lateral, barra do celular, "Mais", tela inicial) para o que o perfil não pode abrir. O servidor valida de novo. */
function applyNavigationPermissions() {
  document.body.classList.toggle('is-child', State.user.profile_type > 2);
  document.body.classList.toggle('deny-families', State.user.profile_type !== 1);
  for (const menu of Object.keys(MENU_PERMISSIONS)) {
    document.body.classList.toggle('deny-' + menu, State.permissions?.['allow_' + menu] === 0);
  }
}
