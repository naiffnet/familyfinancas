/**
 * src/renderer/features/auth/app-session.js
 * Início e fim da sessão, modo manutenção do ADM (impersonation), QR da rede local,
 * menu lateral e registro do service worker.
 */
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

  document.getElementById('sidebar-logout').onclick = () => {
    endImpersonation();
    State.user = null;
    document.body.classList.remove('cacula-layout');
    document.getElementById('app').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    initLoginScreen();
  };
  document.getElementById('btn-minimize').onclick = () => window.api.window.minimize();
  document.getElementById('btn-maximize').onclick = () => window.api.window.maximize();
  document.getElementById('btn-close').onclick    = () => window.api.window.close();

  document.querySelectorAll('.nav-item[data-page]').forEach(btn => {
    btn.onclick = () => navigate(btn.dataset.page);
  });

  checkImpersonation();
  navigate('dashboard');
}

/** Avatar e nome de State.user no rodapé do menu lateral. */
function renderSidebarUser() {
  const avatarEl = document.getElementById('sidebar-avatar');
  avatarEl.innerHTML = renderAvatarHtml(State.user, 36);
  avatarEl.style.background = 'transparent';
  avatarEl.style.boxShadow = 'none';
  document.getElementById('sidebar-user-name').textContent = State.user.name;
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
    <button class="btn btn-secondary btn-sm" id="btn-stop-impersonate" style="background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.5); color: white; padding: 4px 14px; font-size: 11px; border-radius: 4px; cursor: pointer; transition: all 0.2s; font-weight: 700; white-space: nowrap;">Voltar ao ADM Dono do APP</button>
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
  if (!username || !password) { errEl.textContent = 'Preencha todos os campos'; return; }
  btn.disabled = true; btn.textContent = 'Entrando...';
  const r = await window.api.auth.login({ username, password });
  btn.disabled = false; btn.textContent = 'Entrar';
  if (!r.success) { errEl.textContent = r.error; return; }
  startApp(r.user);
};

async function openLanConnectModal() {
  try {
    const info = await window.api.server.getInfo();
    if (!info) {
      toast('Erro ao carregar informações do servidor', 'error');
      return;
    }

    const ipsHtml = info.ips.map(ip => `
      <div class="lan-url-item">
        <span class="lan-url-text">http://${ip}:${info.port}</span>
        <button class="lan-copy-btn" data-action="copy-text" data-copy="http://${H(ip)}:${H(info.port)}">Copiar 📋</button>
      </div>
    `).join('');

    Modal.open('📱 Conectar Outro Aparelho', `
      <div class="lan-modal-container">
        <div class="lan-status-badge">
          <span style="font-size: 8px;">🟢</span> Servidor LAN Ativo
        </div>
        <p class="lan-instructions">
          Conecte outros aparelhos (celulares, tablets ou computadores) na sua rede Wi-Fi e acesse o endereço abaixo ou escaneie o QR Code:
        </p>
        ${info.qrCode ? `
        <div class="lan-qr-wrapper">
          <img src="${info.qrCode}" class="lan-qr-image" alt="QR Code de Conexão">
        </div>
        ` : ''}
        <div class="lan-urls-list">
          ${ipsHtml || '<div style="color:var(--text-muted)">Nenhuma placa de rede local encontrada.</div>'}
        </div>
      </div>
    `);
  } catch (err) {
    console.error('Error opening LAN modal:', err);
    toast('Erro de rede local: ' + err.message, 'error');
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
