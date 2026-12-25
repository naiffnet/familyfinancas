/**
 * src/renderer/features/settings/settings-profile.js
 * Aba "Meu perfil": dados pessoais, senha, aviso de vencimento e pessoas da família.
 */
/** LGPD: de criança e adolescente só pedimos nome e usuário; documentos e contato são opcionais. */
const needsPersonalData = () => State.user.profile_type < 3;

const RECOVERY_QUESTIONS = [
  'Qual o nome de solteira da sua mãe?',
  'Qual o nome do seu primeiro animal de estimação?',
  'Em qual cidade você nasceu?',
  'Qual o nome da sua primeira escola?',
  'Qual o modelo do seu primeiro carro?'
];

function renderSettingsProfileTab(bodyEl, { users, settings }) {
  const user = State.user;
  const hasRecovery = !!user.recovery_question;
  const canEditAll = State.permissions.can_edit_all === 1;
  const required = '<span style="color: #ef4444;">*</span>';
  const requiredForAdults = needsPersonalData() ? required : '<small>(opcional)</small>';

  bodyEl.innerHTML = `
    <div class="settings-tab-header">
      <div>
        <h3>Meu perfil</h3>
        <p>Seus dados, sua senha e quem usa o app na família.</p>
      </div>
      <span class="settings-sec-pill ${hasRecovery ? 'sec-ok' : 'sec-warn'}">
        ${hasRecovery ? '🛡️ Dá para recuperar a senha' : '⚠️ Sem como recuperar a senha'}
      </span>
    </div>

    ${!hasRecovery ? `
    <div class="settings-alert-banner">
      <span>⚠️</span>
      <div>
        <strong>Se esquecer a senha, hoje não tem como recuperar.</strong>
        <span>Escolha uma pergunta e escreva a resposta.</span>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-go-recovery" style="margin-top:8px">Escolher pergunta agora</button>
      </div>
    </div>` : ''}

    <!-- Avatar e nome -->
    <div class="settings-profile-hero">
      ${renderAvatarHtml(user, 56)}
      <div style="flex:1;min-width:0;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <h4 style="margin:0;font-size:17px;font-weight:800;color:var(--text-primary);">${H(user.name)}</h4>
          <span class="dash-family-pill" style="font-size:12px;padding:2px 9px;">${PROFILE_LABELS[user.profile_type] || 'Membro'}</span>
        </div>
        <p style="margin:4px 0 0;font-size:12.5px;color:var(--text-muted);">@${H(user.username)}${State.familyName ? ` • 🏠 ${H(State.familyName)}` : ''}</p>
      </div>
    </div>

    <!-- Dados pessoais -->
    <div class="settings-section-card">
      <div class="settings-card-eyebrow" style="color:var(--accent-light);">
        <span>👤</span> Seus dados
      </div>
      <div class="form-row" style="margin-bottom: 12px;">
        <div class="form-group">
          <label>Nome ${required}</label>
          <input type="text" id="prof-first-name" value="${H(user.first_name)}">
        </div>
        <div class="form-group">
          <label>Sobrenome ${required}</label>
          <input type="text" id="prof-last-name" value="${H(user.last_name)}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>CPF ${requiredForAdults}</label>
          <input type="text" id="prof-cpf" placeholder="000.000.000-00" value="${H(user.cpf)}" maxlength="14">
        </div>
        <div class="form-group">
          <label>Data de nascimento ${requiredForAdults}</label>
          <input type="date" id="prof-birth-date" value="${H(user.birth_date)}">
        </div>
      </div>
    </div>

    <!-- Contato -->
    <div class="settings-section-card">
      <div class="settings-card-eyebrow" style="color:var(--info);">
        <span>📱</span> Contato
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>E-mail ${requiredForAdults}</label>
          <input type="email" id="prof-email" placeholder="seu-email@provedor.com" value="${H(user.email)}">
        </div>
        <div class="form-group">
          <label>Celular (WhatsApp) ${requiredForAdults}</label>
          <input type="text" id="prof-phone" placeholder="(00) 00000-0000" value="${H(user.phone)}" maxlength="15">
        </div>
      </div>
    </div>

    <!-- Senha e acesso -->
    <div class="settings-section-card">
      <div class="settings-card-eyebrow" style="color:#8b5cf6;">
        <span>🔒</span> Senha e acesso
      </div>
      <div class="form-row" style="margin-bottom: 12px;">
        <div class="form-group">
          <label>Nome de usuário (para entrar) ${required}</label>
          <input type="text" id="prof-username" value="${H(user.username)}" autocomplete="username" ${user.username === 'adm' ? 'disabled' : ''}>
        </div>
        <div class="form-group">
          <label>Nova senha <small>(só se quiser trocar)</small></label>
          <input type="password" id="prof-password" autocomplete="new-password" placeholder="Mínimo de 8 caracteres">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Pergunta para recuperar a senha ${required}</label>
          <select id="prof-recovery-question">
            ${RECOVERY_QUESTIONS.map(q => `<option value="${q}" ${user.recovery_question === q ? 'selected' : ''}>${q}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Resposta <small>${hasRecovery ? '(só se quiser trocar)' : ''}</small></label>
          <input type="text" id="prof-recovery-answer" placeholder="${hasRecovery ? 'Deixe em branco para manter' : 'Escreva a resposta'}">
        </div>
      </div>
      <div class="form-group" style="margin-top: 12px;">
        <label for="prof-current-password">Senha atual <small>(só para trocar a senha ou a pergunta)</small></label>
        <input type="password" id="prof-current-password" autocomplete="current-password">
      </div>
    </div>

    <p class="auth-error" id="prof-error-text" style="margin: 0; font-size: 12px;"></p>

    <div style="display: flex; justify-content: flex-end; margin-top: 12px; margin-bottom: 24px;">
      <button class="btn btn-primary" id="save-my-profile" style="padding: 10px 24px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
        <span>💾</span> Salvar
      </button>
    </div>

    <!-- Avisos de contas a vencer -->
    <h4 style="margin: 16px 0 10px 0; font-size: 14px; font-weight: 700; color: var(--text-primary); border-top: 1px solid var(--border); padding-top: 16px;">
      ⏰ Aviso de contas a vencer
    </h4>
    <div class="form-group">
      <label for="alert-days">Avisar quantos dias antes de vencer?</label>
      <div style="display:flex;align-items:center;gap:12px;margin-top:8px;flex-wrap:wrap">
        <input type="number" id="alert-days" min="1" max="30" value="${H(settings.alert_days_before || 3)}" style="width:100px; padding:8px; border-radius:var(--radius-sm); border:1px solid var(--border); background:var(--bg-surface); color:var(--text-primary)">
        <span style="color:var(--text-muted);font-size:13px">dia(s) antes</span>
        <button class="btn btn-primary btn-sm" id="save-alert-days">Salvar</button>
      </div>
    </div>

    <!-- Pessoas da família -->
    <h4 style="margin: 24px 0 10px 0; font-size: 14px; font-weight: 700; color: var(--text-primary); border-top: 1px solid var(--border); padding-top: 16px;">
      👥 Quem usa o app
    </h4>
    <div class="settings-list" style="margin-bottom: 12px;">
      ${users.map(u => `
        <div class="settings-item" data-id="${H(u.id)}" ${canEditAll ? 'draggable="true"' : ''} style="justify-content: space-between; ${canEditAll ? 'cursor: grab;' : ''}">
          <div style="display: flex; align-items: center; gap: 12px;">
            ${renderAvatarHtml(u, 36)}
            <div class="settings-item-info"><div class="settings-item-name">${H(u.name)}</div><div class="settings-item-sub">@${H(u.username)} • <span style="color: var(--accent-light); font-weight: 600;">${PROFILE_LABELS[u.profile_type] || 'Membro'}</span></div></div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            ${u.id === user.id ? '<span class="badge badge-green">Você</span>' : ''}
            ${canEditAll ? `<button class="btn-icon-sm btn-edit-user" data-id="${H(u.id)}" title="Editar pessoa" aria-label="Editar ${H(u.name)}">✏️</button>` : ''}
            ${canEditAll && u.id !== user.id && u.username !== 'adm' ? `<button class="btn-icon-sm btn-delete-user" data-id="${H(u.id)}" title="Tirar do app" aria-label="Excluir ${H(u.name)}" style="background: none; border: none; cursor: pointer; font-size: 14px;">🗑️</button>` : ''}
          </div>
        </div>`).join('')}
    </div>
    ${canEditAll ? `<button class="btn btn-secondary btn-sm" id="btn-add-user" style="align-self: flex-start;">+ Adicionar pessoa da família</button>` : ''}
  `;

  const goRecovery = document.getElementById('btn-go-recovery');
  if (goRecovery) goRecovery.onclick = () => {
    const question = document.getElementById('prof-recovery-question');
    question.scrollIntoView({ behavior: 'smooth', block: 'center' });
    question.focus({ preventScroll: true });
  };

  bindProfileMasks();
  document.getElementById('save-my-profile').onclick = saveMyProfile;

  document.getElementById('save-alert-days').onclick = async () => {
    const days = parseInt(document.getElementById('alert-days').value);
    if (!days || days < 1) { toast('Informe um valor válido', 'error'); return; }
    await window.api.settings.set(State.user.id, 'alert_days_before', days);
    State.settings.alert_days_before = days;
    toast('Aviso de vencimento salvo!');
  };

  if (!canEditAll) return;
  const userOf = btn => users.find(u => u.id === parseInt(btn.dataset.id));

  document.getElementById('btn-add-user').onclick = () => openRegisterModal();
  bodyEl.querySelectorAll('.btn-edit-user').forEach(btn => {
    btn.onclick = () => openEditUserModal(userOf(btn));
  });
  bodyEl.querySelectorAll('.btn-delete-user').forEach(btn => {
    btn.onclick = async () => {
      const target = userOf(btn);
      if (!await Modal.confirm(`Tirar "${target.name}" do app? Essa pessoa não vai mais conseguir entrar.`)) return;
      const r = await window.api.auth.deleteUser(target.id);
      if (r && r.error) {
        toast(r.error, 'error');
      } else {
        toast('Pessoa removida do app');
        openSettingsModal('profile');
      }
    };
  });
}

/** Máscaras de digitação do CPF, do celular e do nome de usuário. */
function bindProfileMasks() {
  document.getElementById('prof-cpf').oninput = (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 9) e.target.value = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`;
    else if (v.length > 6) e.target.value = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6)}`;
    else if (v.length > 3) e.target.value = `${v.slice(0, 3)}.${v.slice(3)}`;
    else e.target.value = v;
  };

  document.getElementById('prof-phone').oninput = (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 7) e.target.value = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
    else if (v.length > 2) e.target.value = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    else if (v.length > 0) e.target.value = `(${v}`;
    else e.target.value = v;
  };

  document.getElementById('prof-username').oninput = (e) => {
    e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, '');
  };
}

async function saveMyProfile() {
  const err = document.getElementById('prof-error-text');
  err.textContent = '';
  const field = id => document.getElementById(id).value.trim();

  const first_name = field('prof-first-name');
  const last_name = field('prof-last-name');
  const profile = {
    name: `${first_name} ${last_name}`,
    first_name,
    last_name,
    cpf: field('prof-cpf'),
    birth_date: field('prof-birth-date'),
    email: field('prof-email'),
    phone: field('prof-phone'),
    username: field('prof-username'),
  };
  const password = document.getElementById('prof-password').value; // sem trim: espaços fazem parte da senha
  const recovery_answer = field('prof-recovery-answer');

  const mandatory = needsPersonalData() ? Object.values(profile) : [first_name, last_name, profile.username];
  if (mandatory.some(v => !v)) { err.textContent = 'Preencha os campos com * antes de salvar'; return; }
  if (profile.cpf && profile.cpf.length < 14) { err.textContent = 'CPF inválido'; return; }
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) { err.textContent = 'E-mail inválido'; return; }
  if (profile.phone && profile.phone.length < 14) { err.textContent = 'Celular inválido'; return; }

  const payload = { id: State.user.id, ...profile };
  const recovery_question = document.getElementById('prof-recovery-question').value;
  if (!recovery_answer && State.user.recovery_question && recovery_question !== State.user.recovery_question) {
    err.textContent = 'Para trocar a pergunta, escreva também a resposta';
    return;
  }
  if (password.trim() !== '') {
    if (password.length < 8) { err.textContent = 'A senha nova precisa ter 8 letras ou números, ou mais'; return; }
    payload.password = password;
  }
  if (recovery_answer) Object.assign(payload, { recovery_question, recovery_answer });
  if (payload.password || recovery_answer) {
    payload.current_password = document.getElementById('prof-current-password').value;
    if (!payload.current_password) { err.textContent = 'Digite sua senha atual para trocar a senha ou a pergunta'; return; }
  }

  const r = await window.api.auth.updateUser(payload);
  if (!r.success) { err.textContent = r.error; return; }

  if (payload.password) {
    // Trocar a senha encerra a sessão em todos os aparelhos, inclusive neste
    toast('Senha trocada! Entre de novo com a senha nova.', 'success');
    setTimeout(() => { window.location.reload(); }, 1800);
    return;
  }
  Object.assign(State.user, profile, recovery_answer ? { recovery_question } : {});
  document.getElementById('sidebar-user-name').textContent = State.user.name;
  toast('Seus dados foram salvos!', 'success');
  openSettingsModal('profile');
}
