/**
 * src/renderer/features/auth/app-session.js
 * Início e fim da sessão, modo manutenção do ADM (impersonation), QR da rede local,
 * menu lateral e registro do service worker.
 */
const PROFILE_LABELS = {
  1: 'Administrador do app',
  2: 'Responsável pela família',
  3: 'Filho(a) mais velho(a)',
  4: 'Filho(a) do meio',
  5: 'Filho(a) mais novo(a)'
};

async function startApp(user) {
  State.user = user;
  State.budgetUserId = user.id;
  State.settings = await window.api.settings.get(user.id);
  State.permissions = await window.api.permissions.get(user.id);

  if (user.family_id) {
    let fam = null;
    try {
      const families = await window.api.families.getAll();
      if (Array.isArray(families)) fam = families.find(f => f.id === user.family_id);
    } catch (e) {
      console.error('Error fetching family name at startup:', e);
    }
    if (fam) {
      State.familyName = fam.name;
      localStorage.setItem('financeiro_family_id', user.family_id);
      localStorage.setItem('financeiro_family_name', fam.name);
    } else if (!State.familyName) {
      State.familyName = localStorage.getItem('financeiro_family_name') || null;
    }
  }

  document.body.classList.toggle('cacula-layout', user.profile_type === 5);

  // O menu "Famílias" só existe para o ADM Geral
  let familiesBtn = document.getElementById('nav-families');
  if (user.profile_type === 1 && !familiesBtn) {
    familiesBtn = document.createElement('button');
    familiesBtn.className = 'nav-item';
    familiesBtn.id = 'nav-families';
    familiesBtn.dataset.page = 'families';
    familiesBtn.innerHTML = `
      <span class="nav-icon">👑</span>
      <span class="nav-label">Famílias</span>
    `;
    document.querySelector('.sidebar-nav').prepend(familiesBtn);
  }
  if (familiesBtn) familiesBtn.style.display = user.profile_type === 1 ? 'flex' : 'none';

  applyNavigationPermissions();

  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  renderSidebarUser();

  const connectBtn = document.getElementById('sidebar-connect');
  connectBtn.style.display = window.api.isElectron ? 'flex' : 'none';
  connectBtn.onclick = openLanConnectModal;

  const syncBtn = document.getElementById('sidebar-sync-btn');
  syncBtn.style.display = 'flex';
  syncBtn.onclick = () => openDeduplicationModal();

  document.getElementById('sidebar-logout').onclick = logout;
  document.getElementById('btn-minimize').onclick = () => window.api.window.minimize();
  document.getElementById('btn-maximize').onclick = () => window.api.window.maximize();
  document.getElementById('btn-close').onclick    = () => window.api.window.close();

  document.querySelectorAll('.nav-item[data-page]').forEach(btn => {
    btn.onclick = () => navigate(btn.dataset.page);
  });

  checkImpersonation();
  navigate('dashboard');
}

/** Sai do app em qualquer perfil. Encerra a sessão também no servidor: sem isso o acesso continuaria valendo neste aparelho. */
async function logout() {
  try { await window.api.auth.logout(); } catch (e) { console.error('Erro ao encerrar a sessão:', e); }
  sessionStorage.removeItem('impersonator_adm');
  // Recarregar apaga da memória contas e saldos: a próxima pessoa a entrar pode não ter permissão de vê-los
  window.location.reload();
}

/** Avatar e nome de State.user no rodapé do menu lateral. */
function renderSidebarUser() {
  const avatarEl = document.getElementById('sidebar-avatar');
  avatarEl.innerHTML = renderAvatarHtml(State.user, 36);
  avatarEl.style.background = 'transparent';
  avatarEl.style.boxShadow = 'none';
  document.getElementById('sidebar-user-name').textContent = State.user.name;
  document.getElementById('sidebar-user-role').textContent = PROFILE_LABELS[State.user.profile_type] || 'Membro';
}

function endImpersonation() {
  sessionStorage.removeItem('impersonator_adm');
  document.body.classList.remove('impersonation-active');
  document.getElementById('impersonation-banner')?.remove();
}

/** Mostra a faixa de manutenção quando o ADM Geral entrou no ambiente de outra família. */
function checkImpersonation() {
  if (!sessionStorage.getItem('impersonator_adm')) {
    endImpersonation();
    return;
  }

  document.body.classList.add('impersonation-active');
  let banner = document.getElementById('impersonation-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'impersonation-banner';
    document.getElementById('app').appendChild(banner);
  }

  banner.innerHTML = `
    <span>🛠️ <strong>Modo Manutenção Geral:</strong> Administrando o ambiente da <strong>${H(State.familyName || 'Família')}</strong> como <strong>${H(State.user?.name || '')}</strong>.</span>
    <button class="btn btn-secondary btn-sm" id="btn-stop-impersonate" style="background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.5); color: white; padding: 4px 14px; font-size: 12px; border-radius: 4px; cursor: pointer; transition: all 0.2s; font-weight: 700; white-space: nowrap;">Voltar ao ADM Dono do APP</button>
  `;

  document.getElementById('btn-stop-impersonate').onclick = async () => {
    const admUser = JSON.parse(sessionStorage.getItem('impersonator_adm'));
    endImpersonation();
    document.body.classList.remove('cacula-layout');
    await startApp(admUser);
    navigate('families');
  };
}

