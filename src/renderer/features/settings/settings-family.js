/**
 * src/renderer/features/settings/settings-family.js
 * Aba "Família e celular": nome da família, cotas e acesso pelo Wi-Fi de casa.
 */
function renderSettingsFamilyTab(bodyEl, { currentFamily, users }) {
  bodyEl.innerHTML = `
    <div class="settings-tab-header">
      <div>
        <h3>Família e celular</h3>
        <p>O nome da família e como abrir o app no celular de casa.</p>
      </div>
    </div>

    ${currentFamily ? `
    <div class="settings-section-card">
      <div class="settings-card-eyebrow" style="color:var(--accent-light);">🏠 Nome da família</div>
      <div class="form-group" style="margin-bottom:0">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <input type="text" id="family-name-input" aria-label="Nome da família" value="${H(currentFamily.name)}" placeholder="Ex: Família Silva" style="flex:1;min-width:200px;">
          <button class="btn btn-primary btn-sm" id="save-family-name" style="padding:10px 18px;">Salvar</button>
        </div>
        <p style="font-size:12px;color:var(--text-muted);margin-top:8px">Aparece no topo do app para todos da família.</p>
      </div>
    </div>

    <div class="settings-stats-2col">
      <div class="settings-stat-tile">
        <span class="sst-lbl">Pessoas no app</span>
        <strong class="sst-val">${users.length} <small>de até ${H(currentFamily.quota_users || 6)}</small></strong>
      </div>
      <div class="settings-stat-tile">
        <span class="sst-lbl">Bancos e cartões</span>
        <strong class="sst-val">até ${H(currentFamily.quota_accounts || 10)}</strong>
      </div>
    </div>

    ${State.permissions.can_edit_all === 1 ? '<button type="button" class="btn btn-secondary" id="btn-family-add-user" style="align-self:flex-start;margin-bottom:14px">+ Adicionar pessoa da família</button>' : ''}

    <div class="settings-section-card" style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
        <div style="flex:1 1 260px;">
          <div style="font-size:14px;font-weight:800;color:var(--text-primary);margin-bottom:3px;">📱 Usar no celular pelo Wi-Fi de casa</div>
          <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;">Ligado: os celulares conectados no mesmo Wi-Fi conseguem abrir o app. Desligado: só este computador abre (mais seguro).</div>
        </div>
        <label class="switch-toggle" title="Ligar ou desligar o acesso pelo Wi-Fi">
          <input type="checkbox" id="settings-lan-enabled-toggle" aria-label="Usar no celular pelo Wi-Fi de casa">
          <span class="switch-slider"></span>
        </label>
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <button type="button" class="btn btn-secondary btn-sm" id="btn-settings-open-lan" style="padding:9px 16px;">📷 Mostrar QR Code para o celular</button>
      </div>
    </div>
    ` : `<div style="color:var(--text-muted); font-size:13px;">Você ainda não faz parte de uma família no app.</div>`}
  `;
  if (!currentFamily) return;

  const lanToggle = document.getElementById('settings-lan-enabled-toggle');
  window.api.server.getInfo().then((info) => {
    if (typeof info?.lanEnabled === 'boolean') lanToggle.checked = info.lanEnabled;
  }).catch(() => {});
  lanToggle.onchange = async () => {
    const res = await window.api.server.setLanEnabled({ enabled: lanToggle.checked });
    if (res && res.success) {
      toast(res.lanEnabled ? 'Pronto! Os celulares no Wi-Fi de casa já podem abrir o app.' : 'Agora só este computador abre o app.');
    } else {
      lanToggle.checked = !lanToggle.checked;
      toast(res?.error || 'Não deu para mudar o acesso pelo Wi-Fi.', 'error');
    }
  };

  const addUserBtn = document.getElementById('btn-family-add-user');
  if (addUserBtn) addUserBtn.onclick = () => openRegisterModal();

  document.getElementById('btn-settings-open-lan').onclick = () => { Modal.close(); openLanConnectModal(); };

  document.getElementById('save-family-name').onclick = async () => {
    const name = document.getElementById('family-name-input').value.trim();
    if (!name) { toast('Informe o nome da família', 'error'); return; }
    const res = await window.api.families.update({ id: currentFamily.id, name });
    if (res && res.success) {
      State.familyName = name;
      toast('Nome da família salvo!');
      openSettingsModal('family');
    } else {
      toast(res?.error || 'Não deu para salvar o nome', 'error');
    }
  };
}
