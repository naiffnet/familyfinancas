/**
 * src/database/services/system-diagnostics.js
 * Auditoria estruturada, verificação de integridade de backups SQLite e métricas operacionais.
 */
const fs = require('fs');
const Database = require('better-sqlite3');

const CORE_TABLES = ['users', 'accounts', 'transactions', 'recurring_items', 'categories', 'invoices', 'families'];
const METRIC_TABLES = ['users', 'accounts', 'transactions', 'recurring_items', 'categories', 'invoices', 'audit_logs', 'families'];

const serializeValue = (value) => (typeof value === 'object' && value !== null ? JSON.stringify(value) : (value || null));

function parseValue(text) {
  if (!text) return null;
  try { return JSON.parse(text); } catch (e) { return text; }
}

/** Quantidade de linhas, ou null se a tabela não existir ou não puder ser lida. */
function countRows(db, table) {
  try {
    return db.prepare(`SELECT COUNT(*) as c FROM ${table}`).get().c;
  } catch (e) {
    return null;
  }
}

const fileSize = (filePath) => (fs.existsSync(filePath) ? fs.statSync(filePath).size : 0);
const formatMb = (bytes, decimals) => `${(bytes / 1024 / 1024).toFixed(decimals)} MB`;

function logAuditRecord(db, { userId, familyId = null, userName = null, action, entityType, entityId = null, description = '', oldValues = null, newValues = null, ipAddress = null }) {
  try {
    if (!db) return;
    if (!userName && userId) {
      try {
        const u = db.prepare('SELECT name, family_id FROM users WHERE id = ?').get(userId);
        if (u) {
          userName = u.name;
          if (!familyId) familyId = u.family_id;
        }
      } catch (e) {}
    }

    db.prepare(`
      INSERT INTO audit_logs (user_id, family_id, user_name, action, entity_type, entity_id, description, old_values, new_values, ip_address, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).run(
      userId || null,
      familyId || null,
      userName || 'Sistema',
      action,
      entityType,
      entityId || null,
      description || '',
      serializeValue(oldValues),
      serializeValue(newValues),
      ipAddress || null
    );
  } catch (err) {
    console.warn('[Audit Log] Falha ao registrar log de auditoria:', err.message);
  }
}

function queryAuditLogs(db, { familyId = null, userId = null, entityType = null, limit = 100, offset = 0, strictFamily = false, visibleSql = '' } = {}) {
  try {
    let query = `SELECT l.* FROM audit_logs l WHERE 1=1${visibleSql}`;
    const params = [];

    if (familyId) {
      // strictFamily (não-admins): só a própria família, filtrado no SQL ANTES do LIMIT,
      // para que a paginação não venha curta. Admin vê também os registros globais (NULL).
      query += strictFamily ? ' AND family_id = ?' : ' AND (family_id = ? OR family_id IS NULL)';
      params.push(familyId);
    }
    if (userId) {
      query += ' AND user_id = ?';
      params.push(userId);
    }
    if (entityType) {
      query += ' AND entity_type = ?';
      params.push(entityType);
    }

    query += ' ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit) || 100, parseInt(offset) || 0);

    return db.prepare(query).all(...params).map(row => ({
      ...row,
      old_values: parseValue(row.old_values),
      new_values: parseValue(row.new_values),
    }));
  } catch (err) {
    console.error('[Audit Log] Erro ao buscar logs de auditoria:', err);
    return [];
  }
}

function verifyBackupIntegrity(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return { success: false, error: 'Arquivo de backup não encontrado para teste.' };
  }

  let tempDb = null;
  try {
    const sizeBytes = fs.statSync(filePath).size;
    tempDb = new Database(filePath, { readonly: true, fileMustExist: true });

    const check = tempDb.pragma('integrity_check');
    const isIntegrityOk = check.length === 1 && check[0].integrity_check === 'ok';

    const tableCounts = {};
    const missingTables = [];
    for (const table of CORE_TABLES) {
      const count = countRows(tempDb, table);
      if (count === null) missingTables.push(table);
      else tableCounts[table] = count;
    }

    return {
      success: true,
      isClean: isIntegrityOk && missingTables.length === 0,
      integrityResult: isIntegrityOk ? 'OK' : 'CORRUPTED',
      sizeBytes,
      sizeFormatted: `${(sizeBytes / 1024).toFixed(1)} KB`,
      tableCounts,
      missingTables,
      testedAt: new Date().toISOString()
    };
  } catch (err) {
    return {
      success: false,
      error: `Falha no teste de integridade: ${err.message}`
    };
  } finally {
    try { if (tempDb) tempDb.close(); } catch (e) {}
  }
}

function collectSystemMetrics(db, dbPath) {
  try {
    const dbSizeBytes = dbPath ? fileSize(dbPath) : 0;
    const walSizeBytes = dbPath ? fileSize(dbPath + '-wal') : 0;
    const shmSizeBytes = dbPath ? fileSize(dbPath + '-shm') : 0;
    const totalSizeBytes = dbSizeBytes + walSizeBytes + shmSizeBytes;

    const mem = process.memoryUsage();
    const tableCounts = Object.fromEntries(METRIC_TABLES.map(table => [table, countRows(db, table) || 0]));

    return {
      success: true,
      sqlite: {
        dbPath,
        dbSizeBytes,
        walSizeBytes,
        shmSizeBytes,
        totalSizeBytes,
        totalFormatted: formatMb(totalSizeBytes, 2),
        journalMode: db.pragma('journal_mode', { simple: true }),
        foreignKeys: db.pragma('foreign_keys', { simple: true }) === 1
      },
      tableCounts,
      process: {
        uptimeSeconds: Math.floor(process.uptime()),
        memoryRssMb: formatMb(mem.rss, 1),
        memoryHeapUsedMb: formatMb(mem.heapUsed, 1),
        nodeVersion: process.version
      },
      timestamp: new Date().toISOString()
    };
  } catch (err) {
    console.error('[Diagnóstico] Falha ao coletar métricas do sistema:', err);
    return { success: false, error: 'Não foi possível coletar as métricas do sistema.' };
  }
}

module.exports = {
  logAuditRecord,
  queryAuditLogs,
  verifyBackupIntegrity,
  collectSystemMetrics,
};
