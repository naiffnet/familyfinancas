/**
 * src/renderer/features/auth/cloud-sync-service.js
 * Sincronização por delta com o servidor na versão web/PWA. Cada gravação já vai direto ao
 * servidor por RPC, então aqui só se buscam novidades de outros membros (nada a enviar).
 * No desktop o SQLite é local: só o indicador de status é atualizado.
 */
const CloudSyncService = (() => {
  const STORAGE_LAST_SYNC = 'ff_last_cloud_sync_timestamp';
  let _isSyncing = false;

  function setLastSyncTimestamp(ts) {
    localStorage.setItem(STORAGE_LAST_SYNC, ts || new Date().toISOString());
  }

  function init() {
    window.addEventListener('online', updateSyncUIStatus);
    window.addEventListener('offline', updateSyncUIStatus);

    if (window.api.isElectron) {
      updateSyncUIStatus();
      return;
    }

    // Dá 2 segundos para o app abrir antes de procurar novidades
    setTimeout(() => { if (navigator.onLine) sync({ silent: true }); }, 2000);
  }

  async function sync({ force = false, silent = false } = {}) {
    const notify = (message, type) => { if (!silent) toast(message, type); };

    if (window.api.isElectron) {
      updateSyncUIStatus();
      notify('Modo Desktop ativo: seus dados já estão salvos diretamente no banco SQLite local.', 'info');
      return { success: true, noop: true, reason: 'local-desktop' };
    }
    if (!navigator.onLine) {
      notify('Dispositivo offline. As alterações serão salvas localmente.', 'info');
      updateSyncUIStatus();
      return { success: false, reason: 'offline' };
    }
    // Sem login não há sessão: a chamada só geraria 401/403
    if (!State.user) return { success: false, reason: 'not-authenticated' };
    if (_isSyncing) return { success: false, reason: 'busy' };

    _isSyncing = true;
    updateSyncUIStatus();

    const request = {
      familyId: State.user.family_id || undefined,
      userId: State.user.id,
      clientSyncTimestamp: localStorage.getItem(STORAGE_LAST_SYNC) || '1970-01-01T00:00:00.000Z',
    };

    try {
      // Consulta leve: se nada mudou no servidor, nem chama o pushPull
      if (!force) {
        try {
          const status = await window.api.sync.getStatus(request);
          if (status && !status.hasChanges) {
            setLastSyncTimestamp(status.serverTime);
            notify('Tudo atualizado com a nuvem (sem novas alterações).', 'info');
            return { success: true, changesApplied: 0, noop: true };
          }
        } catch (e) {
          // Se getStatus falhar, prossegue com o pushPull normal
        }
      }

      const result = await window.api.sync.pushPull({
        ...request,
        changes: { transactions: [], recurring: [], accounts: [], categories: [] },
      });
      if (!result || !result.success) throw new Error(result?.error || 'Falha na resposta do sync');

      setLastSyncTimestamp(result.serverSyncTimestamp);

      const received = (result.serverChanges?.transactions?.length || 0)
        + (result.serverChanges?.recurring?.length || 0)
        + (result.serverChanges?.accounts?.length || 0);
      notify(received > 0
        ? `Sincronizado com a nuvem com sucesso! (${received} registros)`
        : 'Sincronização com a nuvem concluída!', 'success');

      if (received > 0 && MobileShell.isMobile) renderMobileAppDashboard(document.getElementById('page-dashboard'));
      return { success: true, result };
    } catch (err) {
      console.warn('[CloudSync] Erro na sincronização:', err);
      notify('Não foi possível sincronizar no momento. Dados mantidos localmente.', 'warning');
      return { success: false, error: err.message };
    } finally {
      _isSyncing = false;
      updateSyncUIStatus();
    }
  }

  /** Atualiza o selo, a hora e o botão de sync, que só existem com as Configurações abertas. */
  function updateSyncUIStatus() {
    const badgeEl = document.getElementById('cloud-sync-status-badge');
    const timeEl  = document.getElementById('cloud-sync-last-time');
    const btnEl   = document.getElementById('btn-cloud-sync-now');

    if (timeEl) {
      const lastTime = localStorage.getItem(STORAGE_LAST_SYNC);
      const d = new Date(lastTime);
      const pad = n => String(n).padStart(2, '0');
      timeEl.textContent = lastTime
        ? `${pad(d.getHours())}:${pad(d.getMinutes())} (${pad(d.getDate())}/${pad(d.getMonth() + 1)})`
        : 'Nunca';
    }

    if (badgeEl) {
      const [text, rgb, color] =
        window.api.isElectron ? ['💻 Guardado neste computador', '16, 185, 129', '#34d399']
        : _isSyncing          ? ['🔄 Salvando na nuvem...',      '59, 130, 246', '#60a5fa']
        : !navigator.onLine   ? ['🟡 Sem internet agora',        '245, 158, 11', '#fbbf24']
        :                       ['🟢 Tudo salvo na nuvem',       '16, 185, 129', '#34d399'];
      badgeEl.textContent = text;
      badgeEl.style.background = `rgba(${rgb}, 0.15)`;
      badgeEl.style.color = color;
      badgeEl.style.borderColor = `rgba(${rgb}, 0.3)`;
    }

    if (btnEl) {
      btnEl.disabled = _isSyncing || !navigator.onLine;
      btnEl.textContent = _isSyncing ? '⏳ Salvando...' : '🔄 Salvar na nuvem agora';
    }
  }

  return { init, sync };
})();
