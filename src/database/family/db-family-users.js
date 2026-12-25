/**
 * src/database/family/db-family-users.js
 * Login, cadastro, recuperação de senha, usuários, permissões, configurações, famílias e logs.
 * As checagens de posse ficam em db-ownership.js e as exportações em db-exports.js; as duas
 * entram por composição no final deste arquivo.
 */
const bcrypt = require('bcryptjs');
const { encryptField, decryptField, isBase64 } = require('../core/crypto-utils');
const withOwnership = require('./db-ownership');
const withExports = require('./db-exports');

// Custo do bcrypt para novos hashes (hashes antigos com custo 10 continuam válidos no compare).
const BCRYPT_COST = 12;
const MIN_PASSWORD_LENGTH = 8;
const USERNAME_REGEX = /^[a-z0-9_.-]+$/;
const USERNAME_ERROR = 'O nome de usuário deve conter apenas letras minúsculas, números, pontos, traços ou underscores';
// Mensagens genéricas: não revelam se o usuário existe (evita enumeração de contas).
const GENERIC_LOGIN_ERROR = 'Usuário ou senha inválidos';
const GENERIC_RECOVERY_ERROR = 'Não foi possível recuperar a senha deste usuário. Verifique os dados ou procure o responsável da família.';
const GENERIC_RESET_ERROR = 'Usuário ou resposta de segurança inválidos';
const AVATAR_COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];

// Colunas de user_permissions e o valor assumido quando não há registro (ou a coluna está nula).
const DEFAULT_PERMISSIONS = {
  can_view_all: 0,
  can_edit_all: 0,
  allow_dashboard: 1,
  allow_recurring: 1,
  allow_accounts: 1,
  allow_budget: 1,
  allow_goals: 1,
  allow_reports: 1
};
const PERMISSION_COLUMNS = Object.keys(DEFAULT_PERMISSIONS);

// Hash fictício para equalizar o tempo de resposta quando o usuário não existe.
let dummyHash = null;
function getDummyHash() {
  if (!dummyHash) dummyHash = bcrypt.hashSync('dummy-password-timing-guard', BCRYPT_COST);
  return dummyHash;
}

