/**
 * src/renderer/features/scanner/nfce-scanner-ui.js
 * Janela do leitor: câmera, foto/PDF ou código colado. O resultado vai para quem abriu
 * (customCallback) ou para a conferência em nfce-confirmation-modal.js.
 */
function openNFCeScannerModal(customCallback = null) {
  document.getElementById('nfce-scanner-modal-wrap')?.remove();

  const modalWrap = document.createElement('div');
  modalWrap.id = 'nfce-scanner-modal-wrap';
  modalWrap.className = 'scanner-modal-backdrop';
  modalWrap.innerHTML = `
    <div class="scanner-modal-card">
      <div class="scanner-modal-header"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:20px">📷</span><span style="font-weight:700;font-size:15px;color:var(--text-primary)">Leitor de Nota Fiscal (QR Code & PDF)</span></div><button class="scanner-close-btn" id="scanner-btn-close" title="Fechar">✕</button></div>
      <div class="scanner-viewport-container">
        <video id="nfce-scanner-video" class="scanner-video-feed" playsinline muted autoplay></video>
        <div class="scanner-hud-overlay"><div class="scanner-viewfinder"><div class="viewfinder-corner tl"></div><div class="viewfinder-corner tr"></div><div class="viewfinder-corner bl"></div><div class="viewfinder-corner br"></div><div class="scanner-laser-line"></div></div></div>
        <div class="scanner-live-badge"><span class="scanner-pulse-dot"></span> Câmera Ao Vivo</div>
        <div id="scanner-error-fallback" class="scanner-error-overlay" style="display:none">
          <div style="font-size:36px;margin-bottom:8px">⚠️</div><div style="font-weight:600;font-size:14px;margin-bottom:6px" id="scanner-error-msg">Não foi possível acessar a câmera</div>
          <div style="font-size:12px;color:var(--text-muted);max-width:260px;margin-bottom:12px">Você pode carregar uma foto ou arquivo PDF da nota fiscal abaixo.</div>
          <label class="btn btn-primary btn-sm" style="cursor:pointer">📁 Carregar Foto / PDF<input type="file" id="scanner-file-fallback" accept="image/*,application/pdf" style="display:none"></label>
        </div>
      </div>
      <div class="scanner-controls-bar">
        <div style="font-size:12px;color:var(--text-muted);text-align:center;margin-bottom:10px">Aponte para o <strong>QR Code da NFC-e ou PIX</strong> ou importe a nota</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-secondary btn-sm" id="scanner-btn-switch-cam"><span>🔄</span> Trocar Câmera</button>
          <button class="btn btn-secondary btn-sm" id="scanner-btn-torch"><span>💡</span> Lanterna</button>
          <label class="btn btn-secondary btn-sm" style="cursor:pointer;margin:0"><span>📁</span> Foto / PDF da Nota<input type="file" id="scanner-file-input" accept="image/*,application/pdf" style="display:none"></label>
        </div>
        <div style="margin-top:14px;border-top:1px solid var(--border);padding-top:12px">
          <div style="display:flex;gap:6px">
            <input type="text" id="scanner-manual-input" placeholder="Cole o link da SEFAZ, chave de 44 dígitos ou código PIX..." style="font-size:11.5px;padding:6px 10px;flex:1;border-radius:6px;border:1px solid var(--border);background:var(--bg-surface)">
            <button class="btn btn-primary btn-sm" id="scanner-btn-apply-manual">Processar</button>
          </div>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modalWrap);

  const el = (id) => document.getElementById(id);
  const errorOverlay = el('scanner-error-fallback'), errorMsg = el('scanner-error-msg');

  const closeScannerModal = () => { NFCeCameraManager.stop(); modalWrap.remove(); };
  const handleSuccess = (parsedData) => { closeScannerModal(); handleNFCeScanResult(parsedData, customCallback); };
  const handleError = (err) => {
    errorOverlay.style.display = 'flex';
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') errorMsg.innerText = 'Permissão de câmera negada';
    else if (err.name === 'NotFoundError') errorMsg.innerText = 'Nenhuma câmera detectada';
  };

  el('scanner-btn-close').onclick = closeScannerModal;
  modalWrap.onclick = (e) => { if (e.target === modalWrap) closeScannerModal(); };
  el('scanner-btn-switch-cam').onclick = () => NFCeCameraManager.switchCamera(handleSuccess, handleError);
  const torchBtn = el('scanner-btn-torch');
  torchBtn.onclick = async () => {
    const isLit = await NFCeCameraManager.toggleTorch();
    torchBtn.style.borderColor = isLit ? 'var(--accent)' : 'var(--border)';
    torchBtn.style.color = isLit ? 'var(--accent-light)' : 'var(--text-primary)';
  };

  for (const id of ['scanner-file-input', 'scanner-file-fallback']) {
    el(id).onchange = (e) => { if (e.target.files[0]) NFCeCameraManager.scanFile(e.target.files[0], handleSuccess); };
  }

  const manualInput = el('scanner-manual-input');
  const applyManual = () => {
    const val = manualInput.value.trim();
    if (!val) { toast('Digite ou cole a chave ou código Pix da nota.', 'warning'); return; }
    handleSuccess(parseSingleCode(val));
  };
  el('scanner-btn-apply-manual').onclick = applyManual;
  manualInput.onkeydown = (e) => { if (e.key === 'Enter') applyManual(); };

  NFCeCameraManager.start(el('nfce-scanner-video'), handleSuccess, handleError);
}

async function handleNFCeScanResult(parsedData, customCallback) {
  if (!parsedData) { toast('Não foi possível extrair dados válidos da nota fiscal.', 'error'); return; }
  if (typeof customCallback === 'function') { customCallback(parsedData); return; }
  try {
    const [accounts, categories] = await Promise.all([window.api.accounts.getAll(State.user.id), window.api.categories.getAll(State.user.id)]);
    openNFCeConfirmationModal(parsedData, accounts, categories);
  } catch (err) { toast('Erro ao carregar dados para confirmação do lançamento.', 'error'); }
}
