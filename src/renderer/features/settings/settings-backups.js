/**
 * src/renderer/features/settings/settings-backups.js
 * Aba "Cópias e planilhas": nuvem, Excel/CSV/JSON, cópia .db (só admin) e saúde do banco.
 */
function renderSettingsBackupsTab(bodyEl, { showTab }) {
  const isAdmin = isSystemAdmin();
  const lastSync = localStorage.getItem('ff_last_cloud_sync_timestamp');

  bodyEl.innerHTML = `
    <div class="settings-tab-header">
      <div>
        <h3>Cópias e planilhas</h3>
        <p>Guarde uma cópia dos dados para não perder nada e baixe planilhas para ver no Excel.</p>
      </div>
    </div>

    <!-- Nuvem -->
    <div class="settings-section-card st-cloud">
      <div class="st-row">
        <div class="st-row-text">
          <div class="st-title">☁️ Salvar na nuvem</div>
          <div class="st-desc">Uma cópia fica guardada na internet. Se o computador ou o celular quebrar, os dados continuam lá.</div>
        </div>
        <span id="cloud-sync-status-badge" class="badge badge-success st-badge">
          ${navigator.onLine ? '🟢 Com internet' : '🟡 Sem internet agora'}
        </span>
      </div>
      <div class="st-row st-row-foot">
        <div class="st-desc">Última vez salvo: <strong id="cloud-sync-last-time" style="color: var(--text-primary);">${lastSync ? new Date(lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Nunca'}</strong></div>
        <button class="btn btn-primary btn-sm" id="btn-cloud-sync-now">🔄 Salvar na nuvem agora</button>
      </div>
    </div>

    <div class="st-grid">
      <!-- Planilhas -->
      <div class="settings-section-card st-card">
        <div>
          <div class="st-title">📊 Planilha para o Excel</div>
          <div class="st-desc">Tudo o que entrou e saiu, organizado em abas. Abre no Excel, no Google Planilhas ou no celular.</div>
        </div>
        <div class="st-actions">
          <button class="btn btn-primary btn-sm" id="btn-export-month">📅 Só ${fmt.monthName(State.currentMonth)}</button>
          <button class="btn btn-secondary btn-sm" id="btn-export-year">📆 Ano de ${State.currentYear}</button>
        </div>
      </div>

      <!-- Cópia de segurança completa -->
      <div class="settings-section-card st-card">
        <div>
          <div class="st-title">💾 Cópia de segurança completa</div>
          ${isAdmin ? `
          <div class="st-desc">Um arquivo com todos os dados do app. Guarde num pendrive ou mande para o seu e-mail. Com ele dá para recuperar tudo.</div>
        </div>
        <div class="st-actions">
          <button class="btn btn-secondary btn-sm" id="btn-backup">💾 Baixar cópia</button>
          <button class="btn btn-secondary btn-sm" id="btn-restore-backup">📂 Recuperar de uma cópia</button>
          <input type="file" id="input-restore-backup" accept=".db" style="display:none">
        </div>` : `
          <div class="st-desc">A cópia do app inteiro é feita pelo administrador do app. Para guardar o que é seu, baixe a planilha ao lado ou use <strong>Baixar meus dados</strong>.</div>
        </div>
        <div class="st-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-go-my-data">📦 Ir para Baixar meus dados</button>
        </div>`}
      </div>
    </div>

    <!-- Formatos e detalhes técnicos -->
    <details class="st-more">
      <summary>Outros formatos e detalhes técnicos</summary>
      <div class="st-more-body">
        <div class="st-more-item">
          <div><strong>Lista simples (.csv)</strong><span>Texto separado por ponto e vírgula; abre em qualquer planilha.</span></div>
          <div class="st-actions">
            <button class="btn btn-secondary btn-sm" id="btn-export-csv-month">Mês</button>
            <button class="btn btn-secondary btn-sm" id="btn-export-csv-year">Ano</button>
          </div>
        </div>
        <div class="st-more-item">
          <div><strong>Arquivo de dados (.json)</strong><span>Para levar os dados para outro programa.</span></div>
          <div class="st-actions"><button class="btn btn-secondary btn-sm" id="btn-export-json">Baixar .json</button></div>
        </div>
        ${isAdmin ? `
        <div class="st-more-item">
          <div><strong>Conferir um arquivo de cópia (.db)</strong><span>Verifica se a cópia está inteira antes de recuperar.</span></div>
          <div class="st-actions">
            <button class="btn btn-secondary btn-sm" id="btn-test-backup">🔍 Conferir</button>
            <input type="file" id="input-test-backup" accept=".db" style="display:none">
          </div>
        </div>
        <div class="st-more-item st-metrics">
          <div class="st-more-head"><strong>Saúde do banco de dados</strong><button class="btn btn-secondary btn-sm" id="btn-refresh-metrics">🔄 Atualizar</button></div>
          <div id="sqlite-metrics-content" style="font-size: 12px; color: var(--text-muted);">Carregando…</div>
        </div>` : ''}
      </div>
    </details>
  `;

  document.getElementById('btn-cloud-sync-now').onclick = () => CloudSyncService.sync({ force: true });
  bindExportButtons();
  if (isAdmin) {
    bindDatabaseCopyButtons();
    document.getElementById('btn-refresh-metrics').onclick = loadSqliteMetrics;
    loadSqliteMetrics();
  } else {
    document.getElementById('btn-go-my-data').onclick = () => showTab('lgpd');
  }
}

