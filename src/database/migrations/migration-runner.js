/**
 * src/database/migrations/migration-runner.js
 * Executor versionado de migrações SQLite baseado em PRAGMA user_version.
 */
const crypto = require('crypto');
const migration001 = require('./001_legacy_schema_upgrades');

const MIGRATIONS = [migration001];
const CURRENT_SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1].version;

function hasColumn(db, table, column) {
  try {
    return db.prepare(`PRAGMA table_info(${table})`).all().some(c => c.name === column);
  } catch (e) {
    return false;
  }
}

function addColumnIfMissing(db, table, column, definition) {
  const tableExists = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name = ?").get(table);
  if (!tableExists || hasColumn(db, table, column)) return false;
  db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`).run();
  return true;
}

function ensureExtendedColumnsAndSyncBackfill(db) {
  const extraAlterStmts = [
    'ALTER TABLE accounts ADD COLUMN overdraft_limit REAL DEFAULT 0',
    'ALTER TABLE accounts ADD COLUMN banricompras_limit REAL DEFAULT 0',
    'ALTER TABLE accounts ADD COLUMN credit_minuto_limit REAL DEFAULT 0',
    "ALTER TABLE transactions ADD COLUMN credit_product TEXT DEFAULT 'normal'",
    'ALTER TABLE transactions ADD COLUMN due_date TEXT',
    'ALTER TABLE transactions ADD COLUMN pix_code TEXT',
    'ALTER TABLE recurring_items ADD COLUMN pix_code TEXT',
    "ALTER TABLE accounts ADD COLUMN benefit_type TEXT DEFAULT 'va'",
    'ALTER TABLE accounts ADD COLUMN benefit_monthly_credit REAL DEFAULT 0',
    'ALTER TABLE accounts ADD COLUMN benefit_credit_day INTEGER DEFAULT 1',
    'ALTER TABLE accounts ADD COLUMN card_last_digits TEXT',
  ];
  for (const sql of extraAlterStmts) {
    try { db.prepare(sql).run(); } catch (e) {}
  }

  // Colunas de integridade do livro-caixa (idempotente via PRAGMA table_info):
  // - transfer_to_account_id: conta de destino de transferências (a linha única registra os dois lados)
  // - fitid: identificador único do lançamento no extrato OFX (evita reimportação duplicada)
  addColumnIfMissing(db, 'transactions', 'transfer_to_account_id', 'INTEGER');
  addColumnIfMissing(db, 'transactions', 'fitid', 'TEXT');
  try {
    db.prepare('CREATE INDEX IF NOT EXISTS idx_transactions_account_fitid ON transactions(account_id, fitid)').run();
  } catch (e) {}

  const syncTables = ['transactions', 'recurring_items', 'accounts', 'categories', 'budgets', 'goals'];
  for (const table of syncTables) {
    try { db.prepare(`ALTER TABLE ${table} ADD COLUMN sync_id TEXT`).run(); } catch (e) {}
    try { db.prepare(`ALTER TABLE ${table} ADD COLUMN updated_at TEXT`).run(); } catch (e) {}
    try { db.prepare(`ALTER TABLE ${table} ADD COLUMN is_deleted INTEGER DEFAULT 0`).run(); } catch (e) {}
    try { db.prepare(`CREATE INDEX IF NOT EXISTS idx_${table}_sync_id ON ${table}(sync_id)`).run(); } catch (e) {}
  }

  for (const table of syncTables) {
    try {
      db.prepare(`UPDATE ${table} SET updated_at = datetime('now') WHERE updated_at IS NULL`).run();
    } catch (e) {}
    try {
      const rowsWithoutSyncId = db.prepare(`SELECT id FROM ${table} WHERE sync_id IS NULL OR sync_id = ''`).all();
      if (rowsWithoutSyncId && rowsWithoutSyncId.length > 0) {
        const updateStmt = db.prepare(`UPDATE ${table} SET sync_id = ?, updated_at = datetime('now') WHERE id = ?`);
        db.transaction((rows) => {
          for (const r of rows) {
            updateStmt.run(crypto.randomUUID(), r.id);
          }
        })(rowsWithoutSyncId);
      }
    } catch (e) {}
  }

  // Smart Sync depende de updated_at/sync_id em TODA escrita, inclusive do CRUD local, que não
  // preenche essas colunas. Gatilhos idempotentes garantem isso sem tocar em cada INSERT/UPDATE:
  // - após INSERT: gera sync_id e updated_at (ISO UTC, mesmo formato do toISOString do cliente);
  // - após UPDATE que não mexeu em updated_at: carimba o horário da alteração.
  // A condição WHEN impede recursão (o UPDATE interno já altera updated_at).
  for (const table of syncTables) {
    try {
      db.exec(`
        CREATE TRIGGER IF NOT EXISTS trg_${table}_sync_insert AFTER INSERT ON ${table}
        WHEN NEW.sync_id IS NULL OR NEW.sync_id = '' OR NEW.updated_at IS NULL
        BEGIN
          UPDATE ${table} SET
            sync_id = COALESCE(NULLIF(NEW.sync_id, ''), lower(hex(randomblob(16)))),
            updated_at = COALESCE(NEW.updated_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
          WHERE id = NEW.id;
        END;
        CREATE TRIGGER IF NOT EXISTS trg_${table}_sync_update AFTER UPDATE ON ${table}
        WHEN NEW.updated_at IS OLD.updated_at
        BEGIN
          UPDATE ${table} SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = NEW.id;
        END;
      `);
    } catch (e) {
      console.warn(`[Sync] Não foi possível criar gatilhos de sincronização em ${table}:`, e.message);
    }
  }

  // Espaço reservado dos filhos e a ajuda deles com a casa
  addColumnIfMissing(db, 'user_permissions', 'private_space', 'INTEGER DEFAULT 0');
  addColumnIfMissing(db, 'goals', 'is_family', 'INTEGER DEFAULT 0');
  addColumnIfMissing(db, 'goal_deposits', 'user_id', 'INTEGER');
  addColumnIfMissing(db, 'user_permissions', 'show_house', 'INTEGER DEFAULT 1');
  addColumnIfMissing(db, 'user_permissions', 'house_amount', 'REAL DEFAULT 0');
  db.exec(`
    CREATE TABLE IF NOT EXISTS house_contributions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      family_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      kind TEXT NOT NULL,
      amount REAL NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      note TEXT,
      transaction_id INTEGER,
      created_tx INTEGER DEFAULT 0,
      family_tx_id INTEGER,
      bill_tx_id INTEGER,
      goal_id INTEGER,
      goal_deposit_id INTEGER,
      reviewed_by INTEGER,
      reviewed_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS house_outings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      family_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      people TEXT NOT NULL,
      guests INTEGER DEFAULT 0,
      items TEXT NOT NULL,
      total REAL NOT NULL,
      transaction_id INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_house_family ON house_contributions(family_id, status);
    CREATE INDEX IF NOT EXISTS idx_house_user ON house_contributions(user_id, date);
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS sync_conflicts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      family_id INTEGER NOT NULL,
      primary_tx_id INTEGER,
      duplicate_tx_id INTEGER,
      incoming_sync_id TEXT,
      similarity_score REAL DEFAULT 0,
      status TEXT DEFAULT 'pending',
      details JSON,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_sync_conflicts_family ON sync_conflicts(family_id, status);
    CREATE VIEW IF NOT EXISTS active_transactions AS
      SELECT * FROM transactions WHERE (is_deleted IS NULL OR is_deleted = 0);

    CREATE TABLE IF NOT EXISTS personal_loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      family_id INTEGER,
      direction TEXT NOT NULL CHECK(direction IN ('lent','borrowed')),
      person_name TEXT NOT NULL,
      description TEXT,
      amount REAL NOT NULL,
      settled_amount REAL DEFAULT 0,
      loan_date TEXT NOT NULL,
      due_date TEXT,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','settled')),
      settled_date TEXT,
      account_id INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(account_id) REFERENCES accounts(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_personal_loans_family ON personal_loans(family_id, status);
    CREATE INDEX IF NOT EXISTS idx_personal_loans_user ON personal_loans(user_id, status);

    CREATE TABLE IF NOT EXISTS event_budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      family_id INTEGER,
      name TEXT NOT NULL,
      icon TEXT DEFAULT '✈️',
      target_amount REAL NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_event_budgets_family ON event_budgets(family_id);

    CREATE TABLE IF NOT EXISTS event_budget_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_budget_id INTEGER NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      entry_date TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(event_budget_id) REFERENCES event_budgets(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_event_entries_budget ON event_budget_entries(event_budget_id);
  `);
}

/**
 * Executa cada migração pendente de forma atômica:
 * - foreign_keys OFF durante a execução (PRAGMA foreign_keys é ignorado dentro de transação,
 *   por isso é alterado antes do BEGIN) e restaurado ao final;
 * - legacy_alter_table ON para que "ALTER TABLE x RENAME" NÃO reescreva as FKs das outras
 *   tabelas apontando para "x_old" (comportamento do SQLite >= 3.26);
 * - up() + user_version dentro da MESMA transação: se algo falhar, nada é aplicado,
 *   a versão não é incrementada e o erro é propagado.
 */
function runMigrations(db) {
  let currentVersion = db.pragma('user_version', { simple: true });
  for (const migration of MIGRATIONS) {
    if (currentVersion >= migration.version) continue;

    const fkWasOn = db.pragma('foreign_keys', { simple: true }) === 1;
    const legacyAlterWasOn = db.pragma('legacy_alter_table', { simple: true }) === 1;
    if (fkWasOn) db.pragma('foreign_keys = OFF');
    if (!legacyAlterWasOn) db.pragma('legacy_alter_table = ON');
    try {
      db.transaction(() => {
        migration.up(db);
        const fkViolations = db.pragma('foreign_key_check');
        if (fkViolations.length > 0) {
          console.warn(`[Migração ${migration.name}] ${fkViolations.length} referência(s) órfã(s) pré-existente(s) detectada(s).`);
        }
        db.pragma(`user_version = ${migration.version}`);
      })();
    } catch (err) {
      console.error(`[Migração ${migration.name}] falhou; user_version mantido em ${currentVersion}.`, err);
      throw err;
    } finally {
      if (!legacyAlterWasOn) db.pragma('legacy_alter_table = OFF');
      if (fkWasOn) db.pragma('foreign_keys = ON');
    }
    currentVersion = migration.version;
  }
}

module.exports = {
  CURRENT_SCHEMA_VERSION,
  MIGRATIONS,
  runMigrations,
  ensureExtendedColumnsAndSyncBackfill,
  hasColumn,
  addColumnIfMissing,
};
