/**
 * src/renderer/features/settings/settings-updater.js
 * Aba "Versão do app": verificar, baixar e instalar atualizações, histórico e rollback.
 */

/**
 * Converte as notas de versão (HTML do GitHub Releases, string ou array do electron-updater)
 * em texto puro. O resultado deve ser escapado com H() antes de ir para o innerHTML.
 */
function releaseNotesToText(notes) {
  if (!notes) return '';
  let raw = notes;
  if (Array.isArray(notes)) {
    raw = notes.map(n => (n && typeof n === 'object') ? `${n.version ? 'v' + n.version + ': ' : ''}${n.note || ''}` : String(n || '')).join('\n\n');
  }
  raw = String(raw).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|h[1-6]|div)>/gi, '\n');
  // DOMParser não executa scripts nem carrega recursos: usado apenas para extrair o texto
  raw = new DOMParser().parseFromString(raw, 'text/html').body.textContent;
  return raw.replace(/\n{3,}/g, '\n\n').trim().slice(0, 4000);
}

async function renderSettingsUpdaterTab(bodyEl) {
  let updaterInfo = {};
  try {
    updaterInfo = await window.api.updater.getInfo();
  } catch (e) {
    console.warn('[Updater] Erro ao obter dados de versão:', e);
  }

  bodyEl.innerHTML = `
    <div class="settings-tab-header">
      <div>
        <h3>Versão do app</h3>
        <p>Suas contas e seus dados não mudam quando o app é atualizado.</p>
      </div>
    </div>

    <div class="settings-section-card">
      <div class="st-row">
        <div class="st-row-text">
          <div class="st-title">Seu app está na versão ${H(updaterInfo.currentVersion || '1.0.0')}</div>
          <div class="st-desc">Procure de vez em quando para receber melhorias.</div>
        </div>
        <button class="btn btn-primary" id="btn-check-updates">Procurar versão nova</button>
      </div>
      <div id="updater-feedback-container" style="margin-top: 16px; display: none;"></div>
    </div>

    <details class="more-options">
      <summary>Voltar para a versão anterior</summary>
      <p class="more-options-hint">Se algo não ficou bom depois de atualizar, dá para voltar. Seus dados continuam os mesmos.</p>

      ${updaterInfo.isSecurityUpdate ? `
        <p class="more-options-hint">🔒 Esta versão corrige a segurança do app. Por isso, não dá para voltar para a anterior.</p>
      ` : `
        <button class="btn btn-secondary btn-sm" id="btn-rollback-version">Voltar para a versão anterior</button>
      `}

      ${updaterInfo.history && updaterInfo.history.length > 0 ? `
        <div style="margin-top: 18px; border-top: 1px solid var(--border); padding-top: 12px;">
          <div style="font-size: 12px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">
            Versões que você já usou
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${updaterInfo.history.map((h, i) => `
              <div style="display: flex; align-items: center; justify-content: space-between; font-size: 12px; padding: 6px 10px; background: rgba(255,255,255,0.02); border-radius: 4px; border: 1px solid rgba(255,255,255,0.05);">
                <span style="font-weight: 600; color: ${i === 0 ? '#34d399' : 'var(--text-secondary)'};">
                  ${i === 0 ? '● (Atual) ' : '○ '}${H(h.version)}
                </span>
                <span style="color: var(--text-muted); font-family: monospace;">
                  ${new Date(h.installedAt).toLocaleDateString('pt-BR')} ${new Date(h.installedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </details>
  `;

  bindUpdaterEvents(bodyEl);
}

function bindUpdaterEvents(bodyEl) {
  // Busca dentro da aba: o modal pode ter sido fechado enquanto getInfo() respondia
  const feedback = bodyEl.querySelector('#updater-feedback-container');
  const btnCheck = bodyEl.querySelector('#btn-check-updates');
  const btnRollback = bodyEl.querySelector('#btn-rollback-version');

  const notice = (rgb, borderAlpha, color, html) => {
    feedback.innerHTML = `
      <div style="padding: 12px 16px; border-radius: 8px; background: rgba(${rgb},0.08); border: 1px solid rgba(${rgb},${borderAlpha}); color: ${color}; font-size: 12px; display: flex; align-items: center; gap: 8px;">
        ${html}
      </div>
    `;
  };
  const errorNotice = html => notice('239,68,68', 0.25, '#fca5a5', html);

  btnCheck.onclick = async () => {
    btnCheck.disabled = true;
    btnCheck.innerHTML = 'Procurando...';
    feedback.style.display = 'block';
    notice('59,130,246', 0.2, '#93c5fd', '<span>🔍</span> Procurando versão nova...');

    try {
      const res = await window.api.updater.check();
      if (res && res.status === 'not-available') {
        notice('16,185,129', 0.25, '#6ee7b7', `<span>✅</span> ${H(res.message || 'Você já tem a versão mais nova.')}`);
      } else if (res && res.error) {
        errorNotice(`<span>⚠️</span> ${H(res.error)}`);
      }
    } catch (err) {
      errorNotice('Não deu para procurar agora. Confira a internet e tente de novo.');
    } finally {
      btnCheck.disabled = false;
      btnCheck.innerHTML = 'Procurar versão nova';
    }
  };

  // Status em tempo real enviado pelo processo principal
  window.api.updater.onStatus((data) => {
    feedback.style.display = 'block';
    if (data.status === 'available') showUpdateAvailable(feedback, data);
    else if (data.status === 'downloaded') showUpdateDownloaded(feedback, data);
  });
  window.api.updater.onProgress(({ percent }) => {
    const fill = feedback.querySelector('#updater-progress-fill');
    const label = feedback.querySelector('#updater-progress-label');
    if (fill) fill.style.width = `${percent}%`;
    if (label) label.textContent = `${percent}%`;
  });

  // Não existe quando o rollback está bloqueado por segurança
  if (btnRollback) {
    btnRollback.onclick = async () => {
      if (!confirm('Voltar para a versão anterior do app?\n\nSeus dados continuam os mesmos.')) return;
      const res = await window.api.updater.rollback({ restoreDatabase: false });
      if (res.success) {
        toast(res.message || 'Pronto! O app vai voltar para a versão anterior.');
      } else {
        toast(res.error || 'Não deu para voltar. Tente de novo.', 'error');
      }
    };
  }
}

function showUpdateAvailable(feedback, data) {
  feedback.innerHTML = `
    <div style="padding: 16px; border-radius: 8px; background: linear-gradient(135deg, rgba(16,185,129,0.12), rgba(59,130,246,0.12)); border: 1px solid rgba(16,185,129,0.3); margin-top: 10px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <div style="font-weight: 700; font-size: 14px; color: #34d399; display: flex; align-items: center; gap: 6px;">
          <span>Tem versão nova:</span> <strong>v${H(data.version)}</strong>
        </div>
        ${data.isSecurityUpdate ? '<span class="badge badge-danger" style="font-size: 12px; padding: 2px 8px; border-radius: 12px; background: rgba(239,68,68,0.2); color: #f87171; border: 1px solid rgba(239,68,68,0.4);">🔒 Melhora a segurança</span>' : ''}
      </div>
      <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 12px; max-height: 100px; overflow-y: auto; background: rgba(0,0,0,0.2); padding: 8px 12px; border-radius: 6px; white-space: pre-wrap;">
        ${H(releaseNotesToText(data.releaseNotes) || 'Melhorias no app.')}
      </div>
      <div id="updater-progress-area" style="display: none; margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">
          <span>Baixando...</span>
          <span id="updater-progress-label">0%</span>
        </div>
        <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden;">
          <div id="updater-progress-fill" style="height: 100%; width: 0%; background: linear-gradient(90deg, #10b981, #3b82f6); transition: width 0.2s;"></div>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-download-update" style="font-size: 12px; font-weight: 700; padding: 8px 16px;">
        Baixar versão nova
      </button>
    </div>
  `;

  const btnDownload = feedback.querySelector('#btn-download-update');
  btnDownload.onclick = async () => {
    btnDownload.style.display = 'none';
    feedback.querySelector('#updater-progress-area').style.display = 'block';
    await window.api.updater.download();
  };
}

function showUpdateDownloaded(feedback, data) {
  feedback.innerHTML = `
    <div style="padding: 16px; border-radius: 8px; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.4); margin-top: 10px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
      <div>
        <div style="font-weight: 700; font-size: 14px; color: #34d399;">
          Versão ${H(data.version)} pronta para instalar
        </div>
        <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">
          O app guarda uma cópia dos seus dados antes de instalar.
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-apply-update" style="font-size: 12px; font-weight: 700; padding: 8px 18px; background: linear-gradient(135deg, #10b981, #059669);">
        Instalar e abrir de novo
      </button>
    </div>
  `;
  feedback.querySelector('#btn-apply-update').onclick = () => window.api.updater.install();
}
