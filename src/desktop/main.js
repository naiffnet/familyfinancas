/**
 * main.js — Processo principal do Electron: janela, bloqueios de navegação/rede e servidor local (LAN).
 * Os canais RPC do desktop ficam em desktop-ipc.js.
 */
const { app, BrowserWindow, ipcMain, dialog, shell, session } = require('electron');
const path = require('path');
const Database = require('../database/db');
const { createExpressApp } = require('../server/core');
const UpdaterService = require('./updater-service');
const { RENDERER_DIR, isTrustedSender, assertTrustedSender, registerDesktopIpc } = require('./desktop-ipc');
const {
  isTrustedRendererUrl,
  isHttpUrl,
  isTrustedExternalUrl,
  isAllowedRendererRequest,
} = require('./electron-security');

let mainWindow;
let db;
let expressApp;
let lanServer = null;

// Domínios confiáveis abrem direto; qualquer outro link http(s) pede confirmação mostrando a URL,
// para que um script injetado não consiga enviar dados abrindo uma URL no navegador sem o usuário ver.
async function openExternalIfHttp(url) {
  if (!isHttpUrl(url)) return;
  try {
    if (!isTrustedExternalUrl(url)) {
      const { response } = await dialog.showMessageBox(mainWindow, {
        type: 'warning',
        buttons: ['Abrir no navegador', 'Cancelar'],
        defaultId: 1,
        cancelId: 1,
        title: 'Abrir link externo',
        message: 'O aplicativo quer abrir um site fora do FinançasFamília.',
        detail: String(url).slice(0, 500),
        noLink: true,
      });
      if (response !== 0) return;
    }
    await shell.openExternal(url);
  } catch (err) {
    console.error('[Segurança] Falha ao abrir link externo:', err);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1340, height: 820, minWidth: 1100, minHeight: 700,
    frame: false, titleBarStyle: 'hidden',
    webPreferences: {
      nodeIntegration: false, contextIsolation: true,
      // preload.js é um bundle que só usa contextBridge/ipcRenderer — compatível com sandbox.
      sandbox: true,
      webviewTag: false,
      preload: path.join(__dirname, 'preload.js')
    },
    show: true, backgroundColor: '#0a0d14'
  });
  mainWindow.loadFile(path.join(RENDERER_DIR, 'app.html'));

  // Nunca abre novas janelas no app; links http(s) vão para o navegador do sistema.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternalIfHttp(url);
    return { action: 'deny' };
  });

  // Bloqueia navegação/redirecionamento para fora do diretório do renderer.
  const guardNavigation = (event, url) => {
    if (isTrustedRendererUrl(url, RENDERER_DIR)) return;
    event.preventDefault();
    console.warn(`[Segurança] Navegação bloqueada: ${url}`);
    openExternalIfHttp(url);
  };
  mainWindow.webContents.on('will-navigate', guardNavigation);
  mainWindow.webContents.on('will-redirect', guardNavigation);
  mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault());

  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    console.log(`[Renderer] ${message} (${path.basename(sourceId)}:${line})`);
  });
}

// Restringe as requisições feitas pelo renderer a uma allowlist (limita exfiltração via XSS).
// Requisições do processo principal (ex.: electron-updater via net) não têm webContentsId e passam.
function installRendererRequestFilter() {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const fromRenderer = details.webContentsId !== undefined && details.webContentsId !== null;
    if (fromRenderer && !isAllowedRendererRequest(details.url)) {
      console.warn(`[Segurança] Requisição do renderer bloqueada: ${details.url}`);
      return callback({ cancel: true });
    }
    callback({});
  });
}

// A API local escuta em 127.0.0.1 por padrão; acesso LAN (0.0.0.0) é opt-in nas Configurações ou via LAN_ENABLED=1.
function readLanOptIn() {
  if (process.env.LAN_HOST) return process.env.LAN_HOST === '0.0.0.0';
  if (process.env.LAN_ENABLED !== undefined) return process.env.LAN_ENABLED === '1';
  try {
    const row = db.db.prepare("SELECT value FROM app_meta WHERE key = 'lan_enabled'").get();
    return !!(row && row.value === '1');
  } catch (_) {
    return false;
  }
}

function startLocalExpress(enableLan) {
  const port = process.env.PORT || 3000;
  const host = process.env.LAN_HOST || (enableLan ? '0.0.0.0' : '127.0.0.1');
  const bindNow = () => {
    lanServer = expressApp.listen(port, host, () => {
      console.log(`\n======================================================`);
      console.log(`[Local Server] Running on http://${host === '0.0.0.0' ? 'localhost' : host}:${port} (bind: ${host})`);
      if (host === '0.0.0.0') console.log(`[LAN Server] Accessible on your home network!`);
      console.log(`======================================================\n`);
    });
  };
  if (lanServer) {
    lanServer.close(() => bindNow());
  } else {
    bindNow();
  }
}

app.whenReady().then(() => {
  db = new Database();
  db.initialize();
  installRendererRequestFilter();

  expressApp = createExpressApp(db).app;
  startLocalExpress(readLanOptIn());

  const { refreshActiveSession } = registerDesktopIpc(db, { onLanChange: startLocalExpress });

  createWindow();
  new UpdaterService(mainWindow, db, {
    isTrustedSender,
    // Restaurar o banco inteiro afeta todas as famílias do arquivo: só o administrador do sistema,
    // com a sessão revalidada na hora.
    canRollback: () => {
      const s = refreshActiveSession();
      return !!(s && (s.isSystemAdmin === 1 || s.profileType === 1));
    }
  }).registerIpcHandlers();

  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

// Window control IPCs
ipcMain.handle('window:minimize', (e) => { assertTrustedSender(e); return mainWindow && mainWindow.minimize(); });
ipcMain.handle('window:maximize', (e) => { assertTrustedSender(e); return mainWindow && (mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize()); });
ipcMain.handle('window:close',    (e) => { assertTrustedSender(e); return mainWindow && mainWindow.close(); });
