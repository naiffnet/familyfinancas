/**
 * src/renderer/core/chunk-loader.js
 * Carregador Universal de Chunks sob Demanda (Code-Splitting).
 * Compatível com protocolo file:// (Electron Desktop) e http(s):// (LAN/Mobile/Cloud).
 */

// Inicialização movida do <head> de app.html para eliminar scripts inline (CSP estrita script-src 'self')
(function initBootGuards() {
  try {
    const savedTheme = localStorage.getItem('financas_theme') || 'dark-emerald';
    document.documentElement.setAttribute('data-theme', savedTheme);
  } catch (_) {}
  try {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const r of regs) r.unregister();
      }).catch(() => {});
      if (window.caches) {
        caches.keys().then((keys) => {
          for (const k of keys) caches.delete(k);
        }).catch(() => {});
      }
    }
  } catch (_) {}
})();

const ChunkLoader = (() => {
  const loadedChunks = new Set();
  const pendingPromises = new Map();
  const BUILD_TAG = '6.0';

  const PAGE_TO_CHUNK = {
    recurring: 'planning',
    accounts:  'accounts',
    budget:    'budget-goals',
    goals:     'budget-goals',
    house:     'house',
    reports:   'reports',
    manual:    'manual',
    settings:  'settings',
    families:  'admin-dedup',
  };

  function load(chunkName) {
    if (!chunkName || loadedChunks.has(chunkName)) {
      return Promise.resolve(true);
    }
    if (pendingPromises.has(chunkName)) {
      return pendingPromises.get(chunkName);
    }

    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `chunks/${chunkName}.chunk.js?v=${BUILD_TAG}`;
      script.async = true;
      script.onload = () => {
        loadedChunks.add(chunkName);
        pendingPromises.delete(chunkName);
        resolve(true);
      };
      script.onerror = () => {
        pendingPromises.delete(chunkName);
        reject(new Error(`Falha ao carregar o módulo sob demanda: ${chunkName}`));
      };
      document.head.appendChild(script);
    });

    pendingPromises.set(chunkName, promise);
    return promise;
  }

  function ensurePageChunk(pageName) {
    const chunk = PAGE_TO_CHUNK[pageName];
    return chunk ? load(chunk) : Promise.resolve(true);
  }

  function registerChunkExports(chunkName, exportsMap) {
    loadedChunks.add(chunkName);
    Object.assign(window, exportsMap);
  }

  function isLoaded(chunkName) {
    return loadedChunks.has(chunkName);
  }

  return {
    load,
    ensurePageChunk,
    registerChunkExports,
    isLoaded,
    PAGE_TO_CHUNK,
  };
})();

window.ChunkLoader = ChunkLoader;
