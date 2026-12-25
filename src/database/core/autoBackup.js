/**
 * AUTO BACKUP MANAGER
 * Cria snapshots diários automáticos do banco SQLite e mantém os 7 mais recentes.
 */

const fs = require('fs');
const path = require('path');
const { toLocalDateString } = require('../helpers/dates');

function performAutoDailyBackup(dbInstance, dbPath) {
  if (process.env.NODE_ENV === 'test') return;
  if (!dbInstance || !dbInstance.open || !dbPath || !fs.existsSync(dbPath)) return;

  try {
    const baseDir = path.dirname(dbPath);
    const backupDir = path.join(baseDir, 'backups_auto');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Data LOCAL (toISOString() trocaria o nome do arquivo para o dia seguinte após 21h no Brasil)
    const targetFile = path.join(backupDir, `financeiro_auto_${toLocalDateString()}.db`);

    // Só um backup por dia
    if (!fs.existsSync(targetFile)) {
      dbInstance.backup(targetFile)
        .then(() => {
          console.log(`[AutoBackup] Snapshot diário criado com sucesso: ${targetFile}`);
          // Mantém os 7 snapshots mais recentes
          rotateOldBackups(backupDir, 7);
        })
        .catch(err => {
          console.error('[AutoBackup] Erro ao criar backup automático:', err.message);
        });
    }
  } catch (err) {
    console.error('[AutoBackup] Falha no processo de backup:', err.message);
  }
}

/**
 * Mantém sempre os `keep` snapshots mais recentes, qualquer que seja a idade deles.
 * Não usa a idade do arquivo: após semanas sem abrir o app, todos estariam "vencidos"
 * e a rotação apagaria o histórico inteiro, deixando só a cópia de hoje.
 */
function rotateOldBackups(backupDir, keep = 7) {
  try {
    const snapshots = fs.readdirSync(backupDir)
      .filter(file => /^financeiro_auto_\d{4}-\d{2}-\d{2}\.db$/.test(file))
      .sort() // a data ISO no nome ordena do mais antigo para o mais novo
      .reverse();

    for (const file of snapshots.slice(keep)) {
      fs.unlinkSync(path.join(backupDir, file));
      console.log(`[AutoBackup] Backup antigo removido (mantidos os ${keep} mais recentes): ${file}`);
    }
  } catch (e) {
    console.error('[AutoBackup] Erro na rotação de backups:', e.message);
  }
}

module.exports = { performAutoDailyBackup, rotateOldBackups };
