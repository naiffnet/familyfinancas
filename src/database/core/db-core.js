/**
 * src/database/core/db-core.js
 * Conexão SQLite, tabelas base, sessões e a sequência de inicialização (migrations, reparos,
 * seeds, recorrências e backup diário). Dinheiro e datas ficam em helpers/ e são reexportados aqui.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Database = require('better-sqlite3');
const SessionRepository = require('./session-repo');
const { performAutoDailyBackup } = require('./autoBackup');
const { currentActor } = require('./actor-context');
const { roundMoney } = require('../helpers/money');
const { hidePrivateSql } = require('../helpers/queries');
const {
  getCardBillingCycle,
  toLocalDateString,
  toLocalDateTimeString,
  lastDayOfMonth,
} = require('../helpers/dates');
const {
  CURRENT_SCHEMA_VERSION,
  runMigrations,
  ensureExtendedColumnsAndSyncBackfill,
} = require('../migrations/migration-runner');
const { seedDefaultData, repairLegacyShiftedPayments } = require('../seeds/default-seed');
const { generateMonthlyRecurrences } = require('../services/recurring-generator');
const {
  logAuditRecord,
  queryAuditLogs,
  verifyBackupIntegrity,
  collectSystemMetrics,
} = require('../services/system-diagnostics');

let app;
try {
  app = require('electron').app;
  if (app) {
    app.setName('financeiro-familiar');
  }
} catch (e) {
  // Execução fora do Electron GUI
}

class DbCore {
  constructor(dbPath) {
    if (dbPath) {
      this.dbPath = dbPath;
    } else if (process.env.DATABASE_PATH) {
      this.dbPath = process.env.DATABASE_PATH;
    } else {
      let userDataPath = '';
      try {
        if (app && app.getPath) userDataPath = app.getPath('userData');
      } catch (e) {}
      if (!userDataPath && process.env.APPDATA) {
        userDataPath = path.join(process.env.APPDATA, 'financeiro-familiar');
      }
      this.dbPath = userDataPath
        ? path.join(userDataPath, 'financeiro.db')
        : path.join(__dirname, '..', '..', '..', 'financeiro.db');
    }
    this.db = null;
    this.sessionRepo = null;
  }

  initialize() {
    try {
      const dir = path.dirname(this.dbPath);
      if (dir && !fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    } catch (e) {}

    this.db = new Database(this.dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('busy_timeout = 5000');
    this.db.pragma('synchronous = NORMAL');
    this.db.pragma('foreign_keys = ON');

    this.sessionRepo = new SessionRepository(this.db);
    this.sessionRepo.ensureTable();

    this.createTables();
    runMigrations(this.db);
    repairLegacyShiftedPayments(this.db);
    seedDefaultData(this.db);
    this.protectStoredPersonalData();
    this.cleanDuplicateCategories();
    this.generateMonthlyRecurrences();
    performAutoDailyBackup(this.db, this.dbPath);
    // Servidor ligado direto: sem isto a cópia só sairia ao reiniciar, e as antigas nunca seriam trocadas
    if (!this._backupTimer) {
      this._backupTimer = setInterval(() => performAutoDailyBackup(this.db, this.dbPath), 6 * 60 * 60 * 1000);
      this._backupTimer.unref();
    }
  }

  createSession(user) {
    const token = crypto.randomBytes(32).toString('hex');
    this.sessionRepo.saveSession(token, user);
    return token;
  }

  getSession(token) {
    return this.sessionRepo.getSession(token);
  }

  deleteSession(token) {
    return this.sessionRepo.deleteSession(token);
  }

  createTables() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS families (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        quota_users INTEGER DEFAULT 6,
        quota_accounts INTEGER DEFAULT 10,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        first_name TEXT,
        last_name TEXT,
        email TEXT,
        phone TEXT,
        cpf TEXT,
        birth_date TEXT,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        avatar_color TEXT DEFAULT '#10b981',
        avatar_image TEXT,
        family_id INTEGER REFERENCES families(id) ON DELETE SET NULL,
        profile_type INTEGER DEFAULT 2,
        recovery_question TEXT,
        recovery_answer TEXT,
        accepted_terms_timestamp TEXT,
        accepted_terms_version INTEGER DEFAULT 0,
        is_system_admin INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS app_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        UNIQUE(user_id, key),
        FOREIGN KEY(user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('checking','savings','wallet','credit','investment','voucher')),
        bank TEXT DEFAULT 'outro',
        balance REAL DEFAULT 0,
        color TEXT DEFAULT '#10b981',
        credit_limit REAL,
        closing_day INTEGER,
        due_day INTEGER,
        agency TEXT,
        account_number TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income','expense','both')),
        color TEXT DEFAULT '#10b981',
        icon TEXT DEFAULT '📦',
        is_default INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS recurring_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income','expense')),
        amount REAL NOT NULL,
        category_id INTEGER,
        account_id INTEGER,
        due_day INTEGER NOT NULL DEFAULT 1,
        is_active INTEGER DEFAULT 1,
        is_priority INTEGER DEFAULT 0,
        icon TEXT DEFAULT '📋',
        color TEXT DEFAULT '#10b981',
        notes TEXT,
        repeat_months INTEGER DEFAULT 0,
        start_installment INTEGER DEFAULT 1,
        competence_offset INTEGER DEFAULT 0,
        interest_rate REAL DEFAULT 0,
        interest_type TEXT DEFAULT 'daily',
        penalty_fixed_rate REAL DEFAULT 0,
        position INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(category_id) REFERENCES categories(id),
        FOREIGN KEY(account_id) REFERENCES accounts(id)
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        account_id INTEGER NOT NULL,
        category_id INTEGER,
        recurring_item_id INTEGER,
        type TEXT NOT NULL CHECK(type IN ('income','expense','transfer')),
        amount REAL NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        payment_date TEXT,
        penalty_amount REAL DEFAULT 0,
        discount_amount REAL DEFAULT 0,
        interest_rate REAL DEFAULT 0,
        interest_type TEXT DEFAULT 'daily',
        penalty_fixed_rate REAL DEFAULT 0,
        is_paid INTEGER DEFAULT 1,
        is_avulso INTEGER DEFAULT 0,
        notes TEXT,
        position INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(account_id) REFERENCES accounts(id),
        FOREIGN KEY(category_id) REFERENCES categories(id),
        FOREIGN KEY(recurring_item_id) REFERENCES recurring_items(id)
      );

      CREATE TABLE IF NOT EXISTS budgets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        category_id INTEGER NOT NULL,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        amount REAL NOT NULL,
        UNIQUE(user_id, category_id, month, year),
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(category_id) REFERENCES categories(id)
      );

      CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        target_amount REAL NOT NULL,
        current_amount REAL DEFAULT 0,
        deadline TEXT,
        color TEXT DEFAULT '#10b981',
        icon TEXT DEFAULT '🎯',
        is_completed INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS goal_deposits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goal_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        note TEXT,
        date TEXT DEFAULT (date('now')),
        FOREIGN KEY(goal_id) REFERENCES goals(id)
      );

      CREATE TABLE IF NOT EXISTS user_permissions (
        user_id INTEGER PRIMARY KEY,
        can_view_all INTEGER DEFAULT 0,
        can_edit_all INTEGER DEFAULT 0,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      -- Metadados internos do app (marcas de reparos/rotinas que devem rodar uma única vez)
      CREATE TABLE IF NOT EXISTS app_meta (
        key TEXT PRIMARY KEY,
        value TEXT
      );

      CREATE TABLE IF NOT EXISTS server_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);
    ensureExtendedColumnsAndSyncBackfill(this.db);
  }

  generateMonthlyRecurrences(month, year) {
    generateMonthlyRecurrences(this.db, month, year);
  }

  /** Dentro de um pedido, quem assina o registro é a pessoa da sessão, nunca o id que veio nele. */
  logAudit(payload) {
    const actor = currentActor();
    if (!actor) {
      logAuditRecord(this.db, payload);
      return;
    }
    const target = payload.userId && this.db.prepare('SELECT family_id FROM users WHERE id = ?').get(payload.userId);
    logAuditRecord(this.db, {
      ...payload,
      userId: actor.userId,
      userName: null,
      familyId: payload.familyId || (target ? target.family_id : actor.familyId),
      ipAddress: actor.ip,
    });
  }

  getAuditLogs(filters = {}) {
    return queryAuditLogs(this.db, { ...filters, visibleSql: hidePrivateSql('l', filters.userId) });
  }

  testBackupIntegrity(filePath) {
    return verifyBackupIntegrity(filePath);
  }

  getSystemMetrics() {
    return collectSystemMetrics(this.db, this.dbPath);
  }
}

module.exports = {
  DbCore,
  getCardBillingCycle,
  roundMoney,
  toLocalDateString,
  toLocalDateTimeString,
  lastDayOfMonth,
  CURRENT_SCHEMA_VERSION,
};
