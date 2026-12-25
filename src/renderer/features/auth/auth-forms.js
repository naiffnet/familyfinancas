/**
 * src/renderer/features/auth/auth-forms.js
 * Tela de login: vínculo do aparelho com a família e recuperação de senha por pergunta secreta.
 */
function bindPasswordToggle(buttonId, inputId) {
  document.getElementById(buttonId).onclick = () => {
    const input = document.getElementById(inputId);
    input.type = input.type === 'password' ? 'text' : 'password';
  };
}

/** Alterna entre o formulário de login e o de recuperação de senha. */
function toggleRecoveryForm(showRecovery) {
  document.getElementById('recovery-form-wrap').classList.toggle('hidden', !showRecovery);
  document.getElementById('login-form-wrap').classList.toggle('hidden', showRecovery);
}

async function initLoginScreen() {
  const list = document.getElementById('user-list');
  document.querySelector('.login-divider').style.display = 'none';

  if (localStorage.getItem('financeiro_family_id')) {
    // Etapa 2.6: não chamar auth:getUsers antes do login (evita 401 e enumeração de membros).
    const familyName = localStorage.getItem('financeiro_family_name');
    list.innerHTML = `
      <div style="text-align: center; font-size: 12px; color: var(--text-muted); margin-top: 8px; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%;">
        <span>🔒 Este aparelho é da <strong>${H(familyName || 'Família')}</strong></span>
        <button id="btn-change-family" style="background:none; border:none; color: var(--accent-light); cursor: pointer; text-decoration: underline; font-weight: 600; font-family: inherit; font-size: 12px; padding:0;">Trocar</button>
      </div>
    `;
    document.getElementById('btn-change-family').onclick = () => {
      localStorage.removeItem('financeiro_family_id');
      localStorage.removeItem('financeiro_family_name');
      initLoginScreen();
    };
  } else {
    list.innerHTML = `
      <div style="text-align: center; padding: 16px; font-size: 12px; color: var(--text-muted); background: rgba(255,255,255,0.01); border: 1px dashed var(--border); border-radius: var(--radius-sm); margin-bottom: 12px; line-height: 1.5;">
        Entre uma vez e este aparelho fica lembrado.
      </div>
    `;
  }
}

bindPasswordToggle('toggle-login-pass', 'login-password');

document.getElementById('go-register').onclick = (e) => { e.preventDefault(); openSignUpWizard(); };

document.getElementById('go-recover').onclick = (e) => {
  e.preventDefault();
  toggleRecoveryForm(true);
  document.getElementById('recovery-step-1').classList.remove('hidden');
  document.getElementById('recovery-step-2').classList.add('hidden');
  document.getElementById('recovery-error').textContent = '';
  document.getElementById('rec-username').value = '';
  document.getElementById('rec-answer').value = '';
  document.getElementById('rec-new-password').value = '';
};

document.getElementById('recovery-go-back').onclick = (e) => { e.preventDefault(); toggleRecoveryForm(false); };

function btnReset(id, label) {
  const btn = document.getElementById(id);
  btn.disabled = false;
  btn.textContent = label;
}

// Passo 1 da recuperação: carregar a pergunta secreta do usuário
document.getElementById('rec-verify-user-btn').onclick = async () => {
  const username = document.getElementById('rec-username').value.trim();
  const errEl = document.getElementById('recovery-error');
  errEl.textContent = '';
  if (!username) { errEl.textContent = 'Digite seu nome de usuário'; return; }

  try {
    const btn = document.getElementById('rec-verify-user-btn');
    btn.disabled = true; btn.textContent = 'Procurando...';
    const r = await window.api.auth.getRecoveryQuestion(username);
    btn.disabled = false; btn.textContent = 'Continuar';
    if (!r.success) { errEl.textContent = r.error; return; }

    document.getElementById('rec-question-text').textContent = r.question;
    document.getElementById('recovery-step-1').classList.add('hidden');
    document.getElementById('recovery-step-2').classList.remove('hidden');
  } catch (err) {
    console.error(err);
    btnReset('rec-verify-user-btn', 'Continuar');
    errEl.textContent = 'Sem internet. Tente de novo.';
  }
};

// Passo 2 da recuperação: resposta + nova senha
document.getElementById('recovery-form').onsubmit = async (e) => {
  e.preventDefault();
  const username = document.getElementById('rec-username').value.trim();
  const answer = document.getElementById('rec-answer').value.trim();
  const newPassword = document.getElementById('rec-new-password').value;
  const errEl = document.getElementById('recovery-error');
  errEl.textContent = '';

  if (!answer || !newPassword) { errEl.textContent = 'Preencha a resposta e a nova senha'; return; }
  if (newPassword.length < 8) { errEl.textContent = 'A nova senha precisa ter 8 letras ou números, ou mais'; return; }

  try {
    const btn = document.getElementById('rec-reset-btn');
    btn.disabled = true; btn.textContent = 'Salvando...';
    const r = await window.api.auth.resetPasswordWithAnswer({ username, answer, newPassword });
    btn.disabled = false; btn.textContent = 'Salvar senha nova';
    if (!r.success) { errEl.textContent = r.error; return; }

    toast('Senha nova salva! Agora é só entrar.');
    toggleRecoveryForm(false);
    document.getElementById('login-username').value = username;
    document.getElementById('login-password').value = '';
    document.getElementById('login-password').focus();
  } catch (err) {
    console.error(err);
    btnReset('rec-reset-btn', 'Salvar senha nova');
    errEl.textContent = 'Sem internet. Tente de novo.';
  }
};
