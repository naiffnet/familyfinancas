/**
 * src/desktop/preload.entry.js
 * Entrada fonte do Preload Electron. Empacotado em src/desktop/preload.js pelo script de build
 * para manter compatibilidade total com Electron sandbox: true + contextIsolation: true.
 */
const { contextBridge, ipcRenderer } = require('electron');
const { buildClientApiFromManifest } = require('../shared/rpc-manifest');

const rpcApi = buildClientApiFromManifest((channel, ...args) => ipcRenderer.invoke(channel, ...args));

// Assina um evento do processo principal e devolve a função que cancela a assinatura.
function subscribe(channel, callback) {
  const listener = (event, data) => callback(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('api', {
  isElectron: true,
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close:    () => ipcRenderer.invoke('window:close'),
  },
  ...rpcApi,
  updater: {
    getInfo:  () => ipcRenderer.invoke('updater:getInfo'),
    check:    () => ipcRenderer.invoke('updater:check'),
    download: () => ipcRenderer.invoke('updater:download'),
    install:  () => ipcRenderer.invoke('updater:install'),
    rollback: (opts) => ipcRenderer.invoke('updater:rollback', opts || {}),
    onStatus:   (callback) => subscribe('updater:status', callback),
    onProgress: (callback) => subscribe('updater:progress', callback),
  },
});
