/**
 * src/database/migrations/001_legacy_schema_upgrades.js
 * Migração consolidada v1: evolução histórica de tabelas, índices de performance,
 * auditoria, sincronização inteligente, regra 50-30-20 e suporte a contas Voucher.
 */

function tryExec(db, sql) {
  try {
    db.exec(sql);
  } catch (e) {
    // Coluna ou estrutura já existente
  }
}

/** Default aceito por ALTER TABLE ADD COLUMN (literal constante). */
function isConstantDefault(dflt) {
  return /^('(?:[^']|'')*'|[-+]?\d+(\.\d+)?|NULL)$/i.test(String(dflt).trim());
}

/**
 * Recria `table` com o DDL `createSql` sem perder dados nem colunas:
 * 1. renomeia a tabela atual para <table>_old (o runner liga legacy_alter_table, então as FKs
 *    das demais tabelas continuam apontando para <table> e não para <table>_old);
 * 2. cria a nova tabela; colunas que existiam na antiga mas não no DDL novo (ex.: overdraft_limit,
 *    sync_id, asset_class) são adicionadas com o mesmo tipo/default constante;
 * 3. copia TODAS as colunas presentes nas duas tabelas (interseção via PRAGMA table_info);
 * 4. remove a antiga e recria os índices explícitos que ela possuía.
 * Qualquer erro é propagado (sem try/catch) para abortar a transação da migração.
 */