/** Baixa um Blob como arquivo. */
function downloadBlob(blob, filename) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

function downloadBase64File(base64, filename, type) {
  // Laço em vez de Uint8Array.from: este cria uma lista intermediária e falha com um .db grande
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  downloadBlob(new Blob([bytes], { type }), filename);
}

/** Botões de exportação: no Electron o main grava o arquivo; na web o conteúdo volta em base64. */
function bindExportButtons() {
  const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const CSV = 'text/csv;charset=utf-8;';
  const JSON_FILE = 'application/json;charset=utf-8;';
  const month = () => ({ month: State.currentMonth, year: State.currentYear, type: 'monthly' });
  const year = () => ({ year: State.currentYear, type: 'annual' });

  const bindExport = (btnId, method, period, mimeType, doneMsg, failPrefix, crashPrefix = failPrefix) => {
    document.getElementById(btnId).onclick = async () => {
      try {
        const res = await window.api.backup[method]({ userId: State.user.id, ...period() });
        if (res.success) {
          if (res.isWebDownload && res.content) downloadBase64File(res.content, res.filename, mimeType);
          toast(doneMsg);
        } else if (res.message !== 'Cancelado') {
          toast(failPrefix + (res.error || 'Erro desconhecido'), 'error');
        }
      } catch (err) { toast(crashPrefix + err.message, 'error'); }
    };
  };

  bindExport('btn-export-month', 'exportExcel', month, XLSX, 'Planilha do mês baixada!', 'Erro ao exportar: ', 'Erro: ');
  bindExport('btn-export-year', 'exportExcel', year, XLSX, 'Planilha do ano baixada!', 'Erro ao exportar: ', 'Erro: ');
  bindExport('btn-export-csv-month', 'exportCsv', month, CSV, 'Lista do mês baixada!', 'Erro ao exportar CSV: ');
  bindExport('btn-export-csv-year', 'exportCsv', year, CSV, 'Lista do ano baixada!', 'Erro ao exportar CSV: ');
  bindExport('btn-export-json', 'exportJson', () => ({}), JSON_FILE, 'Arquivo de dados baixado!', 'Erro ao exportar JSON: ');
}

