/**
 * src/renderer/core/rpc-bridge.js
 * Ponte RPC Web/Mobile gerada automaticamente a partir de src/shared/rpc-manifest.js.
 * No Electron Desktop, window.api já vem exposto pelo preload.js (gerado do mesmo manifesto).
 */
const { buildClientApiFromManifest } = require('../../shared/rpc-manifest');

if (!window.api) {
  const SESSION_KEY = 'ff_session_token';
  try { localStorage.removeItem(SESSION_KEY); } catch (e) {}

  let _hadActiveSession = false;

  // Os formulários destas ações mostram `error`; uma exceção deixaria a tela presa em "Entrando..."
  const FORM_CHANNELS = new Set(['auth:login', 'auth:register', 'auth:getRecoveryQuestion', 'auth:resetPasswordWithAnswer', 'auth:updateUser', 'auth:acceptTerms']);

  const makeRpcCall = async (channel, ...args) => {
    try {
      return await callServer(channel, ...args);
    } catch (err) {
      if (!FORM_CHANNELS.has(channel)) throw err;
      return { success: false, error: err instanceof TypeError ? 'Sem conexão com o servidor. Tente de novo.' : err.message };
    }
  };

  const callServer = async (channel, ...args) => {
    const res = await fetch(`${window.location.origin}/api/rpc`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ channel, args }),
    });

    if (res.status === 401) {
      if (_hadActiveSession) {
        _hadActiveSession = false;
        window.location.reload();
      }
      return;
    }

    const data = await res.json();
    if (data.error) throw new Error(data.error);

    if (channel === 'auth:login' && data.result && data.result.success) {
      _hadActiveSession = true;
    } else if (channel === 'auth:logout') {
      _hadActiveSession = false;
    }

    if (data.result && data.result.isWebDownload && data.result.content) {
      const bytes = Uint8Array.from(atob(data.result.content), c => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: 'application/octet-stream' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = data.result.filename || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { success: true };
    }

    return data.result;
  };

  const rpcApi = buildClientApiFromManifest(makeRpcCall);

  window.api = {
    isElectron: false,
    window: {
      minimize: () => {},
      maximize: () => {},
      close:    () => {},
    },
    ...rpcApi,
    updater: {
      getInfo:    async () => ({ success: false, isWeb: true, version: '1.0.0' }),
      check:      async () => ({ success: false, isWeb: true }),
      download:   async () => ({ success: false, isWeb: true }),
      install:    async () => ({ success: false, isWeb: true }),
      rollback:   async () => ({ success: false, isWeb: true }),
      onStatus:   () => () => {},
      onProgress: () => () => {},
    },
  };
}
