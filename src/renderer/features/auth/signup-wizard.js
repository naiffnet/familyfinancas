/**
 * src/renderer/features/auth/signup-wizard.js
 * Cadastro de família e responsável em 3 passos (marcação em app.html, #signup-wizard-overlay).
 */
const SIGNUP_STEPS = {
  1: { fill: '0%',   subtitle: 'Passo 1: Seus dados pessoais de cadastro',  back: '← Cancelar', next: 'Avançar →' },
  2: { fill: '50%',  subtitle: 'Passo 2: Contatos e grupo familiar',        back: '← Voltar',   next: 'Avançar →' },
  3: { fill: '100%', subtitle: 'Passo 3: Credenciais de acesso seguro',     back: '← Voltar',   next: 'Criar Conta 🎉' },
};

// Índice = pontuação da senha (0 = campo vazio)
const PASSWORD_LEVELS = [
  { width: '0%',   color: '#ef4444', label: 'Muito fraca' },
  { width: '20%',  color: '#ef4444', label: 'Muito fraca 🔴' },
  { width: '40%',  color: '#f59e0b', label: 'Fraca 🟡' },
  { width: '60%',  color: '#fbbf24', label: 'Média 🟡' },
  { width: '80%',  color: '#34d399', label: 'Forte 🟢' },
  { width: '100%', color: '#10b981', label: 'Excelente ⚡🟢' },
];

let currentSignUpStep = 1;

function openSignUpWizard() {
  const overlay = document.getElementById('signup-wizard-overlay');
  overlay.style.display = 'flex';
  overlay.classList.add('active');
  showSignUpStep(1);
  ['first-name', 'last-name', 'cpf', 'birth-date', 'email', 'phone', 'family-name', 'username', 'password']
    .forEach(field => { document.getElementById(`wiz-${field}`).value = ''; });
}

function showSignUpStep(step) {
  currentSignUpStep = step;
  document.getElementById('wiz-error-text').textContent = '';

  for (let i = 1; i <= 3; i++) {
    document.getElementById(`wizard-pane-${i}`).classList.toggle('hidden', i !== step);
    const node = document.getElementById(`step-node-${i}`);
    node.classList.toggle('completed', i < step);
    node.classList.toggle('active', i === step);
  }

  const { fill, subtitle, back, next } = SIGNUP_STEPS[step];
  document.getElementById('wizard-line-fill').style.width = fill;
  document.getElementById('wizard-sub-text').textContent = subtitle;
  document.getElementById('wiz-btn-next').textContent = next;
  const backBtn = document.getElementById('wiz-btn-back');
  backBtn.classList.remove('hidden');
  backBtn.textContent = back;
}

/** Campos do assistente já sem espaços nas pontas; a senha fica exatamente como digitada. */
function readSignUpForm() {
  const val = field => document.getElementById(`wiz-${field}`).value.trim();
  return {
    firstName: val('first-name'),
    lastName: val('last-name'),
    cpf: val('cpf'),
    birthDate: val('birth-date'),
    email: val('email'),
    phone: val('phone'),
    familyName: val('family-name'),
    username: val('username'),
    password: document.getElementById('wiz-password').value,
    recoveryQuestion: document.getElementById('wiz-recovery-question').value,
    recoveryAnswer: val('recovery-answer'),
    acceptedTerms: document.getElementById('wiz-accepted-terms').checked,
  };
}

function submitPersonalStep(form, err) {
  if (!form.firstName || !form.lastName || !form.cpf || !form.birthDate) {
    err.textContent = 'Por favor, preencha todos os campos pessoais';
    return;
  }
  if (form.cpf.length < 14) { err.textContent = 'Por favor, digite um CPF válido'; return; }
  showSignUpStep(2);
}

