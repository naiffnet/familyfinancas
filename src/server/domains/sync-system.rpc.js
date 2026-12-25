/**
 * src/server/domains/sync-system.rpc.js
 * Rotas RPC de Servidor, Auditoria, Backups, Exportação Excel/CSV/JSON, Importador OFX e Sincronização.
 */
const os = require('os');
const QRCode = require('qrcode');
const { isSameFamilyUser, isSystemAdminSession, isHostedServer } = require('../security');
const { exportFinancialWorkbook } = require('../../domains/exports/excel-exporter');
const {
  testBackupIntegrityPayload,
  exportDatabaseBackup,
  restoreDatabaseBackup,
  exportCsvPayload,
  exportJsonPayload,
} = require('../../domains/backup/backup-manager');

// Marcador (Symbol, não forjável via JSON/IPC) para filtragem estrita por família no audit:getLogs.
const STRICT_FAMILY = Symbol('strictFamily');

/**
 * Força o familyId do payload a ser o da sessão autenticada.
 * Nunca confiar em familyId enviado pelo cliente (evita leitura/escrita entre famílias).
 */
function scopeToSessionFamily(session, args) {
  const [first, ...rest] = args;
  const payload = (first && typeof first === 'object') ? { ...first } : {};
  payload.familyId = session.familyId;
  return [payload, ...rest];
}

const hasFamily = (session) => !!(session && session.familyId);
const hasFamilyOrAdmin = (session) => isSystemAdminSession(session) || hasFamily(session);

