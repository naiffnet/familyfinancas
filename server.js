/**
 * server.js
 * Entrada do modo servidor (Fly.io / web local): aplica o banco enviado por upload, se houver,
 * inicializa o banco e sobe o Express.
 */
const fs = require('fs');

/**
 * Verifica um arquivo SQLite abrindo-o somente leitura.
 * Retorna true apenas se `PRAGMA integrity_check` responder 'ok' E a versão de schema
 * (`user_version`) não for mais nova que a suportada por este código (banco de versão futura
 * seria aberto por migrações antigas e poderia ser corrompido).
 */
function isSqliteFileHealthy(filePath) {
  let probe = null;
  try {
    const BetterSqlite = require('better-sqlite3');
    const { CURRENT_SCHEMA_VERSION } = require('./src/database/migrations/migration-runner');
    probe = new BetterSqlite(filePath, { readonly: true, fileMustExist: true });
    const result = probe.pragma('integrity_check', { simple: true });
    if (result !== 'ok') return false;
    const version = Number(probe.pragma('user_version', { simple: true })) || 0;
    if (version > CURRENT_SCHEMA_VERSION) {
      console.error(`[Database Migration] Banco enviado tem schema v${version}, mais novo que o suportado (v${CURRENT_SCHEMA_VERSION}).`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[Database Migration] Falha ao verificar integridade de ${filePath}:`, e.message);
    return false;
  } finally {
    try { if (probe) probe.close(); } catch (e) {}
  }
}

// Troca automática do banco enviado para o volume (/data/financeiro_uploaded.db).
// Antes de sobrescrever: valida o arquivo enviado e guarda cópia datada do banco atual (+ wal/shm).
const uploadFile = '/data/financeiro_uploaded.db';
const targetFile = process.env.DATABASE_PATH || '/data/financeiro.db';
if (fs.existsSync(uploadFile)) {
  try {
    if (!isSqliteFileHealthy(uploadFile)) {
      const rejected = `${uploadFile}.rejected-${new Date().toISOString().replace(/[:.]/g, '-')}`;
      try { fs.renameSync(uploadFile, rejected); } catch (e) {}
      console.error(`[Database Migration] Banco enviado reprovado (integrity_check ou versão de schema). Troca cancelada (arquivo movido para ${rejected}).`);
    } else {
      console.log(`[Database Migration] Swapping uploaded database ${uploadFile} to ${targetFile}...`);
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupBase = `${targetFile}.pre-swap-${stamp}`;
      for (const suffix of ['', '-wal', '-shm']) {
        const src = targetFile + suffix;
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, backupBase + suffix);
        }
      }
      if (fs.existsSync(targetFile)) {
        console.log(`[Database Migration] Cópia de segurança do banco atual salva em ${backupBase}`);
      }
      fs.copyFileSync(uploadFile, targetFile);
      fs.unlinkSync(uploadFile);
      // WAL/SHM pertencem ao banco substituído
      for (const suffix of ['-wal', '-shm']) {
        fs.rmSync(targetFile + suffix, { force: true });
      }
      console.log(`[Database Migration] Database successfully updated from uploaded file!`);
    }
  } catch (e) {
    console.error(`[Database Migration] Error swapping database:`, e);
  }
}

const Database = require('./src/database/db');
const { createExpressApp } = require('./src/server/core');

// Instantiate Database in standalone mode
const db = new Database();
db.initialize();

const { app: expressApp } = createExpressApp(db);

const PORT = process.env.PORT || 3000;
expressApp.listen(PORT, '0.0.0.0', () => {
  console.log(`\n======================================================`);
  console.log(`[Standalone Server] Running on http://localhost:${PORT}`);
  console.log(`[Standalone Server] Ready for deployment on Fly.io / Cloud!`);
  console.log(`======================================================\n`);
});