/** Retorna mensagem de erro se a senha for inválida, ou null se estiver ok. */
function validatePassword(password) {
  if (typeof password !== 'string' || password.length === 0) return 'Informe uma senha.';
  if (password.length < MIN_PASSWORD_LENGTH) return `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  if (password.length > 256) return 'A senha é longa demais.';
  return null;
}

/** A resposta secreta é comparada sem diferenciar maiúsculas nem espaços nas pontas. */
function hashRecoveryAnswer(answer) {
  return (typeof answer === 'string' && answer.trim())
    ? bcrypt.hashSync(answer.trim().toLowerCase(), BCRYPT_COST)
    : null;
}

function sanitizeQuota(value, fallback) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** "Ana Maria Silva" -> ['Ana', 'Maria Silva'] */
function splitName(fullName) {
  const [first, ...rest] = fullName.trim().split(/\s+/);
  return [first, rest.join(' ')];
}

/** Decifra CPF, e-mail e telefone na própria linha. */
function decryptPii(user) {
  for (const field of ['cpf', 'email', 'phone']) {
    if (user[field]) user[field] = decryptField(user[field]);
  }
  return user;
}

const withFamilyUsers = (Base) => class extends Base {
  // ── AUTENTICAÇÃO ──────────────────────────────────────────────
  /** Revoga as sessões ativas do usuário; uma falha aqui não desfaz a operação que a pediu. */
  revokeUserSessions(userId) {
    try {
      return this.sessionRepo.deleteUserSessions(userId);
    } catch (err) {
      console.error('Erro ao revogar sessões do usuário:', err);
      return 0;
    }
  }

  login(username, password) {
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
      return { success: false, error: GENERIC_LOGIN_ERROR };
    }
    const user = this.db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    const valid = bcrypt.compareSync(password, user ? user.password_hash : getDummyHash());
    if (!user || !valid) return { success: false, error: GENERIC_LOGIN_ERROR };
    // Migração transparente: se o hash antigo tiver custo inferior a BCRYPT_COST (ex.: 10), re-hash para 12.
    try {
      if (bcrypt.getRounds(user.password_hash) < BCRYPT_COST) {
        const upgradedHash = bcrypt.hashSync(password, BCRYPT_COST);
        this.db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(upgradedHash, user.id);
      }
    } catch (_) {}
    const { password_hash, ...safeUser } = user;
    decryptPii(safeUser);
    this.logEvent('auth:login', `Usuário ${username} fez login.`, user.family_id);
    return { success: true, user: safeUser };
  }

  /** Aceita um objeto com os dados (uso normal) ou os argumentos posicionais antigos. */
  register(name, username, password, familyName = null, familyId = null, quota_users = 6, quota_accounts = 10) {
    const data = (name && typeof name === 'object')
      ? name
      : { name, username, password, familyName, familyId, quota_users, quota_accounts };

    // Quotas só são consideradas quando informadas explicitamente; o canal RPC público
    // (auth:register) remove esses campos a menos que o chamador seja administrador do sistema.
    const {
      name: finalName,
      username: finalUsername,
      password: finalPassword,
      familyName: requestedFamilyName = null,
      familyId: requestedFamilyId = null,
      quota_users: rawQuotaUsers,
      quota_accounts: rawQuotaAccounts,
      first_name = null,
      last_name = null,
      email = null,
      phone = null,
      cpf = null,
      birth_date = null,
      recovery_question = null,
      recovery_answer = null,
      accepted_terms_timestamp = null,
      accepted_terms_version = 0
    } = data;

    if (typeof finalUsername !== 'string' || !USERNAME_REGEX.test(finalUsername)) {
      return { success: false, error: USERNAME_ERROR };
    }

    const passwordError = validatePassword(finalPassword);
    if (passwordError) return { success: false, error: passwordError };

    const existing = this.db.prepare('SELECT id FROM users WHERE username = ?').get(finalUsername);
    if (existing) return { success: false, error: 'Usuário já existe' };

    const hash = bcrypt.hashSync(finalPassword, BCRYPT_COST);
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const profileType = requestedFamilyId ? 3 : 2; // Se adicionado à família, padrão Primogênito (3), senão Responsável (2)

    let nameToSave = finalName;
    if (!nameToSave && first_name) {
      nameToSave = `${first_name} ${last_name || ''}`.trim();
    }
    let firstNameToSave = first_name;
    let lastNameToSave = last_name;
    if (!firstNameToSave && nameToSave) {
      [firstNameToSave, lastNameToSave] = splitName(nameToSave);
    }

    let finalFamilyId = requestedFamilyId;
    let newFamilyName = '';
    if (!finalFamilyId) {
      try {
        newFamilyName = requestedFamilyName && requestedFamilyName.trim() !== ''
          ? `${requestedFamilyName.trim()}_${nameToSave}`
          : `Família ${nameToSave}`;
        finalFamilyId = this.db.prepare("INSERT INTO families (name, quota_users, quota_accounts) VALUES (?, ?, ?)").run(
          newFamilyName,
          sanitizeQuota(rawQuotaUsers, 6),
          sanitizeQuota(rawQuotaAccounts, 10)
        ).lastInsertRowid;
      } catch (err) {
        console.error('Error creating family during registration:', err);
        return { success: false, error: 'Erro ao criar família' };
      }
    } else {
      const fam = this.db.prepare("SELECT quota_users FROM families WHERE id = ?").get(finalFamilyId);
      if (fam) {
        const currentUsers = this.db.prepare("SELECT COUNT(*) as count FROM users WHERE family_id = ?").get(finalFamilyId).count;
        if (currentUsers >= fam.quota_users) {
          return { success: false, error: `Quota de perfis excedida para esta família (Máximo: ${fam.quota_users}). Fale com o administrador!` };
        }
      }
    }

    const userId = this.db.prepare(`
      INSERT INTO users (name, first_name, last_name, email, phone, cpf, birth_date, username, password_hash, avatar_color, family_id, profile_type, recovery_question, recovery_answer, accepted_terms_timestamp, accepted_terms_version)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      nameToSave, firstNameToSave, lastNameToSave,
      encryptField(email), encryptField(phone), encryptField(cpf),
      birth_date, finalUsername, hash, color, finalFamilyId, profileType,
      recovery_question, hashRecoveryAnswer(recovery_answer),
      accepted_terms_timestamp, accepted_terms_version
    ).lastInsertRowid;

    this.db.prepare(`INSERT OR IGNORE INTO app_settings (user_id, key, value) VALUES (?, 'alert_days_before', '3')`).run(userId);

    // Responsável (tipo 2) recebe tudo (1). Filhos começam com 0 em administração e 1 nos menus
    const canAll = profileType === 2 ? 1 : 0;
    this.db.prepare(`
      INSERT OR IGNORE INTO user_permissions (
        user_id, can_view_all, can_edit_all,
        allow_dashboard, allow_recurring, allow_accounts, allow_budget, allow_goals, allow_reports
      ) VALUES (?, ?, ?, 1, 1, 1, 1, 1, 1)
    `).run(userId, canAll, canAll);

    if (requestedFamilyName || !requestedFamilyId) {
      this.logEvent('auth:register', `Nova família criada: ${newFamilyName} com o usuário ${finalUsername}.`, finalFamilyId);
    } else {
      this.logEvent('auth:register', `Novo membro ${finalUsername} adicionado à família ID ${finalFamilyId}.`, finalFamilyId);
    }

    return { success: true, userId };
  }

  getRecoveryQuestion(username) {
    try {
      if (typeof username !== 'string' || !username) return { success: false, error: GENERIC_RECOVERY_ERROR };
      const user = this.db.prepare('SELECT recovery_question, recovery_answer FROM users WHERE username = ?').get(username);
      // Mesma resposta para usuário inexistente e sem pergunta cadastrada (evita enumeração).
      if (!user || !user.recovery_question || !user.recovery_answer) return { success: false, error: GENERIC_RECOVERY_ERROR };
      return { success: true, question: user.recovery_question };
    } catch (err) {
      console.error(err);
      return { success: false, error: GENERIC_RECOVERY_ERROR };
    }
  }

  resetPasswordWithAnswer(username, answer, newPassword) {
    try {
      if (typeof username !== 'string' || typeof answer !== 'string' || !username || !answer.trim()) {
        return { success: false, error: GENERIC_RESET_ERROR };
      }
      const passwordError = validatePassword(newPassword);
      if (passwordError) return { success: false, error: passwordError };

      const user = this.db.prepare('SELECT id, recovery_answer FROM users WHERE username = ?').get(username);
      const storedHash = user && user.recovery_answer;
      const isMatch = bcrypt.compareSync(answer.trim().toLowerCase(), storedHash || getDummyHash());
      if (!storedHash || !isMatch) return { success: false, error: GENERIC_RESET_ERROR };

      const newHash = bcrypt.hashSync(newPassword, BCRYPT_COST);
      this.db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
      // Senha redefinida: derruba todas as sessões existentes do usuário.
      this.revokeUserSessions(user.id);
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: GENERIC_RESET_ERROR };
    }
  }

  // ── USUÁRIOS ──────────────────────────────────────────────────
  /** Aceita { familyId } ou o id direto; sem família, lista os usuários de todas. */
  getUsers(filters = {}) {
    const familyId = filters && typeof filters === 'object' ? filters.familyId : filters;
    return this.db.prepare(`
      SELECT id, name, first_name, last_name, email, phone, cpf, birth_date, username, avatar_color, avatar_image, family_id, profile_type, position, is_system_admin
      FROM users
      ${familyId ? 'WHERE family_id = ?' : ''}
      ORDER BY family_id ASC, position ASC, id ASC
    `).all(...(familyId ? [familyId] : [])).map(decryptPii);
  }

  /** Só o CPF sai decifrado; e-mail e telefone continuam cifrados. */
  getUserById(id) {
    const cleanId = (typeof id === 'object' && id !== null) ? (id.id || id.userId || id.user_id) : id;
    if (!cleanId) return null;
    const user = this.db.prepare('SELECT id, name, first_name, last_name, email, phone, cpf, birth_date, username, avatar_color, avatar_image, family_id, profile_type, is_system_admin FROM users WHERE id = ?').get(cleanId);
    if (user && user.cpf) {
      user.cpf = decryptField(user.cpf);
    }
    return user;
  }

  /** Campos ausentes (undefined) mantêm o valor atual; vazios apagam o dado. */
  updateUser(data) {
    const { id, name, username, password, avatar_image, profile_type, first_name, last_name, email, phone, cpf, birth_date, recovery_question, recovery_answer } = data;

    if (!USERNAME_REGEX.test(username)) {
      return { success: false, error: USERNAME_ERROR };
    }

    const existing = this.db.prepare('SELECT id FROM users WHERE username = ? AND id != ?').get(username, id);
    if (existing) {
      return { success: false, error: 'Nome de usuário já está em uso' };
    }

    const current = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    const orCurrent = (value, column, fallback = null) => {
      if (value !== undefined) return value;
      return current ? current[column] : fallback;
    };
    const encryptedOrCurrent = (value, column) => orCurrent(value === undefined ? undefined : encryptField(value), column);

    // O administrador principal (adm) nunca perde o perfil 1.
    const finalProfileType = current && current.username === 'adm' ? 1 : orCurrent(profile_type, 'profile_type', 2);

    let nameToSave = name;
    let firstNameToSave = first_name;
    let lastNameToSave = last_name;
    if (first_name !== undefined || last_name !== undefined) {
      const fullName = `${orCurrent(first_name, 'first_name') || ''} ${orCurrent(last_name, 'last_name') || ''}`.trim();
      nameToSave = fullName || name || (current ? current.name : '');
    } else if (name) {
      [firstNameToSave, lastNameToSave] = splitName(name);
    }

    try {
      if (password !== undefined && password !== null && typeof password !== 'string') {
        return { success: false, error: 'Senha inválida.' };
      }
      const changingPassword = typeof password === 'string' && password.trim() !== '';
      if (changingPassword) {
        const passwordError = validatePassword(password);
        if (passwordError) return { success: false, error: passwordError };
      }

      let cpfToSave = encryptedOrCurrent(cpf, 'cpf') || null;
      // CPF antigo gravado em texto puro: aproveita a edição para cifrar.
      if (cpf === undefined && cpfToSave && (!isBase64(cpfToSave) || cpfToSave.length < 28)) {
        cpfToSave = encryptField(cpfToSave);
      }

      this.db.prepare(`
        UPDATE users
        SET name = ?, first_name = ?, last_name = ?, email = ?, phone = ?, cpf = ?, birth_date = ?, username = ?, password_hash = COALESCE(?, password_hash), avatar_image = ?, profile_type = ?, recovery_question = ?, recovery_answer = ?
        WHERE id = ?
      `).run(
        nameToSave,
        orCurrent(firstNameToSave, 'first_name'),
        orCurrent(lastNameToSave, 'last_name'),
        encryptedOrCurrent(email, 'email'),
        encryptedOrCurrent(phone, 'phone'),
        cpfToSave,
        orCurrent(birth_date, 'birth_date'),
        username,
        changingPassword ? bcrypt.hashSync(password, BCRYPT_COST) : null,
        orCurrent(avatar_image, 'avatar_image'),
        finalProfileType,
        orCurrent(recovery_question, 'recovery_question'),
        orCurrent(recovery_answer === undefined ? undefined : hashRecoveryAnswer(recovery_answer), 'recovery_answer'),
        id
      );

      // Troca de senha ou de perfil exige novo login em todos os aparelhos.
      const profileChanged = current && Number(current.profile_type) !== Number(finalProfileType);
      if (changingPassword || profileChanged) {
        this.revokeUserSessions(id);
      }
      return { success: true };
    } catch (err) {
      console.error('Error updating user:', err);
      return { success: false, error: 'Erro ao atualizar usuário.' };
    }
  }

  updateUserPositions(positions) {
    try {
      const stmt = this.db.prepare('UPDATE users SET position = ? WHERE id = ?');
      this.db.transaction(() => {
        for (const item of positions) stmt.run(item.position, item.id);
      })();
      return { success: true };
    } catch (err) {
      console.error('Error updating user positions:', err);
      return { success: false, error: 'Não foi possível salvar a ordem dos membros.' };
    }
  }

  /**
   * Remove TODOS os dados dependentes de um usuário respeitando as FKs (foreign_keys=ON).
   * Deve ser chamado dentro de uma transação. Ordem:
   *  - depósitos de metas -> metas -> orçamentos (do usuário ou de categorias dele)
   *  - referências de outros membros a categorias/recorrências/faturas/contas do usuário são
   *    anuladas (colunas opcionais) ou removidas (transações lançadas em contas do usuário)
   *  - transações -> faturas -> recorrências -> contas -> categorias -> permissões/config/sessões -> usuário
   *  audit_logs.user_id é ON DELETE SET NULL; sync_conflicts não referencia usuários.
   */
  _purgeUserData(userId) {
    const run = (sql, ...params) => this.db.prepare(sql).run(...params);
    const userAccounts = 'SELECT id FROM accounts WHERE user_id = ?';
    const userCategories = 'SELECT id FROM categories WHERE user_id = ?';
    const userRecurring = 'SELECT id FROM recurring_items WHERE user_id = ?';
    const userInvoices = `SELECT id FROM invoices WHERE card_account_id IN (${userAccounts})`;

    // Contas compartilhadas: se outro membro lançou numa conta deste usuário, a conta passa para
    // o responsável da família (ou outro membro) em vez de ser apagada junto com os lançamentos
    // alheios. A eliminação atinge os dados do titular, não os dos demais membros.
    const heir = this.db.prepare(`
      SELECT id FROM users
      WHERE family_id = (SELECT family_id FROM users WHERE id = ?) AND id != ?
      ORDER BY CASE profile_type WHEN 2 THEN 0 WHEN 1 THEN 1 ELSE 2 END, id
      LIMIT 1
    `).get(userId, userId);
    if (heir) {
      run(`
        UPDATE accounts SET user_id = ?
        WHERE user_id = ? AND id IN (
          SELECT account_id FROM transactions WHERE user_id != ? AND account_id IS NOT NULL
          UNION
          SELECT transfer_to_account_id FROM transactions WHERE user_id != ? AND transfer_to_account_id IS NOT NULL
          UNION
          SELECT account_id FROM recurring_items WHERE user_id != ? AND account_id IS NOT NULL
        )
      `, heir.id, userId, userId, userId, userId);
    }

    // Metas
    run(`DELETE FROM goal_deposits WHERE goal_id IN (SELECT id FROM goals WHERE user_id = ?)`, userId);
    run('DELETE FROM goals WHERE user_id = ?', userId);

    // Orçamentos (category_id é NOT NULL: orçamentos de categorias do usuário são removidos)
    run(`DELETE FROM budgets WHERE user_id = ? OR category_id IN (${userCategories})`, userId, userId);

    // Transações: do usuário ou lançadas em contas que continuam dele (account_id é NOT NULL).
    // Contas com lançamentos de outros membros já foram transferidas acima.
    run(`DELETE FROM transactions WHERE user_id = ? OR account_id IN (${userAccounts})`, userId, userId);
    // Transferências de outros membros para contas que serão apagadas ficam sem destino
    // (efeito neutro, como transferências legadas) em vez de apontar para conta inexistente.
    run(`UPDATE transactions SET transfer_to_account_id = NULL WHERE transfer_to_account_id IN (${userAccounts})`, userId);
    // Referências opcionais de transações de outros membros
    run(`UPDATE transactions SET category_id = NULL WHERE category_id IN (${userCategories})`, userId);
    run(`UPDATE transactions SET recurring_item_id = NULL WHERE recurring_item_id IN (${userRecurring})`, userId);

    // Faturas
    run(`UPDATE transactions SET invoice_id = NULL WHERE invoice_id IN (${userInvoices})`, userId);
    run(`DELETE FROM invoices WHERE card_account_id IN (${userAccounts})`, userId);
    run(`UPDATE invoices SET payment_account_id = NULL WHERE payment_account_id IN (${userAccounts})`, userId);

    // Recorrências do usuário e referências de recorrências de outros membros
    run('DELETE FROM recurring_items WHERE user_id = ?', userId);
    run(`UPDATE recurring_items SET account_id = NULL WHERE account_id IN (${userAccounts})`, userId);
    run(`UPDATE recurring_items SET category_id = NULL WHERE category_id IN (${userCategories})`, userId);

    for (const table of ['accounts', 'categories', 'user_permissions', 'app_settings', 'sessions']) {
      run(`DELETE FROM ${table} WHERE user_id = ?`, userId);
    }
    run('DELETE FROM users WHERE id = ?', userId);
  }

  deleteUser(userId, failureMessage = 'Erro ao excluir usuário.') {
    const user = this.db.prepare('SELECT username FROM users WHERE id = ?').get(userId);
    if (user && user.username === 'adm') {
      return { success: false, error: 'O usuário administrador principal (adm) não pode ser excluído.' };
    }

    try {
      this.db.transaction(() => this._purgeUserData(userId))();
      return { success: true };
    } catch (err) {
      console.error('Error deleting user:', err);
      return { success: false, error: failureMessage };
    }
  }

  /** Exclusão da própria conta (direito de eliminação — LGPD art. 18, VI). */
  deleteUserAccount(userId) {
    if (!this.db.prepare('SELECT 1 FROM users WHERE id = ?').get(userId)) {
      return { success: false, error: 'Usuário não encontrado' };
    }
    return this.deleteUser(userId, 'Erro ao excluir a conta.');
  }

  // ── PERMISSÕES ────────────────────────────────────────────────
  getUserPermissions(userId) {
    if (typeof userId === 'object' && userId !== null) {
      userId = userId.userId || userId.id;
    }
    const saved = userId && this.db.prepare('SELECT * FROM user_permissions WHERE user_id = ?').get(userId);
    const perms = { ...DEFAULT_PERMISSIONS };
    if (saved) {
      for (const column of PERMISSION_COLUMNS) perms[column] = saved[column] ?? perms[column];
    }
    return perms;
  }

  updateUserPermissions(data) {
    this.db.prepare(`
      INSERT INTO user_permissions (user_id, ${PERMISSION_COLUMNS.join(', ')})
      VALUES (?, ${PERMISSION_COLUMNS.map(() => '?').join(', ')})
      ON CONFLICT(user_id) DO UPDATE SET ${PERMISSION_COLUMNS.map((c) => `${c} = excluded.${c}`).join(', ')}
    `).run(data.targetUserId, ...PERMISSION_COLUMNS.map((c) => data[c]));
    return { success: true };
  }

  // ── CONFIGURAÇÕES ─────────────────────────────────────────────
  getSettings(userId) {
    const rows = this.db.prepare('SELECT key, value FROM app_settings WHERE user_id = ?').all(userId);
    const settings = { alert_days_before: 3 };
    rows.forEach(r => { settings[r.key] = isNaN(r.value) ? r.value : Number(r.value); });
    return settings;
  }

  setSetting(userId, key, value) {
    this.db.prepare(`INSERT INTO app_settings (user_id, key, value) VALUES (?, ?, ?) ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value`).run(userId, key, String(value));
    return { success: true };
  }

  // ── LOGS DO SERVIDOR ──────────────────────────────────────────
  logEvent(eventType, message, familyId = null) {
    try {
      this.db.prepare("INSERT INTO server_logs (event_type, message, family_id) VALUES (?, ?, ?)").run(eventType, message, familyId);
    } catch (err) {
      console.error('Error logging event:', err);
    }
  }

  getServerLogs() {
    return this.db.prepare("SELECT * FROM server_logs ORDER BY created_at DESC LIMIT 100").all();
  }

  getFamilyLogs(familyId) {
    return this.db.prepare("SELECT * FROM server_logs WHERE family_id = ? ORDER BY created_at DESC LIMIT 100").all(familyId);
  }

  // ── FAMÍLIAS ──────────────────────────────────────────────────
  getFamilies() {
    return this.db.prepare(`
      SELECT f.*,
             (SELECT COUNT(*) FROM users u WHERE u.family_id = f.id) as user_count,
             (SELECT COUNT(*) FROM accounts a JOIN users u ON a.user_id = u.id WHERE u.family_id = f.id) as account_count,
             (SELECT COUNT(*) FROM transactions t JOIN users u ON t.user_id = u.id WHERE u.family_id = f.id) as transaction_count,
             (SELECT COALESCE(SUM(t.amount), 0) FROM transactions t JOIN users u ON t.user_id = u.id WHERE u.family_id = f.id AND t.type='expense') as total_expense
      FROM families f
      ORDER BY f.created_at DESC
    `).all();
  }

  /** Aceita só o nome (quotas padrão) ou { name, quota_users, quota_accounts }. */
  createFamily(data) {
    const { name, quota_users, quota_accounts } = typeof data === 'string' ? { name: data } : data;
    const quotaUsers = quota_users || 6;
    const quotaAccounts = quota_accounts || 10;
    const id = this.db.prepare("INSERT INTO families (name, quota_users, quota_accounts) VALUES (?, ?, ?)").run(name, quotaUsers, quotaAccounts).lastInsertRowid;
    this.logEvent('family:create', `Família ${name} foi criada com quotas de ${quotaUsers} membros e ${quotaAccounts} contas.`, id);
    return { success: true, id };
  }

  deleteFamily(id) {
    try {
      const fam = this.db.prepare("SELECT name FROM families WHERE id = ?").get(id);
      const famName = fam ? fam.name : `ID ${id}`;

      this.db.transaction(() => {
        const users = this.db.prepare("SELECT id FROM users WHERE family_id = ?").all(id);
        for (const u of users) this._purgeUserData(u.id);
        this.db.prepare("DELETE FROM families WHERE id = ?").run(id);
      })();
      this.logEvent('family:delete', `Família ${famName} e todos os seus dados foram excluídos.`, id);
      return { success: true };
    } catch (err) {
      console.error('Error deleting family:', err);
      return { success: false, error: 'Não foi possível excluir a família.' };
    }
  }

  updateFamily(data) {
    const { id, name, quota_users, quota_accounts } = data;
    try {
      this.db.prepare(`
        UPDATE families
        SET name = ?, quota_users = ?, quota_accounts = ?
        WHERE id = ?
      `).run(name, quota_users, quota_accounts, id);
      this.logEvent('family:update', `Família ${name} (ID ${id}) teve suas quotas atualizadas.`, id);
      return { success: true };
    } catch (err) {
      console.error('Error updating family:', err);
      return { success: false, error: 'Não foi possível atualizar a família.' };
    }
  }

  /**
   * Canal público: informa apenas se já existe família com esse nome (ou "nome_Responsável").
   * Curingas do LIKE (% e _) digitados pelo usuário são escapados; não expõe id nem nome do responsável.
   */
  checkFamilyName(name) {
    try {
      if (typeof name !== 'string') return { exists: false };
      const searchName = name.trim();
      if (!searchName) return { exists: false };
      const escaped = searchName.replace(/[\\%_]/g, (c) => `\\${c}`);
      const row = this.db.prepare(`
        SELECT 1
        FROM families f
        WHERE LOWER(f.name) = LOWER(?) OR LOWER(f.name) LIKE (LOWER(?) || '\\_%') ESCAPE '\\'
        LIMIT 1
      `).get(searchName, escaped);
      return { exists: !!row };
    } catch (err) {
      console.error('Error checking family name:', err);
      return { exists: false };
    }
  }

  backup(destPath) { return this.db.backup(destPath); }
};

module.exports = (Base) => withExports(withOwnership(withFamilyUsers(Base)));