function rebuildTablePreservingColumns(db, table, createSql) {
  const oldTable = `${table}_old`;
  const leftover = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name = ?").get(oldTable);
  if (leftover) {
    throw new Error(`Tabela "${oldTable}" já existe (migração anterior incompleta); abortando para não perder dados.`);
  }

  const oldCols = db.prepare(`PRAGMA table_info(${table})`).all();
  const indexSql = db.prepare("SELECT sql FROM sqlite_master WHERE type='index' AND tbl_name = ? AND sql IS NOT NULL")
    .all(table)
    .map(r => r.sql);

  // Defesa extra caso up() seja chamado fora do runner
  const legacyAlterWasOn = db.pragma('legacy_alter_table', { simple: true }) === 1;
  if (!legacyAlterWasOn) db.pragma('legacy_alter_table = ON');
  try {
    db.exec(`ALTER TABLE ${table} RENAME TO ${oldTable}`);
  } finally {
    if (!legacyAlterWasOn) db.pragma('legacy_alter_table = OFF');
  }
  db.exec(createSql);

  const newColNames = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name));
  for (const col of oldCols) {
    if (newColNames.has(col.name)) continue;
    let def = `"${col.name}"${col.type ? ' ' + col.type : ''}`;
    if (col.dflt_value !== null && col.dflt_value !== undefined && isConstantDefault(col.dflt_value)) {
      def += ` DEFAULT ${col.dflt_value}`;
    }
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${def}`);
    newColNames.add(col.name);
  }

  const shared = oldCols.map(c => c.name).filter(n => newColNames.has(n)).map(n => `"${n}"`).join(', ');
  db.exec(`INSERT INTO ${table} (${shared}) SELECT ${shared} FROM ${oldTable}`);
  db.exec(`DROP TABLE ${oldTable}`);
  for (const sql of indexSql) {
    db.exec(sql);
  }
}

function up(db) {
  // 1–4. Colunas incrementais em accounts, transactions e recurring_items
  tryExec(db, "ALTER TABLE accounts ADD COLUMN bank TEXT DEFAULT 'outro'");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN recurring_item_id INTEGER REFERENCES recurring_items(id)");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN is_avulso INTEGER DEFAULT 0");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN payment_date TEXT");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN penalty_amount REAL DEFAULT 0");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN discount_amount REAL DEFAULT 0");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN competence_date TEXT DEFAULT NULL");
  tryExec(db, "ALTER TABLE recurring_items ADD COLUMN interest_rate REAL DEFAULT 0");
  tryExec(db, "ALTER TABLE recurring_items ADD COLUMN interest_type TEXT DEFAULT 'daily'");
  tryExec(db, "ALTER TABLE recurring_items ADD COLUMN penalty_fixed_rate REAL DEFAULT 0");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN interest_rate REAL DEFAULT 0");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN interest_type TEXT DEFAULT 'daily'");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN penalty_fixed_rate REAL DEFAULT 0");
  tryExec(db, "UPDATE accounts SET balance = 0 WHERE type = 'credit' AND balance != 0");

  // Faturas de cartão
  tryExec(db, `
    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      card_account_id INTEGER NOT NULL,
      payment_account_id INTEGER,
      month INTEGER NOT NULL,
      year INTEGER NOT NULL,
      due_date TEXT NOT NULL,
      amount REAL NOT NULL DEFAULT 0,
      penalty_amount REAL DEFAULT 0,
      discount_amount REAL DEFAULT 0,
      is_paid INTEGER DEFAULT 0,
      payment_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(card_account_id) REFERENCES accounts(id),
      FOREIGN KEY(payment_account_id) REFERENCES accounts(id),
      UNIQUE(card_account_id, month, year)
    );
  `);
  tryExec(db, "ALTER TABLE transactions ADD COLUMN invoice_id INTEGER REFERENCES invoices(id)");
  tryExec(db, "ALTER TABLE accounts ADD COLUMN agency TEXT");
  tryExec(db, "ALTER TABLE accounts ADD COLUMN account_number TEXT");

  // Segurança, LGPD e System Admin em users
  tryExec(db, "ALTER TABLE users ADD COLUMN recovery_question TEXT");
  tryExec(db, "ALTER TABLE users ADD COLUMN recovery_answer TEXT");
  tryExec(db, "ALTER TABLE users ADD COLUMN accepted_terms_timestamp TEXT");
  tryExec(db, "ALTER TABLE users ADD COLUMN accepted_terms_version INTEGER DEFAULT 0");
  tryExec(db, "ALTER TABLE users ADD COLUMN is_system_admin INTEGER DEFAULT 0");
  tryExec(db, "UPDATE users SET is_system_admin = 1 WHERE username = 'adm' OR profile_type = 1");

  // Renegociação de faturas
  tryExec(db, "ALTER TABLE invoices ADD COLUMN is_renegotiated INTEGER DEFAULT 0");
  tryExec(db, "ALTER TABLE invoices ADD COLUMN renegotiation_details TEXT");

  // Auditoria e Índices Estratégicos de Performance
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        family_id INTEGER,
        user_name TEXT,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id INTEGER,
        description TEXT,
        old_values TEXT,
        new_values TEXT,
        ip_address TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY(family_id) REFERENCES families(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_audit_logs_family ON audit_logs(family_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id, created_at);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

      CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(user_id, date);
      CREATE INDEX IF NOT EXISTS idx_transactions_account_date ON transactions(account_id, date);
      CREATE INDEX IF NOT EXISTS idx_transactions_recurring ON transactions(recurring_item_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_invoice ON transactions(invoice_id);
      CREATE INDEX IF NOT EXISTS idx_recurring_user_active ON recurring_items(user_id, is_active);
      CREATE INDEX IF NOT EXISTS idx_invoices_card_month_year ON invoices(card_account_id, month, year);
      CREATE INDEX IF NOT EXISTS idx_accounts_user_active ON accounts(user_id, is_active);
    `);
  } catch (e) {
    console.warn('Aviso ao criar índices e tabela de auditoria SQLite:', e);
  }

  // Colunas de Cloud Sync
  for (const tbl of ['transactions', 'recurring_items', 'accounts', 'categories']) {
    tryExec(db, `ALTER TABLE ${tbl} ADD COLUMN sync_id TEXT;`);
    tryExec(db, `ALTER TABLE ${tbl} ADD COLUMN updated_at TEXT;`);
    tryExec(db, `ALTER TABLE ${tbl} ADD COLUMN is_deleted INTEGER DEFAULT 0;`);
  }
  tryExec(db, "CREATE INDEX IF NOT EXISTS idx_transactions_sync_id ON transactions(sync_id);");
  tryExec(db, "CREATE INDEX IF NOT EXISTS idx_transactions_updated_at ON transactions(updated_at);");
  tryExec(db, "CREATE INDEX IF NOT EXISTS idx_recurring_sync_id ON recurring_items(sync_id);");

  tryExec(db, `
    UPDATE transactions SET updated_at = created_at WHERE updated_at IS NULL;
    UPDATE transactions SET is_deleted = 0 WHERE is_deleted IS NULL;
    UPDATE recurring_items SET updated_at = created_at WHERE updated_at IS NULL;
    UPDATE recurring_items SET is_deleted = 0 WHERE is_deleted IS NULL;
    UPDATE accounts SET updated_at = created_at WHERE updated_at IS NULL;
    UPDATE accounts SET is_deleted = 0 WHERE is_deleted IS NULL;
    UPDATE categories SET updated_at = created_at WHERE updated_at IS NULL;
    UPDATE categories SET is_deleted = 0 WHERE is_deleted IS NULL;
  `);

  // Regra 50-30-20, Metas CDI e Alocação Patrimonial
  tryExec(db, "ALTER TABLE categories ADD COLUMN budget_group TEXT DEFAULT 'essential'");
  tryExec(db, "ALTER TABLE goals ADD COLUMN yield_rate REAL DEFAULT 0");
  tryExec(db, "ALTER TABLE goals ADD COLUMN goal_type TEXT DEFAULT 'general'");
  tryExec(db, "ALTER TABLE accounts ADD COLUMN asset_class TEXT DEFAULT 'checking'");

  tryExec(db, `
    UPDATE categories SET budget_group = 'essential' WHERE name IN ('Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Educação', 'Serviços') AND (budget_group IS NULL OR budget_group = '');
    UPDATE categories SET budget_group = 'lifestyle' WHERE name IN ('Lazer', 'Vestuário', 'Assinaturas', 'Outros (Despesa)') AND (budget_group IS NULL OR budget_group = '');
    UPDATE categories SET budget_group = 'financial' WHERE name IN ('Investimentos', 'Poupança', 'Reserva', 'Metas') AND (budget_group IS NULL OR budget_group = '');

    UPDATE accounts SET asset_class = 'checking' WHERE type = 'checking' AND (asset_class IS NULL OR asset_class = '');
    UPDATE accounts SET asset_class = 'cash' WHERE type = 'wallet' AND (asset_class IS NULL OR asset_class = '');
    UPDATE accounts SET asset_class = 'cdb_di' WHERE type IN ('savings', 'investment') AND (asset_class IS NULL OR asset_class = '');
    UPDATE accounts SET asset_class = 'checking' WHERE type IN ('credit', 'voucher') AND (asset_class IS NULL OR asset_class = '');
  `);

  // Suporte ao tipo 'voucher' em accounts e reparo de FKs legadas.
  // Erros aqui NÃO são engolidos: o runner executa up() numa transação com
  // legacy_alter_table=ON / foreign_keys=OFF e não incrementa user_version se falhar.
  const accountSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='accounts'").get();
  if (accountSchema && accountSchema.sql && !accountSchema.sql.includes("'voucher'")) {
    rebuildTablePreservingColumns(db, 'accounts', `
      CREATE TABLE accounts (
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
      )
    `);
  }

  // Reparo de bancos que já passaram pela versão antiga desta migração (RENAME sem
  // legacy_alter_table reescreveu as FKs para "accounts_old").
  const recurringSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='recurring_items'").get();
  if (recurringSchema && recurringSchema.sql && recurringSchema.sql.includes('accounts_old')) {
    rebuildTablePreservingColumns(db, 'recurring_items', `
      CREATE TABLE recurring_items (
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
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(category_id) REFERENCES categories(id),
        FOREIGN KEY(account_id) REFERENCES accounts(id)
      )
    `);
  }

  const transactionsSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='transactions'").get();
  if (transactionsSchema && transactionsSchema.sql && transactionsSchema.sql.includes('accounts_old')) {
    rebuildTablePreservingColumns(db, 'transactions', `
      CREATE TABLE transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        account_id INTEGER NOT NULL,
        category_id INTEGER,
        type TEXT NOT NULL CHECK(type IN ('income','expense','transfer')),
        amount REAL NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        is_paid INTEGER DEFAULT 1,
        notes TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        recurring_item_id INTEGER,
        is_avulso INTEGER DEFAULT 0,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(account_id) REFERENCES accounts(id),
        FOREIGN KEY(category_id) REFERENCES categories(id),
        FOREIGN KEY(recurring_item_id) REFERENCES recurring_items(id)
      )
    `);
  }

  // Permissões de usuários e menus
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS user_permissions (
        user_id INTEGER PRIMARY KEY,
        can_view_all INTEGER DEFAULT 0,
        can_edit_all INTEGER DEFAULT 0,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    const users = db.prepare('SELECT id, username FROM users').all();
    const insertPerm = db.prepare('INSERT OR IGNORE INTO user_permissions (user_id, can_view_all, can_edit_all) VALUES (?, ?, ?)');
    for (const u of users) {
      insertPerm.run(u.id, u.username === 'adm' ? 1 : 0, u.username === 'adm' ? 1 : 0);
    }
  } catch (err) {}

  for (const col of ['allow_dashboard', 'allow_recurring', 'allow_accounts', 'allow_budget', 'allow_goals', 'allow_reports']) {
    tryExec(db, `ALTER TABLE user_permissions ADD COLUMN ${col} INTEGER DEFAULT 1`);
  }

  tryExec(db, "ALTER TABLE users ADD COLUMN avatar_image TEXT");
  tryExec(db, "ALTER TABLE recurring_items ADD COLUMN repeat_months INTEGER DEFAULT 0");
  tryExec(db, "ALTER TABLE recurring_items ADD COLUMN start_installment INTEGER DEFAULT 1");

  // Famílias e detalhes cadastrais de usuários
  tryExec(db, `
    CREATE TABLE IF NOT EXISTS families (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quota_users INTEGER DEFAULT 6,
      quota_accounts INTEGER DEFAULT 10,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
  tryExec(db, "ALTER TABLE users ADD COLUMN family_id INTEGER REFERENCES families(id) ON DELETE SET NULL");
  tryExec(db, "ALTER TABLE users ADD COLUMN profile_type INTEGER DEFAULT 2");

  try {
    const famCount = db.prepare("SELECT COUNT(*) as count FROM families").get().count;
    if (famCount === 0) {
      db.prepare("INSERT INTO families (name) VALUES ('Família Mestra')").run();
      db.prepare("UPDATE users SET family_id = 1").run();
      db.prepare("UPDATE users SET profile_type = 1 WHERE username = 'adm'").run();
      db.prepare("UPDATE users SET profile_type = 2 WHERE username != 'adm'").run();
    }
  } catch (err) {}

  for (const col of ['first_name', 'last_name', 'email', 'phone', 'cpf', 'birth_date']) {
    tryExec(db, `ALTER TABLE users ADD COLUMN ${col} TEXT`);
  }

  try {
    const users = db.prepare("SELECT id, name, first_name FROM users").all();
    for (const u of users) {
      if (!u.first_name && u.name) {
        const parts = u.name.trim().split(/\s+/);
        db.prepare("UPDATE users SET first_name = ?, last_name = ? WHERE id = ?")
          .run(parts[0], parts.slice(1).join(' ') || '', u.id);
      }
    }
  } catch (err) {}

  try {
    db.prepare("UPDATE users SET profile_type = 1 WHERE username = 'adm'").run();
    db.prepare("UPDATE users SET profile_type = 2 WHERE (profile_type IS NULL OR profile_type = 0) AND username != 'adm'").run();
  } catch (e) {}

  tryExec(db, "ALTER TABLE recurring_items ADD COLUMN position INTEGER DEFAULT 0");
  tryExec(db, "ALTER TABLE transactions ADD COLUMN position INTEGER DEFAULT 0");
  tryExec(db, "ALTER TABLE users ADD COLUMN position INTEGER DEFAULT 0");
  tryExec(db, "ALTER TABLE server_logs ADD COLUMN family_id INTEGER DEFAULT NULL");
  tryExec(db, "ALTER TABLE recurring_items ADD COLUMN competence_offset INTEGER DEFAULT 0");
}

module.exports = { version: 1, name: '001_legacy_schema_upgrades', up, rebuildTablePreservingColumns };