/** Baixar, conferir e recuperar o arquivo .db (os botões só existem para o admin do sistema). */
function bindDatabaseCopyButtons() {
  const readAsBase64 = file => new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.readAsDataURL(file);
  });

  document.getElementById('btn-backup').onclick = async () => {
    try {
      const r = await window.api.backup.export();
      if (r && r.fileData) {
        downloadBase64File(r.fileData, r.filename || 'financeiro.db', 'application/x-sqlite3');
        toast('Cópia baixada! Guarde o arquivo em lugar seguro.');
      } else if (r && r.success) {
        toast('Cópia baixada!');
      } else {
        toast('Não deu para baixar a cópia', 'error');
      }
    } catch (err) {
      toast('Erro na exportação: ' + err.message, 'error');
    }
  };

  const testInput = document.getElementById('input-test-backup');
  document.getElementById('btn-test-backup').onclick = () => testInput.click();
  testInput.onchange = async () => {
    const file = testInput.files[0];
    if (!file) return;

    toast('Conferindo o arquivo...');
    const fileData = await readAsBase64(file);
    try {
      const res = await window.api.backup.testIntegrity({ fileData, filename: file.name });
      if (res && res.success) {
        const summaryStr = Object.entries(res.tableCounts || {}).map(([k, v]) => `• ${k}: ${v} registros`).join('\n');
        alert(`🔍 DIAGNÓSTICO DE INTEGRIDADE SQLITE:\n\n` +
              `✅ Status: Arquivo 100% íntegro!\n` +
              `📦 Tamanho: ${res.sizeFormatted}\n` +
              `🛡️ PRAGMA integrity_check: ${res.integrityResult}\n\n` +
              `📊 Contagem de Registros:\n${summaryStr}\n\n` +
              `Este arquivo é seguro e válido para restauração.`);
      } else {
        alert('❌ Falha no teste de integridade: ' + (res?.error || 'Arquivo corrompido ou formato SQLite inválido.'));
      }
    } catch (err) {
      alert('Erro ao testar integridade: ' + err.message);
    }
    testInput.value = '';
  };

  const restoreInput = document.getElementById('input-restore-backup');
  document.getElementById('btn-restore-backup').onclick = () => restoreInput.click();
  restoreInput.onchange = async () => {
    const file = restoreInput.files[0];
    if (!file) return;

    const confirmed = await Modal.confirm('Recuperar desta cópia vai APAGAR tudo o que está no app agora e colocar os dados da cópia no lugar. Continuar?', { confirmLabel: 'Recuperar' });
    if (!confirmed) { restoreInput.value = ''; return; }

    const fileData = await readAsBase64(file);
    try {
      const res = await window.api.backup.restore({ fileData });
      if (res.success) {
        alert('Pronto! Os dados da cópia foram recuperados. O app vai recarregar.');
        window.location.reload();
      } else {
        alert('Erro ao restaurar: ' + (res.error || 'Erro desconhecido.'));
      }
    } catch (err) {
      alert('Erro ao restaurar: ' + err.message);
    }
  };
}

async function loadSqliteMetrics() {
  const container = document.getElementById('sqlite-metrics-content');
  const tile = (label, value, color, size = 14) => `
    <div style="padding: 10px; border-radius: var(--radius-sm); background: var(--bg-raised); border: 1px solid var(--border);">
      <div style="font-size: 11px; color: var(--text-muted);">${label}</div>
      <div style="font-size: ${size}px; font-weight: 700; color: ${color}; margin-top: 2px;">${value}</div>
    </div>`;
  try {
    const res = await window.api.server.getMetrics();
    if (!res || !res.success) {
      container.innerHTML = `<span style="color:#f87171">Não foi possível obter métricas: ${H(res?.error || 'Erro')}</span>`;
      return;
    }
    const { sqlite, tableCounts, process: proc } = res;
    const counts = [
      ['📊', 'Lançamentos', tableCounts.transactions],
      ['💳', 'Faturas', tableCounts.invoices],
      ['🏦', 'Contas', tableCounts.accounts],
      ['🔄', 'Recorrências', tableCounts.recurring_items],
      ['🛡️', 'Logs Auditoria', tableCounts.audit_logs],
      ['👥', 'Usuários', tableCounts.users],
    ];
    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 12px;">
        ${tile('Tamanho Total (.db + WAL)', H(sqlite.totalFormatted), '#34d399', 16)}
        ${tile('Modo de Journal & FK', `${H(String(sqlite.journalMode || 'wal').toUpperCase())} • FKs ${sqlite.foreignKeys ? 'Ativas' : 'Desat.'}`, '#60a5fa')}
        ${tile('Memória do Processo', `${H(proc.memoryRssMb)} (Heap: ${H(proc.memoryHeapUsedMb)})`, '#c084fc')}
        ${tile('Uptime do Sistema', `${Math.floor(proc.uptimeSeconds / 60)} min (${H(proc.uptimeSeconds)}s)`, 'var(--text-primary)')}
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; font-size: 11px; color: var(--text-muted); background: var(--bg-base); padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border);">
        ${counts.map(([icon, label, total]) => `<span>${icon} <strong>${label}:</strong> ${Number(total) || 0}</span>`).join('<span>•</span>')}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<span style="color:#f87171">Erro ao carregar métricas: ${H(err.message)}</span>`;
  }
}
