/**
 * src/domains/backup/backup-manager.js
 * Serviço de domínio para exportação, validação de integridade e restauração segura do SQLite/JSON/CSV.
 */
const fs = require('fs');
const path = require('path');
const BetterSqlite = require('better-sqlite3');
const { pad2 } = require('../../database/helpers/dates');

const PRE_RESTORE_RETENTION_DAYS = 7;

/**
 * Caminho único para um .db temporário AO LADO do banco: é a pasta em que o app sempre pode gravar
 * (no programa instalado e no Docker a pasta do código é só leitura). Quem usa apaga com tryRemove.
 */
function tempDbPath(db, prefix) {
  return path.join(path.dirname(db.dbPath), `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.db`);
}

function removeIfExists(filePath) {
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

/** Apaga um .db temporário e seus auxiliares, sem mascarar o resultado da operação principal. */
function tryRemove(filePath) {
  for (const suffix of ['', '-wal', '-shm']) {
    try { removeIfExists(filePath + suffix); } catch (_) {}
  }
}

/** Remove cópias "<banco>.pre-restore-*.bak" mais antigas que a retenção (mantém as recentes). */
function prunePreRestoreCopies(dbPath, retentionDays = PRE_RESTORE_RETENTION_DAYS) {
  try {
    const dir = path.dirname(dbPath);
    const prefix = `${path.basename(dbPath)}.pre-restore-`;
    const maxAgeMs = retentionDays * 24 * 60 * 60 * 1000;
    for (const name of fs.readdirSync(dir)) {
      if (!name.startsWith(prefix) || !name.endsWith('.bak')) continue;
      const full = path.join(dir, name);
      if (Date.now() - fs.statSync(full).mtimeMs > maxAgeMs) fs.unlinkSync(full);
    }
  } catch (e) {
    console.warn('[Backup] Falha ao limpar cópias antigas de pré-restauração:', e.message);
  }
}

function testBackupIntegrityPayload(db, d) {
  if (d && d.fileData) {
    const tempPath = tempDbPath(db, 'test-integrity');
    fs.writeFileSync(tempPath, Buffer.from(d.fileData, 'base64'));
    const result = db.testBackupIntegrity(tempPath);
    tryRemove(tempPath);
    return result;
  }
  return db.testBackupIntegrity(d ? d.filePath : null);
}

async function exportDatabaseBackup(db) {
  const tempPath = tempDbPath(db, 'wal-backup');
  try {
    if (!fs.existsSync(db.dbPath)) {
      return { success: false, error: 'Arquivo do banco de dados não encontrado.' };
    }
    // Snapshot consistente em modo WAL via SQLite online backup API
    await db.backup(tempPath);
    return {
      success: true,
      fileData: fs.readFileSync(tempPath).toString('base64'),
      filename: `backup-financeiro-${new Date().toISOString().split('T')[0]}.db`
    };
  } catch (err) {
    console.error('Erro ao exportar backup:', err);
    return { success: false, error: err.message };
  } finally {
    tryRemove(tempPath);
  }
}

/** Confere integrity_check e user_version numa cópia à parte. Retorna mensagem de erro ou null. */
function findBackupProblem(db, buffer, currentUserVersion) {
  const probePath = tempDbPath(db, 'restore-probe');
  let probe = null;
  try {
    fs.writeFileSync(probePath, buffer);
    probe = new BetterSqlite(probePath, { readonly: true, fileMustExist: true });
    if (probe.pragma('integrity_check', { simple: true }) !== 'ok') {
      return 'Arquivo de backup corrompido (falha no integrity_check).';
    }
    const backupVersion = Number(probe.pragma('user_version', { simple: true })) || 0;
    if (currentUserVersion > 0 && backupVersion > currentUserVersion) {
      return `Backup incompatível: versão de schema (${backupVersion}) superior à suportada (${currentUserVersion}). Atualize o aplicativo primeiro.`;
    }
    return null;
  } finally {
    try { if (probe) probe.close(); } catch (_) {}
    tryRemove(probePath);
  }
}

async function restoreDatabaseBackup(db, { fileData } = {}) {
  if (!fileData) {
    return { success: false, error: 'Nenhum arquivo enviado.' };
  }
  if (db._isRestoring) {
    return { success: false, error: 'Restauração já em andamento. Aguarde.' };
  }
  db._isRestoring = true;
  try {
    const buffer = Buffer.from(fileData, 'base64');
    if (!buffer.slice(0, 15).toString('utf8').startsWith('SQLite format 3')) {
      return { success: false, error: 'Arquivo inválido. O arquivo enviado não é um banco de dados SQLite válido.' };
    }

    // Tudo é validado antes de tocar no banco ativo.
    let currentUserVersion = 0;
    try {
      currentUserVersion = Number(db.db.pragma('user_version', { simple: true })) || 0;
    } catch (_) {}
    const problem = findBackupProblem(db, buffer, currentUserVersion);
    if (problem) return { success: false, error: problem };

    // Cópia datada do banco atual, MANTIDA após a restauração (retenção de 7 dias): se o backup
    // restaurado for o errado, o banco anterior ainda pode ser recuperado.
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = `${db.dbPath}.pre-restore-${stamp}.bak`;
    const removeWalFiles = () => {
      removeIfExists(db.dbPath + '-wal');
      removeIfExists(db.dbPath + '-shm');
    };
    // Checkpoint antes de fechar: a cópia precisa conter o que ainda está no -wal.
    try { db.db.pragma('wal_checkpoint(TRUNCATE)'); } catch (_) {}
    db.db.close();
    try {
      if (fs.existsSync(db.dbPath)) fs.copyFileSync(db.dbPath, backupPath);
      removeWalFiles();

      fs.writeFileSync(db.dbPath, buffer);
      db.initialize();

      prunePreRestoreCopies(db.dbPath);
      return {
        success: true,
        message: 'Banco de dados restaurado com sucesso!',
        previousCopy: fs.existsSync(backupPath) ? path.basename(backupPath) : null,
      };
    } catch (writeErr) {
      if (fs.existsSync(backupPath)) {
        try {
          removeWalFiles();
          fs.copyFileSync(backupPath, db.dbPath);
        } catch (e) {}
      }
      db.initialize();
      throw writeErr;
    }
  } catch (err) {
    console.error('Erro ao restaurar banco de dados:', err);
    return { success: false, error: err.message };
  } finally {
    db._isRestoring = false;
  }
}

/** Resposta de download: o navegador monta o arquivo a partir do base64. */
function textDownload(filename, text) {
  return {
    success: true,
    filename,
    content: Buffer.from(text, 'utf8').toString('base64'),
    isWebDownload: true
  };
}

async function exportCsvPayload(db, { userId, month, year, type }) {
  try {
    const csv = db.exportTransactionsCsv({ userId, month, year, type });
    return textDownload(type === 'monthly' ? `extrato-${year}-${pad2(month)}.csv` : `extrato-anual-${year}.csv`, csv);
  } catch (err) {
    console.error('Erro ao exportar CSV:', err);
    return { success: false, error: err.message };
  }
}

async function exportJsonPayload(db, { userId }) {
  try {
    const data = db.exportFullJson(userId);
    return textDownload(`backup-financeiro-${new Date().toISOString().split('T')[0]}.json`, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Erro ao exportar JSON:', err);
    return { success: false, error: err.message };
  }
}

module.exports = {
  testBackupIntegrityPayload,
  exportDatabaseBackup,
  restoreDatabaseBackup,
  exportCsvPayload,
  exportJsonPayload,
  prunePreRestoreCopies,
};
