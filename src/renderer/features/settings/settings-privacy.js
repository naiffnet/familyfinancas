/**
 * src/renderer/features/settings/settings-privacy.js
 * Aba "Seus dados e privacidade" (LGPD): termos, exportação dos próprios dados e exclusão da conta.
 */
function renderSettingsLgpdTab(bodyEl) {
  const { accepted_terms_timestamp: acceptedAt, accepted_terms_version: termsVersion } = State.user;
  bodyEl.innerHTML = `
    <div class="settings-tab-header">
      <div>
        <h3>Seus dados e privacidade</h3>
        <p>Os dados são seus. Pela lei (LGPD), você pode ver, levar e apagar tudo quando quiser.</p>
      </div>
    </div>
    <div style="font-size: 13px; color: var(--text-muted); line-height: 1.6; margin-bottom: 16px;">
      Você aceitou os termos em <strong>${acceptedAt ? new Date(acceptedAt).toLocaleString('pt-BR') : 'data não registrada'}</strong>${termsVersion ? ` (versão ${H(termsVersion)})` : ''}.
    </div>
    <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px;">
      <button class="btn btn-secondary btn-sm" id="btn-show-terms-settings" style="padding: 8px 16px;">📄 Ler os termos de uso</button>
      <button class="btn btn-secondary btn-sm" id="btn-show-privacy-settings" style="padding: 8px 16px;">🔒 Ler a política de privacidade</button>
      <button class="btn btn-secondary btn-sm" id="btn-export-my-data" style="padding: 8px 16px;">📦 Baixar meus dados</button>
      <button class="btn btn-secondary btn-sm" id="btn-revoke-other-sessions" style="padding: 8px 16px;">🚪 Sair de outros aparelhos</button>
    </div>
    <div style="border-top: 1px dashed var(--border); margin: 16px 0;"></div>
    <div>
      <div style="font-size: 14px; font-weight: 700; color: var(--danger); margin-bottom: 8px;">⚠️ Apagar minha conta</div>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px; line-height: 1.5;">
        Apaga <strong>para sempre</strong> seus dados pessoais (nome, CPF, e-mail, telefone), contas, lançamentos, limites e cofrinhos. Não dá para desfazer. Se quiser guardar algo, baixe seus dados antes.
      </p>
      <button class="btn btn-danger btn-sm" id="btn-delete-my-account" style="padding: 8px 16px;">
        Apagar minha conta para sempre
      </button>
    </div>
  `;

  document.getElementById('btn-show-terms-settings').onclick = () => showLegalText('Termos de Uso', TERMS_OF_USE_TEXT);
  document.getElementById('btn-show-privacy-settings').onclick = () => showLegalText('Política de Privacidade (LGPD)', PRIVACY_POLICY_TEXT);

  document.getElementById('btn-export-my-data').onclick = async () => {
    try {
      const data = await window.api.auth.exportMyData(State.user.id);
      if (!data) { toast('Não deu para baixar seus dados', 'error'); return; }
      downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `meus-dados-financeiro-${fmt.todayUtc()}.json`);
      toast('Pronto! A cópia dos seus dados foi baixada.', 'success');
    } catch (err) {
      toast('Não deu para baixar: ' + err.message, 'error');
    }
  };

  document.getElementById('btn-revoke-other-sessions').onclick = async () => {
    try {
      const res = await window.api.auth.revokeOtherSessions();
      if (res && res.success) {
        const n = Number(res.revoked) || 0;
        toast(n > 0 ? `Pronto! ${n} sessão(ões) em outros aparelhos encerrada(s).` : 'Nenhuma outra sessão ativa encontrada.', 'success');
      } else {
        toast('Não foi possível encerrar as outras sessões.', 'error');
      }
    } catch (err) {
      toast('Erro ao encerrar sessões: ' + err.message, 'error');
    }
  };

  document.getElementById('btn-delete-my-account').onclick = openDeleteMyAccountModal;
}

function openDeleteMyAccountModal() {
  if (State.user.username === 'adm') {
    toast('A conta do administrador do app não pode ser apagada.', 'error');
    return;
  }
  Modal.open('Apagar minha conta', `
    <div style="font-size: 13px; color: var(--text-muted); line-height: 1.5; margin-bottom: 15px;">
      Não dá para desfazer. Sua conta e todos os seus dados serão apagados para sempre. Para confirmar, digite sua senha.
    </div>
    <div class="form-group">
      <label for="delete-account-password">Sua senha</label>
      <input type="password" id="delete-account-password" placeholder="A senha que você usa para entrar" style="width:100%;">
    </div>
    <p class="auth-error" id="delete-account-error" style="margin: 0; font-size: 12px;"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:16px">
      <button class="btn btn-secondary" id="btn-cancel-delete">Cancelar</button>
      <button class="btn btn-danger" id="btn-confirm-delete" style="background-color: #ef4444; border-color: #ef4444; color: #ffffff;">Apagar para sempre</button>
    </div>
  `);

  const errEl = document.getElementById('delete-account-error');
  const confirmBtn = document.getElementById('btn-confirm-delete');
  const fail = (message) => {
    errEl.textContent = message;
    confirmBtn.disabled = false;
    confirmBtn.textContent = 'Apagar para sempre';
  };

  document.getElementById('btn-cancel-delete').onclick = Modal.close;
  confirmBtn.onclick = async () => {
    const password = document.getElementById('delete-account-password').value;
    errEl.textContent = '';
    if (!password) { errEl.textContent = 'Digite sua senha.'; return; }
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Apagando...';

    let delRes;
    try {
      delRes = await window.api.auth.deleteSelf(State.user.id, password);
    } catch (e) {
      return fail(e.message);
    }
    if (!delRes.success) return fail(delRes.error || 'Não deu para apagar. Tente de novo.');

    Modal.close();
    toast('Sua conta e seus dados foram apagados.', 'success');
    localStorage.removeItem('sessionToken');
    sessionStorage.removeItem('sessionToken');
    State.user = null;
    State.token = null;
    setTimeout(() => { window.location.reload(); }, 1500);
  };
}