async function submitContactStep(form, err, nextBtn) {
  if (!form.email || !form.phone) { err.textContent = 'Por favor, preencha o E-mail e o Celular'; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { err.textContent = 'Por favor, digite um e-mail válido'; return; }
  if (form.phone.length < 14) { err.textContent = 'Por favor, digite um celular válido'; return; }

  if (form.familyName) {
    try {
      nextBtn.disabled = true;
      nextBtn.textContent = 'Verificando...';
      const existingFamily = await window.api.families.checkName(form.familyName);
      if (existingFamily && existingFamily.exists) {
        // O avanço logo abaixo limpa este aviso: hoje ele não chega a aparecer na tela.
        err.textContent = 'Já existe uma família com este nome. Se deseja entrar nela, peça ao responsável para adicionar você em Configurações → Meu perfil → Adicionar pessoa da família. Para criar uma nova família, escolha outro nome ou avance novamente.';
      }
    } catch (e) {
      console.error('Error verifying family name:', e);
    } finally {
      nextBtn.disabled = false;
    }
  }
  showSignUpStep(3);
}

async function submitCredentialsStep(form, err, nextBtn) {
  if (!form.username || !form.password || !form.recoveryQuestion || !form.recoveryAnswer) {
    err.textContent = 'Por favor, preencha todos os campos do Passo 3';
    return;
  }
  if (!form.acceptedTerms) {
    err.textContent = 'Você deve aceitar os Termos de Uso e Política de Privacidade para cadastrar-se';
    return;
  }
  if (form.password.length < 8) { err.textContent = 'A senha deve possuir no mínimo 8 caracteres'; return; }

  nextBtn.disabled = true;
  nextBtn.textContent = 'Processando...';
  const r = await window.api.auth.register({
    name: `${form.firstName} ${form.lastName}`,
    first_name: form.firstName,
    last_name: form.lastName,
    cpf: form.cpf,
    birth_date: form.birthDate,
    email: form.email,
    phone: form.phone,
    familyName: form.familyName,
    familyId: null, // o cadastro público sempre cria uma família; entrar em outra é com o responsável
    username: form.username,
    password: form.password,
    recovery_question: form.recoveryQuestion,
    recovery_answer: form.recoveryAnswer,
    accepted_terms_timestamp: new Date().toISOString(),
    accepted_terms_version: 1,
  });
  nextBtn.disabled = false;
  nextBtn.textContent = SIGNUP_STEPS[3].next;
  if (!r.success) { err.textContent = r.error; return; }

  toast('Família e conta criadas com sucesso!');
  const overlay = document.getElementById('signup-wizard-overlay');
  overlay.classList.remove('active');
  // Espera a transição do CSS, a menos que o assistente tenha sido reaberto
  setTimeout(() => { if (!overlay.classList.contains('active')) overlay.style.display = 'none'; }, 300);

  document.getElementById('login-username').value = form.username;
  document.getElementById('login-password').focus();
  await initLoginScreen();
}

document.getElementById('wiz-btn-back').onclick = () => {
  if (currentSignUpStep === 1) document.getElementById('signup-wizard-overlay').classList.remove('active');
  else showSignUpStep(currentSignUpStep - 1);
};

document.getElementById('wiz-btn-next').onclick = async (e) => {
  const submitStep = { 1: submitPersonalStep, 2: submitContactStep, 3: submitCredentialsStep }[currentSignUpStep];
  const err = document.getElementById('wiz-error-text');
  err.textContent = '';
  await submitStep(readSignUpForm(), err, e.currentTarget);
};

// Máscara 000.000.000-00
document.getElementById('wiz-cpf').oninput = (e) => {
  const d = e.target.value.replace(/\D/g, '').slice(0, 11);
  if (d.length > 9) e.target.value = `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  else if (d.length > 6) e.target.value = `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  else if (d.length > 3) e.target.value = `${d.slice(0, 3)}.${d.slice(3)}`;
  else e.target.value = d;
};

// Máscara (00) 00000-0000
document.getElementById('wiz-phone').oninput = (e) => {
  const d = e.target.value.replace(/\D/g, '').slice(0, 11);
  if (d.length > 7) e.target.value = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  else if (d.length > 2) e.target.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
  else e.target.value = d ? `(${d}` : '';
};

document.getElementById('wiz-username').oninput = (e) => {
  e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, '');
};

document.getElementById('wiz-password').oninput = (e) => {
  const pwd = e.target.value;
  const score = [pwd.length >= 6, pwd.length >= 10, /\d/.test(pwd), /[a-zA-Z]/.test(pwd), /[^a-zA-Z0-9]/.test(pwd)]
    .filter(Boolean).length;
  const { width, color, label } = PASSWORD_LEVELS[score];
  const bar = document.getElementById('wiz-pass-strength-bar');
  const text = document.getElementById('wiz-pass-strength-text');
  bar.style.width = width;
  bar.style.backgroundColor = color;
  text.textContent = `Força: ${label}`;
  text.style.color = color;
};

bindPasswordToggle('toggle-wiz-pass', 'wiz-password');
