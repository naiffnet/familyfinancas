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
    <h3 style="margin: 0 0 16px 0; font-size: 16px; font-weight: 700; color: var(--text-primary); border-bottom: 1px solid var(--border); padding-bottom: 10px; display: flex; align-items: center; justify-content: space-between;">
      <span>🔄 Versão & Atualizações do Sistema</span>
      <span class="badge badge-emerald" style="font-size: 12px; padding: 4px 12px; border-radius: 20px; font-weight: 700; background: rgba(16,185,129,0.15); color: #34d399; border: 1px solid rgba(16,185,129,0.3);">
        Versão Atual: v${H(updaterInfo.currentVersion || '1.0.0')}
      </span>
    </h3>

    <!-- 1. Status e verificação -->
    <div style="padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border); background: var(--bg-surface); margin-bottom: 20px;">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="width: 44px; height: 44px; border-radius: 12px; background: rgba(59,130,246,0.15); border: 1px solid rgba(59,130,246,0.3); display: flex; align-items: center; justify-content: center; font-size: 22px;">
            🚀
          </div>
          <div>
            <div style="font-weight: 700; font-size: 15px; color: var(--text-primary);">
              FinançasFamília Desktop
            </div>
            <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
              Canal Oficial de Distribuição: <strong>GitHub Releases</strong> (Produção)
            </div>
          </div>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-check-updates" style="font-size: 12px; font-weight: 600; padding: 8px 18px; display: flex; align-items: center; gap: 6px;">
          <span>🔍</span> Verificar Atualizações
        </button>
      </div>
      <div id="updater-feedback-container" style="margin-top: 16px; display: none;"></div>
    </div>

    <!-- 2. Proteção do banco de dados -->
    <div style="padding: 16px 20px; border-radius: var(--radius-md); border: 1px solid rgba(16,185,129,0.25); background: rgba(16,185,129,0.05); margin-bottom: 20px; display: flex; align-items: flex-start; gap: 14px;">
      <div style="font-size: 24px; line-height: 1;">🛡️</div>
      <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.5;">
        <strong style="color: #34d399; font-size: 13px; display: block; margin-bottom: 2px;">Preservação Total dos Seus Dados:</strong>
        Todas as atualizações do aplicativo substituem estritamente o código do programa. O seu banco de dados SQLite local (<code>financeiro.db</code>), suas contas e transações residem em diretório persistente isolado e <strong>nunca são alterados nem apagados</strong> durante updates.
      </div>
    </div>

    <!-- 3. Rollback e histórico -->
    <div style="padding: 20px; border-radius: var(--radius-md); border: 1px solid var(--border); background: var(--bg-surface);">
      <div style="font-weight: 700; font-size: 14px; color: var(--text-primary); margin-bottom: 12px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid var(--border); padding-bottom: 8px;">
        <span>⏪ Reversão de Versão (Rollback Seguro)</span>
      </div>

      <div style="font-size: 12px; color: var(--text-muted); line-height: 1.5; margin-bottom: 16px;">
        Caso você prefira o comportamento de uma versão anterior após uma atualização de layout ou recursos, você pode reverter o aplicativo para a versão anterior a qualquer momento.
      </div>

      ${updaterInfo.isSecurityUpdate ? `
        <div style="padding: 14px 16px; border-radius: 8px; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); color: #fca5a5; font-size: 12px; display: flex; align-items: center; gap: 10px; margin-bottom: 14px;">
          <span style="font-size: 18px;">🔒</span>
          <div>
            <strong>Atualização Crítica de Segurança Ativa:</strong>
            Esta versão inclui correções mandatórias de segurança ou conformidade com a LGPD. A reversão para versões vulneráveis foi desativada para proteger a integridade dos seus dados.
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" disabled style="opacity: 0.5; cursor: not-allowed; font-size: 12px;">
          ⏪ Voltar para Versão Anterior (Bloqueado por Segurança)
        </button>
      ` : `
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
          <div style="font-size: 12px; color: var(--text-secondary);">
            Ponto de Restauração: <strong>Snapshot Automático do SQLite criado antes de cada instalação.</strong>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-rollback-version" style="font-size: 12px; font-weight: 600; padding: 6px 16px; border-color: rgba(255,255,255,0.2);">
            ⏪ Voltar para a Versão Anterior
          </button>
        </div>
      `}

      ${updaterInfo.history && updaterInfo.history.length > 0 ? `
        <div style="margin-top: 18px; border-top: 1px solid var(--border); padding-top: 12px;">
          <div style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">
            Histórico Local de Instalações:
          </div>
          <div style="display: flex; flex-direction: column; gap: 6px;">
            ${updaterInfo.history.map((h, i) => `
              <div style="display: flex; align-items: center; justify-content: space-between; font-size: 11px; padding: 6px 10px; background: rgba(255,255,255,0.02); border-radius: 4px; border: 1px solid rgba(255,255,255,0.05);">
                <span style="font-weight: 600; color: ${i === 0 ? '#34d399' : 'var(--text-secondary)'};">
                  ${i === 0 ? '● (Atual) ' : '○ '}v${H(h.version)}
                </span>
                <span style="color: var(--text-muted); font-family: monospace;">
                  ${new Date(h.installedAt).toLocaleDateString('pt-BR')} ${new Date(h.installedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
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
    btnCheck.innerHTML = '<span>⏳</span> Verificando...';
    feedback.style.display = 'block';
    notice('59,130,246', 0.2, '#93c5fd', '<span>🔍</span> Consultando os servidores do GitHub Releases...');

    try {
      const res = await window.api.updater.check();
      if (res && res.status === 'not-available') {
        notice('16,185,129', 0.25, '#6ee7b7', `<span>✅</span> ${H(res.message || 'Você já está utilizando a versão mais recente!')}`);
      } else if (res && res.error) {
        errorNotice(`<span>⚠️</span> ${H(res.error)}`);
      }
    } catch (err) {
      errorNotice(`Erro: ${H(err.message)}`);
    } finally {
      btnCheck.disabled = false;
      btnCheck.innerHTML = '<span>🔍</span> Verificar Atualizações';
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
      if (!confirm('Deseja realmente reverter para a versão anterior do FinançasFamília?\n\nSeus dados e lançamentos continuarão preservados.')) return;
      const res = await window.api.updater.rollback({ restoreDatabase: false });
      if (res.success) {
        toast(res.message || 'Instrução de reversão enviada com sucesso.');
      } else {
        toast(res.error || 'Não foi possível reverter a versão.', 'error');
      }
    };
  }
}

function showUpdateAvailable(feedback, data) {
  feedback.innerHTML = `
    <div style="padding: 16px; border-radius: 8px; background: linear-gradient(135deg, rgba(16,185,129,0.12), rgba(59,130,246,0.12)); border: 1px solid rgba(16,185,129,0.3); margin-top: 10px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <div style="font-weight: 700; font-size: 14px; color: #34d399; display: flex; align-items: center; gap: 6px;">
          <span>✨ Nova Versão Disponível:</span> <strong>v${H(data.version)}</strong>
        </div>
        ${data.isSecurityUpdate ? '<span class="badge badge-danger" style="font-size: 10px; padding: 2px 8px; border-radius: 12px; background: rgba(239,68,68,0.2); color: #f87171; border: 1px solid rgba(239,68,68,0.4);">🔒 Segurança Obrigatória</span>' : ''}
      </div>
      <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 12px; max-height: 100px; overflow-y: auto; background: rgba(0,0,0,0.2); padding: 8px 12px; border-radius: 6px; white-space: pre-wrap;">
        ${H(releaseNotesToText(data.releaseNotes) || 'Melhorias gerais de estabilidade e novas funcionalidades.')}
      </div>
      <div id="updater-progress-area" style="display: none; margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--text-muted); margin-bottom: 4px;">
          <span>Baixando atualização...</span>
          <span id="updater-progress-label">0%</span>
        </div>
        <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden;">
          <div id="updater-progress-fill" style="height: 100%; width: 0%; background: linear-gradient(90deg, #10b981, #3b82f6); transition: width 0.2s;"></div>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-download-update" style="font-size: 12px; font-weight: 700; padding: 8px 16px;">
        ⬇️ Baixar e Preparar Instalação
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
          🎉 Atualização v${H(data.version)} Baixada com Sucesso!
        </div>
        <div style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">
          Um snapshot seguro do seu banco de dados SQLite será criado antes de reiniciar.
        </div>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-apply-update" style="font-size: 12px; font-weight: 700; padding: 8px 18px; background: linear-gradient(135deg, #10b981, #059669);">
        🚀 Instalar e Reiniciar Agora
      </button>
    </div>
  `;
  feedback.querySelector('#btn-apply-update').onclick = () => window.api.updater.install();
}
