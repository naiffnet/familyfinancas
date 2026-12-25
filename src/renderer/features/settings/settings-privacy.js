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

  // Mesmo overlay usado na tela de login (app.html)
  const showLegalText = (title, text) => {
    document.getElementById('lgpd-modal-title').textContent = title;
    document.getElementById('lgpd-modal-content').textContent = text;
    document.getElementById('lgpd-modal-overlay').style.display = 'flex';
  };
  document.getElementById('btn-show-terms-settings').onclick = () => showLegalText('Termos de Uso', TERMS_OF_USE_TEXT);
  document.getElementById('btn-show-privacy-settings').onclick = () => showLegalText('Política de Privacidade (LGPD)', PRIVACY_POLICY_TEXT);

  document.getElementById('btn-export-my-data').onclick = async () => {
    try {
      const data = await window.api.auth.exportMyData(State.user.id);
      if (!data) { toast('Erro ao exportar seus dados', 'error'); return; }
      downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `meus-dados-financeiro-${fmt.todayUtc()}.json`);
      toast('Seus dados foram exportados com sucesso!', 'success');
    } catch (err) {
      toast('Erro ao exportar dados: ' + err.message, 'error');
    }
  };

  document.getElementById('btn-delete-my-account').onclick = openDeleteMyAccountModal;
}

function openDeleteMyAccountModal() {
  if (State.user.username === 'adm') {
    toast('O administrador do sistema (adm) não pode ser excluído!', 'error');
    return;
  }
  Modal.open('⚠️ Confirmar Exclusão de Conta', `
    <div style="font-size: 13px; color: var(--text-muted); line-height: 1.5; margin-bottom: 15px;">
      Esta ação é irreversível. Para confirmar a exclusão completa de todos os seus dados cadastrais e financeiros do sistema, digite a sua senha de acesso abaixo:
    </div>
    <div class="form-group">
      <label for="delete-account-password">Sua Senha de Acesso</label>
      <input type="password" id="delete-account-password" placeholder="Digite sua senha atual" style="width:100%;">
    </div>
    <p class="auth-error" id="delete-account-error" style="margin: 0; font-size: 12px;"></p>
    <div class="modal-footer" style="padding:0;border:none;margin-top:16px">
      <button class="btn btn-secondary" id="btn-cancel-delete">Cancelar</button>
      <button class="btn btn-danger" id="btn-confirm-delete" style="background-color: #ef4444; border-color: #ef4444; color: #ffffff;">Excluir Conta Permanentemente</button>
    </div>
  `);

  const errEl = document.getElementById('delete-account-error');
  const confirmBtn = document.getElementById('btn-confirm-delete');
  const fail = (message) => {
    errEl.textContent = message;
    confirmBtn.disabled = false;
    confirmBtn.textContent = 'Excluir Conta Permanentemente';
  };

  document.getElementById('btn-cancel-delete').onclick = Modal.close;
  confirmBtn.onclick = async () => {
    const password = document.getElementById('delete-account-password').value;
    errEl.textContent = '';
    if (!password) { errEl.textContent = 'Por favor, insira sua senha.'; return; }
    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Processando...';

    const authCheck = await window.api.auth.login({ username: State.user.username, password });
    if (!authCheck.success) return fail('Senha incorreta. Acesso negado.');

    const delRes = await window.api.auth.deleteSelf(State.user.id);
    if (!delRes.success) return fail(delRes.error || 'Erro ao processar exclusão de dados.');

    Modal.close();
    toast('Sua conta e todos os seus dados foram purgados do sistema.', 'success');
    localStorage.removeItem('sessionToken');
    sessionStorage.removeItem('sessionToken');
    State.user = null;
    State.token = null;
    setTimeout(() => { window.location.reload(); }, 1500);
  };
}