module.exports = function createSyncSystemRpc(db) {
  // Busca de duplicados: userId e accountId são opcionais, mas se vierem precisam ser da família.
  const canSearchDuplicates = (session, d) => {
    if (!hasFamily(session)) return false;
    if (!d) return true;
    if (d.userId !== undefined && d.userId !== null && d.userId !== ''
      && !isSameFamilyUser(db, d.userId, session.familyId)) return false;
    return !d.accountId || db.checkAccountFamily(d.accountId, session.familyId);
  };

  // Mesclar ou descartar um par exige que os dois lançamentos sejam da família.
  const pairInFamily = (session, d) => db.checkTransactionFamily(d.primaryTxId, session.familyId)
    && db.checkTransactionFamily(d.duplicateTxId, session.familyId);
  // mergeBatch aceita também os nomes antigos dos campos
  const normalizePair = (p) => ({
    primaryTxId: p.primaryTxId || p.tx1_id || p.tx1Id,
    duplicateTxId: p.duplicateTxId || p.tx2_id || p.tx2Id,
  });

  return {
    'server:getInfo': {
      access: 'public',
      handler: async () => {
        const port = Number(process.env.PORT) || 3000;
        // Na nuvem não há Wi-Fi de casa: os endereços seriam os internos do servidor
        const interfaces = isHostedServer() ? {} : os.networkInterfaces();
        const ips = [];
        for (const ifaceList of Object.values(interfaces)) {
          for (const iface of ifaceList || []) {
            if (iface.family === 'IPv4' && !iface.internal) {
              ips.push(iface.address);
            }
          }
        }
        let qrCode = null;
        if (ips.length > 0) {
          try {
            qrCode = await QRCode.toDataURL(`http://${ips[0]}:${port}/app.html`);
          } catch (e) {}
        }
        let lanEnabled = process.env.LAN_ENABLED === '1';
        try {
          const row = db.db.prepare("SELECT value FROM app_meta WHERE key = 'lan_enabled'").get();
          if (row) lanEnabled = row.value === '1';
        } catch (_) {}
        return { ips, port, qrCode, lanEnabled };
      },
    },
    'server:setLanEnabled': {
      access: 'custom',
      // No computador da família o responsável decide; na nuvem a opção vale para todos
      canAccess: (session) => isSystemAdminSession(session) || (session.profileType === 2 && !isHostedServer()),
      handler: ({ enabled } = {}) => {
        const val = enabled ? '1' : '0';
        db.db.prepare("CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT)").run();
        db.db.prepare("INSERT INTO app_meta (key, value) VALUES ('lan_enabled', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(val);
        return { success: true, lanEnabled: val === '1' };
      },
    },
    'server:getLogs': {
      // Logs globais contêm eventos de todas as famílias: somente administrador do sistema.
      access: 'system-admin',
      handler: () => db.getServerLogs(),
    },
    'server:getMetrics': {
      access: 'system-admin',
      handler: () => db.getSystemMetrics(),
    },
    'logs:getByFamily': {
      access: 'custom',
      canAccess: (session, id) => isSystemAdminSession(session) || (session.profileType === 2 && !!id && Number(id) === Number(session.familyId)),
      handler: (id) => db.getFamilyLogs(id),
    },
    'audit:getLogs': {
      access: 'custom',
      canAccess: hasFamilyOrAdmin,
      // Não-admins: familyId sempre vem da sessão e o resultado é filtrado estritamente pela
      // família (queryAuditLogs também inclui registros com family_id NULL, que são globais).
      scopeArgs: (session, args) => {
        if (isSystemAdminSession(session)) return args;
        const [payload, ...rest] = scopeToSessionFamily(session, args);
        payload.familyId = session.familyId || -1;
        payload[STRICT_FAMILY] = true;
        // Só o responsável vê o histórico da família; os demais, apenas o próprio
        if (session.profileType !== 2) payload.userId = session.userId;
        return [payload, ...rest];
      },
      handler: (d) => {
        const filters = d || {};
        // O filtro estrito vai para o SQL (antes do LIMIT); o filtro em JS abaixo fica como defesa extra.
        const logs = db.getAuditLogs({ ...filters, strictFamily: !!filters[STRICT_FAMILY] });
        if (filters[STRICT_FAMILY]) {
          return Array.isArray(logs) ? logs.filter(l => Number(l.family_id) === Number(filters.familyId)) : [];
        }
        return logs;
      },
    },
    'backup:testIntegrity': {
      access: 'system-admin',
      handler: (d) => testBackupIntegrityPayload(db, d),
    },
    'backup:exportExcel': {
      access: 'payload-user-strict',
      handler: (params) => exportFinancialWorkbook(db, params),
    },
    'backup:exportJson': {
      access: 'payload-user-strict',
      handler: (params) => exportJsonPayload(db, params),
    },
    'backup:exportCsv': {
      access: 'payload-user-strict',
      handler: (params) => exportCsvPayload(db, params),
    },
    'backup:export': {
      access: 'system-admin',
      handler: () => exportDatabaseBackup(db),
    },
    'backup:restore': {
      access: 'system-admin',
      handler: (params) => restoreDatabaseBackup(db, params),
    },
    'importer:parseOfx': {
      access: 'authenticated',
      handler: ({ ofxString }) => db.parseOfxStatement(ofxString),
    },
    'importer:parseCsv': {
      access: 'authenticated',
      handler: ({ csvString }) => db.parseCsvStatement(csvString),
    },
    'importer:importBatch': {
      access: 'custom',
      canAccess: (session, d) => !!d && isSameFamilyUser(db, d.userId, session.familyId)
        && (!d.accountId || db.checkAccountFamily(d.accountId, session.familyId)),
      handler: (d) => db.importBankTransactions(d),
    },
    'sync:getStatus': {
      access: 'custom',
      canAccess: hasFamily,
      scopeArgs: scopeToSessionFamily,
      handler: (d) => db.getSyncStatus(d),
    },
    'sync:pushPull': {
      access: 'custom',
      canAccess: (session, d) => hasFamily(session) && isSameFamilyUser(db, d && d.userId, session.familyId),
      scopeArgs: scopeToSessionFamily,
      handler: (d) => db.syncPushPull(d),
    },
    'sync:findDuplicates': {
      access: 'custom',
      canAccess: canSearchDuplicates,
      scopeArgs: scopeToSessionFamily,
      handler: (d) => db.findPotentialDuplicates(d),
    },
    'sync:checkCandidate': {
      access: 'custom',
      canAccess: canSearchDuplicates,
      scopeArgs: scopeToSessionFamily,
      handler: (d) => db.checkDuplicateCandidate(d),
    },
    'sync:mergeTransactions': {
      access: 'custom',
      canAccess: pairInFamily,
      handler: (d) => db.mergeDuplicateTransactions(d),
    },
    'sync:mergeBatch': {
      access: 'custom',
      canAccess: (session, d) => {
        if (!d || !Array.isArray(d.pairs)) return true;
        return d.pairs.every(p => !!p && pairInFamily(session, normalizePair(p)));
      },
      handler: (d) => db.mergeBatchTransactions(d),
    },
    'sync:dismissDuplicate': {
      access: 'custom',
      canAccess: (session, d) => {
        if (!d) return false;
        if (d.conflictId) return db.checkSyncConflictFamily(d.conflictId, session.familyId);
        return !!d.primaryTxId && !!d.duplicateTxId && pairInFamily(session, d);
      },
      handler: (d) => db.dismissDuplicateConflict(d),
    },
    'sync:getHistory': {
      access: 'custom',
      canAccess: hasFamily,
      scopeArgs: scopeToSessionFamily,
      handler: (d) => db.getDeduplicationHistory(d),
    },
  };
};