document.getElementById('login-form').onsubmit = async (e) => {
  e.preventDefault();
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  const btn = document.getElementById('login-btn');
  errEl.textContent = '';
  if (!username || !password) { errEl.textContent = 'Digite seu usuário e sua senha'; return; }
  btn.disabled = true; btn.textContent = 'Entrando...';
  const r = await window.api.auth.login({ username, password });
  btn.disabled = false; btn.textContent = 'Entrar';
  if (!r.success) { errEl.textContent = r.error; return; }
  document.getElementById('login-password').value = '';
  if (r.user.terms_pending && !await askToAcceptTerms(r.user)) return;
  startApp(r.user);
};

/** Primeiro acesso ou termos novos: só entra depois de aceitar. Recusar encerra a sessão. */
function askToAcceptTerms(user) {
  return new Promise((resolve) => {
    const isChild = user.profile_type >= 3;
    const overlay = document.createElement('div');
    overlay.className = 'terms-gate';
    overlay.innerHTML = `
      <div class="terms-gate-box" role="dialog" aria-modal="true" aria-labelledby="terms-gate-title">
        <h2 id="terms-gate-title">Antes de entrar</h2>
        <p>Olá, ${H(user.first_name || user.name)}! Leia como o app funciona e como cuida dos seus dados.</p>
        ${isChild ? '<p><strong>Tem menos de 18 anos?</strong> Leia junto com seu pai, sua mãe ou quem cuida de você.</p>' : ''}
        <div class="terms-gate-links">
          <button type="button" class="btn btn-secondary btn-sm" id="terms-gate-terms">📄 Termos de Uso</button>
          <button type="button" class="btn btn-secondary btn-sm" id="terms-gate-privacy">🔒 Política de Privacidade</button>
        </div>
        <label class="terms-gate-check">
          <input type="checkbox" id="terms-gate-accept">
          <span>${isChild ? 'Li (ou leram comigo) e aceito' : 'Li e aceito'} os Termos de Uso e a Política de Privacidade.</span>
        </label>
        <p class="auth-error" id="terms-gate-error"></p>
        <div class="terms-gate-actions">
          <button type="button" class="btn btn-secondary" id="terms-gate-leave">Sair</button>
          <button type="button" class="btn btn-primary" id="terms-gate-enter">Entrar</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const byId = id => document.getElementById(id);
    const finish = (accepted) => { overlay.remove(); resolve(accepted); };

    byId('terms-gate-terms').onclick = () => showLegalText('Termos de Uso', TERMS_OF_USE_TEXT);
    byId('terms-gate-privacy').onclick = () => showLegalText('Política de Privacidade (LGPD)', PRIVACY_POLICY_TEXT);
    byId('terms-gate-leave').onclick = async () => {
      try { await window.api.auth.logout(); } catch (e) { console.error('Erro ao encerrar a sessão:', e); }
      finish(false);
    };
    byId('terms-gate-enter').onclick = async () => {
      if (!byId('terms-gate-accept').checked) { byId('terms-gate-error').textContent = 'Marque a caixinha para continuar.'; return; }
      const r = await window.api.auth.acceptTerms();
      if (!r || !r.success) { byId('terms-gate-error').textContent = (r && r.error) || 'Não deu para salvar. Tente de novo.'; return; }
      Object.assign(user, { accepted_terms_timestamp: r.accepted_terms_timestamp, accepted_terms_version: r.accepted_terms_version, terms_pending: false });
      finish(true);
    };
  });
}

async function openLanConnectModal() {
  try {
    const info = await window.api.server.getInfo();
    if (!info) {
      toast('Não deu para abrir. Tente de novo.', 'error');
      return;
    }

    const ipsHtml = info.ips.map(ip => `
      <div class="lan-url-item">
        <span class="lan-url-text">http://${ip}:${info.port}/app.html</span>
        <button class="lan-copy-btn" data-action="copy-text" data-copy="http://${H(ip)}:${H(info.port)}/app.html">Copiar 📋</button>
      </div>
    `).join('');

    Modal.open('Usar no celular', `
      <div class="lan-modal-container">
        <div class="lan-status-badge">
          <span style="font-size: 12px;">🟢</span> Pronto para usar no celular
        </div>
        <p class="lan-instructions">
          Com o celular no mesmo Wi-Fi, aponte a câmera para o quadradinho (QR Code) ou digite o endereço abaixo.
        </p>
        ${info.qrCode ? `
        <div class="lan-qr-wrapper">
          <img src="${info.qrCode}" class="lan-qr-image" alt="QR Code de Conexão">
        </div>
        ` : ''}
        <div class="lan-urls-list">
          ${ipsHtml || '<div style="color:var(--text-muted)">Este computador não está em uma rede Wi-Fi.</div>'}
        </div>
      </div>
    `);
  } catch (err) {
    console.error('Error opening LAN modal:', err);
    toast('O celular não achou este computador. Confira o Wi-Fi.', 'error');
  }
}

initLoginScreen();

// Service worker só em HTTPS público; em rede local remove registros antigos que serviriam cache velho
if ('serviceWorker' in navigator && !window.api.isElectron) {
  if (window.location.protocol === 'https:' && !window.location.hostname.includes('192.168.') && !window.location.hostname.includes('127.0.0.1') && window.location.hostname !== 'localhost') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('Service Worker registrado:', reg.scope))
        .catch(err => console.error('Falha ao registrar Service Worker:', err));
    });
  } else {
    navigator.serviceWorker.getRegistrations().then(regs => {
      for (const reg of regs) reg.unregister();
    }).catch(() => {});
  }
}
