/**
 * updater-service.js — Sistema de Auto-Update, Snapshots de BD e Rollback Seguro
 * Integração oficial com electron-updater e GitHub Releases.
 */

const { app, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { normalizeReleaseNotes, isSecurityRelease, pickLatestSnapshot } = require('./electron-security');

/**
 * Abre o arquivo SQLite só para leitura e roda PRAGMA integrity_check.
 * Lança erro se o arquivo não for um banco válido ou estiver corrompido.
 */
function verifySqliteIntegrity(filePath) {
  const Database = require('better-sqlite3');
  let conn;
  try {
    conn = new Database(filePath, { readonly: true, fileMustExist: true });
    const result = conn.pragma('integrity_check', { simple: true });
    if (result !== 'ok') throw new Error(`integrity_check retornou: ${result}`);
  } catch (err) {
    throw new Error(`Backup do banco de dados inválido ou corrompido (${path.basename(filePath)}): ${err.message}`);
  } finally {
    try { if (conn) conn.close(); } catch (e) { /* ignora */ }
  }
}

// ISO sem ":" e ".", que não podem ir em nome de arquivo no Windows.
function fileTimestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

let autoUpdater = null;
function getAutoUpdater() {
  if (!autoUpdater && app) {
    try {
      autoUpdater = require('electron-updater').autoUpdater;
    } catch (e) {
      console.warn('[Updater] autoUpdater indisponível neste ambiente:', e.message);
    }
  }
  return autoUpdater;
}

class UpdaterService {
  /**
   * @param {object} [options]
   * @param {(event) => boolean} [options.isTrustedSender] valida o remetente IPC (fail-closed se ausente)
   * @param {() => boolean} [options.canRollback] true se há sessão ativa com permissão de rollback
   */
  constructor(mainWindow, db, options = {}) {
    this.mainWindow = mainWindow;
    this.db = db;
    this.isTrustedSender = typeof options.isTrustedSender === 'function' ? options.isTrustedSender : () => false;
    this.canRollback = typeof options.canRollback === 'function' ? options.canRollback : () => false;
    this.historyFile = path.join(app.getPath('userData'), 'update_history.json');
    this.isDownloading = false;
    this.updateInfo = null;

    const updater = getAutoUpdater();
    if (updater) {
      updater.autoDownload = false;
      updater.autoInstallOnAppQuit = false;
    }

    this.initHistory();
    if (updater) this.setupListeners();
  }

  initHistory() {
    if (fs.existsSync(this.historyFile)) return;
    const installedAt = new Date().toISOString();
    this.saveHistory({
      currentVersion: app.getVersion(),
      installedAt,
      isSecurityUpdate: false,
      history: [
        { version: app.getVersion(), installedAt, isSecurityUpdate: false, notes: 'Versão inicial instalada' }
      ]
    });
  }

  getHistory() {
    try {
      if (fs.existsSync(this.historyFile)) {
        const raw = fs.readFileSync(this.historyFile, 'utf8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('[Updater] Erro ao ler histórico:', e);
    }
    return {
      currentVersion: app.getVersion(),
      installedAt: new Date().toISOString(),
      isSecurityUpdate: false,
      history: []
    };
  }

  saveHistory(data) {
    try {
      fs.writeFileSync(this.historyFile, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
      console.error('[Updater] Erro ao salvar histórico:', e);
    }
  }

  setupListeners() {
    autoUpdater.on('checking-for-update', () => {
      this.sendToRenderer('updater:status', { status: 'checking', message: 'Verificando atualizações no GitHub...' });
    });

    autoUpdater.on('update-available', (info) => {
      this.updateInfo = info;
      const releaseNotes = normalizeReleaseNotes(info.releaseNotes);
      const isSecurity = isSecurityRelease(releaseNotes);

      this.sendToRenderer('updater:status', {
        status: 'available',
        version: info.version,
        releaseDate: info.releaseDate,
        releaseNotes: releaseNotes || 'Melhorias de desempenho e correções gerais.',
        isSecurityUpdate: isSecurity,
        message: `Nova versão ${info.version} disponível!`
      });
    });

    autoUpdater.on('update-not-available', (info) => {
      this.sendToRenderer('updater:status', {
        status: 'not-available',
        version: app.getVersion(),
        message: 'Você já está utilizando a versão mais recente do FinançasFamília!'
      });
    });

    autoUpdater.on('error', (err) => {
      this.isDownloading = false;
      this.sendToRenderer('updater:status', {
        status: 'error',
        error: err.message || 'Erro ao verificar ou baixar atualização',
        message: 'Falha na comunicação com o servidor de atualizações.'
      });
    });

    autoUpdater.on('download-progress', (progressObj) => {
      this.sendToRenderer('updater:progress', {
        percent: Math.round(progressObj.percent || 0),
        bytesPerSecond: progressObj.bytesPerSecond || 0,
        transferred: progressObj.transferred || 0,
        total: progressObj.total || 0
      });
    });

    autoUpdater.on('update-downloaded', (info) => {
      this.isDownloading = false;
      this.sendToRenderer('updater:status', {
        status: 'downloaded',
        version: info.version,
        message: `Versão ${info.version} pronta para instalação!`
      });
    });
  }

  sendToRenderer(channel, data) {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.webContents.send(channel, data);
    }
  }

  getDbPath() {
    return (this.db && this.db.dbPath) || path.join(app.getPath('userData'), 'financeiro.db');
  }

  getBackupDir() {
    return path.join(app.getPath('userData'), 'backups_auto');
  }

  // Copia o banco em uso para destPath, pela API de backup online do SQLite quando disponível.
  async copyDatabaseTo(destPath) {
    if (this.db && typeof this.db.backup === 'function') {
      await this.db.backup(destPath);
    } else if (fs.existsSync(this.getDbPath())) {
      fs.copyFileSync(this.getDbPath(), destPath);
    }
  }

  // Cria um snapshot de segurança do SQLite antes de instalar qualquer atualização.
  // Lança erro em caso de falha para que a instalação seja abortada.
  async createPreUpdateSnapshot(targetVersion) {
    const dbPath = this.getDbPath();
    const backupDir = this.getBackupDir();

    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    if (!fs.existsSync(dbPath)) {
      console.warn('[Updater] Banco de dados inexistente; snapshot pré-update ignorado.');
      return null;
    }

    const safeTarget = String(targetVersion).replace(/[^0-9A-Za-z.\-]/g, '_');
    const snapshotPath = path.join(backupDir, `pre_update_v${app.getVersion()}_to_v${safeTarget}_${fileTimestamp()}.db`);
    await this.copyDatabaseTo(snapshotPath);

    if (!fs.existsSync(snapshotPath) || fs.statSync(snapshotPath).size === 0) {
      throw new Error('Snapshot pré-update vazio ou inexistente.');
    }
    verifySqliteIntegrity(snapshotPath);
    console.log(`[Updater] Snapshot do banco de dados criado com sucesso em: ${snapshotPath}`);
    return snapshotPath;
  }

  // Registra um handler IPC que só aceita chamadas do renderer confiável.
  handleTrusted(channel, fn) {
    ipcMain.handle(channel, async (event, ...args) => {
      if (!this.isTrustedSender(event)) {
        console.warn(`[Updater] IPC ${channel} rejeitado: remetente não confiável.`);
        throw new Error('Acesso negado: origem não confiável.');
      }
      return fn(event, ...args);
    });
  }

  registerIpcHandlers() {
    this.handleTrusted('updater:getInfo', () => {
      const historyData = this.getHistory();
      return {
        currentVersion: app.getVersion(),
        isSecurityUpdate: !!historyData.isSecurityUpdate,
        history: historyData.history || [],
        canRollback: !historyData.isSecurityUpdate && (historyData.history && historyData.history.length > 1)
      };
    });

    this.handleTrusted('updater:check', async () => {
      if (process.env.NODE_ENV === 'development' && !app.isPackaged) {
        return {
          status: 'not-available',
          version: app.getVersion(),
          message: 'Ambiente de desenvolvimento local (Auto-Update ativo apenas em produção instalada).'
        };
      }
      const updater = getAutoUpdater();
      if (!updater) return { success: false, error: 'Auto-update indisponível neste ambiente.' };
      try {
        const result = await updater.checkForUpdates();
        return { success: true, versionInfo: result ? result.updateInfo : null };
      } catch (err) {
        console.warn('[Updater] Erro ao checar atualizações:', err.message);
        return { success: false, error: err.message };
      }
    });

    this.handleTrusted('updater:download', async () => {
      if (this.isDownloading) return { success: false, message: 'Download já em andamento' };
      const updater = getAutoUpdater();
      if (!updater) return { success: false, error: 'Auto-update indisponível neste ambiente.' };
      try {
        this.isDownloading = true;
        await updater.downloadUpdate();
        return { success: true };
      } catch (err) {
        this.isDownloading = false;
        return { success: false, error: err.message };
      }
    });

    this.handleTrusted('updater:install', async () => {
      const updater = getAutoUpdater();
      if (!updater) return { success: false, error: 'Auto-update indisponível neste ambiente.' };

      const targetVersion = this.updateInfo ? this.updateInfo.version : 'next';

      // 1. Cria snapshot pré-update do banco de dados — sem snapshot, não instala.
      try {
        await this.createPreUpdateSnapshot(targetVersion);
      } catch (snapErr) {
        console.error('[Updater] Erro ao criar snapshot pré-update; instalação abortada:', snapErr);
        const error = `Não foi possível criar o backup de segurança do banco de dados. A instalação foi cancelada. (${snapErr.message})`;
        this.sendToRenderer('updater:status', { status: 'error', error, message: 'Instalação cancelada: falha no backup pré-atualização.' });
        return { success: false, error };
      }

      try {
        // 2. Atualiza o histórico local com a nova versão
        const historyData = this.getHistory();
        const releaseNotes = normalizeReleaseNotes(this.updateInfo ? this.updateInfo.releaseNotes : '');
        const isSecurity = isSecurityRelease(releaseNotes);

        historyData.currentVersion = targetVersion;
        historyData.installedAt = new Date().toISOString();
        historyData.isSecurityUpdate = isSecurity;
        if (!Array.isArray(historyData.history)) historyData.history = [];
        historyData.history.unshift({
          version: targetVersion,
          installedAt: new Date().toISOString(),
          isSecurityUpdate: isSecurity,
          notes: releaseNotes || 'Atualização automática'
        });

        this.saveHistory(historyData);

        // 3. Aplica atualização e reinicia o aplicativo (snapshot já concluído acima)
        setImmediate(() => {
          updater.quitAndInstall(false, true);
        });

        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    });

    this.handleTrusted('updater:rollback', async (event, payload) => {
      const { restoreDatabase = false } = payload || {};

      // Exige sessão ativa de administrador/responsável
      if (!this.canRollback()) {
        return { success: false, error: 'Acesso negado: apenas administradores autenticados podem restaurar dados.' };
      }

      const historyData = this.getHistory();

      // Trava estrita de segurança
      if (historyData.isSecurityUpdate) {
        return {
          success: false,
          error: 'Esta versão contém correções obrigatórias de segurança e conformidade LGPD. A reversão para versões vulneráveis foi desativada para proteger a integridade dos seus dados.'
        };
      }

      if (!historyData.history || historyData.history.length < 2) {
        return {
          success: false,
          error: 'Nenhuma versão anterior registrada para restauração.'
        };
      }

      const prevVersion = historyData.history[1].version;

      // A versão do aplicativo NÃO é revertida automaticamente; só os dados podem ser restaurados.
      if (!restoreDatabase) {
        return {
          success: false,
          previousVersion: prevVersion,
          error: `A reversão do aplicativo para a versão ${prevVersion} não é automática: reinstale manualmente o instalador dessa versão. Esta função apenas restaura os dados a partir do backup pré-atualização.`
        };
      }

      try {
        const restored = await this.restoreLatestSnapshot(prevVersion);
        return {
          success: true,
          previousVersion: prevVersion,
          snapshot: path.basename(restored),
          message: `Dados restaurados a partir do backup pré-atualização (${path.basename(restored)}). O aplicativo será reiniciado. Observação: a versão do aplicativo NÃO foi alterada; para voltar à versão ${prevVersion}, reinstale-a manualmente.`
        };
      } catch (err) {
        console.error('[Updater] Erro ao restaurar snapshot do BD no rollback:', err);
        return { success: false, previousVersion: prevVersion, error: err.message };
      }
    });
  }

  // Restaura o snapshot pré-update mais recente (por mtime) com o BD fechado e reinicia o app.
  async restoreLatestSnapshot(prevVersion) {
    const backupDir = this.getBackupDir();
    if (!fs.existsSync(backupDir)) {
      throw new Error('Nenhum backup pré-atualização encontrado.');
    }
    const entries = fs.readdirSync(backupDir).map(name => {
      try {
        const st = fs.statSync(path.join(backupDir, name));
        return st.isFile() ? { name, mtimeMs: st.mtimeMs } : null;
      } catch (e) {
        return null;
      }
    }).filter(Boolean);

    const chosen = pickLatestSnapshot(entries, prevVersion);
    if (!chosen) {
      throw new Error('Nenhum backup pré-atualização encontrado.');
    }
    const snapshotPath = path.join(backupDir, chosen.name);
    const dbPath = this.getDbPath();

    // 0. Só restaura snapshot íntegro: um arquivo corrompido substituiria o banco bom.
    verifySqliteIntegrity(snapshotPath);

    // 1. Backup de segurança do estado atual antes de sobrescrever
    await this.copyDatabaseTo(path.join(backupDir, `pre_rollback_v${app.getVersion()}_${fileTimestamp()}.db`));

    // 2. Copia o snapshot para um arquivo temporário (ainda com o BD aberto)
    const tmpPath = `${dbPath}.restoring`;
    fs.copyFileSync(snapshotPath, tmpPath);

    // 3. Fecha o BD, remove -wal/-shm e substitui o arquivo.
    //    _isRestoring faz o Express responder 503 e o IPC recusar chamadas até o relaunch.
    if (this.db) this.db._isRestoring = true;
    try {
      if (this.db && this.db.db && typeof this.db.db.close === 'function') {
        this.db.db.close();
      }
      for (const suffix of ['-wal', '-shm']) {
        const side = dbPath + suffix;
        if (fs.existsSync(side)) fs.unlinkSync(side);
      }
      fs.renameSync(tmpPath, dbPath);
      console.log(`[Updater] Banco de dados restaurado para o snapshot pré-update: ${snapshotPath}`);
    } finally {
      try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch (e) { /* ignora */ }
      // 4. Reinicia sempre: com o BD fechado o processo atual não pode continuar operando.
      setTimeout(() => {
        app.relaunch();
        app.exit(0);
      }, 500);
    }
    return snapshotPath;
  }
}

module.exports = UpdaterService;
