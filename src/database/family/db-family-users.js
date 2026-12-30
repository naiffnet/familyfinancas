/**
 * src/database/family/db-family-users.js
 * Login, cadastro, recuperação de senha, usuários, permissões, configurações, famílias e logs.
 * As checagens de posse ficam em db-ownership.js e as exportações em db-exports.js; as duas
 * entram por composição no final deste arquivo.
 */
const crypto = require('crypto');
const {
  DUMMY_PASSWORD_HASH,
  hashPassword,
  hashPasswordSync,
  verifyPasswordHash,
  needsPasswordUpgrade,
} = require('../core/password-hasher');
const { encryptField, decryptField, isBase64 } = require('../core/crypto-utils');
const withOwnership = require('./db-ownership');
const withExports = require('./db-exports');
const withHouse = require('./db-house');
const { currentActor } = require('../core/actor-context');
const { hidePrivateSql } = require('../helpers/queries');

const MIN_PASSWORD_LENGTH = 8;
const USERNAME_REGEX = /^[a-z0-9_.-]+$/;
const USERNAME_ERROR = 'O nome de usuário deve conter apenas letras minúsculas, números, pontos, traços ou underscores';
// Mensagens genéricas: não revelam se o usuário existe (evita enumeração de contas).
const GENERIC_LOGIN_ERROR = 'Usuário ou senha inválidos';
const GENERIC_RECOVERY_ERROR = 'Não foi possível recuperar a senha deste usuário. Verifique os dados ou procure o responsável da família.';
const GENERIC_RESET_ERROR = 'Usuário ou resposta inválidos. Se não lembrar, peça ao responsável da família para trocar sua senha.';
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
  allow_reports: 1,
  // Espaço reservado (só para filhos) e o que o filho vê da casa: 0 nada, 1 só o resumo, 2 cada gasto
  private_space: 0,
  show_house: 1
};
const permissionValue = (column, value) => (column === 'show_house'
  ? Math.min(2, Math.max(0, Math.trunc(Number(value)) || 0))
  : (Number(value) ? 1 : 0));
const PERMISSION_COLUMNS = Object.keys(DEFAULT_PERMISSIONS);

// Hash fictício (nenhuma senha casa com ele) para o tempo de resposta ser igual quando o usuário não existe.
const DUMMY_HASH = DUMMY_PASSWORD_HASH;

// Versão dos Termos e da Política (lgpd-theme-init.js). Ao aumentar, todos aceitam de novo ao entrar.
const TERMS_VERSION = 2;

// Campos pessoais cifrados no banco
const ENCRYPTED_FIELDS = ['cpf', 'email', 'phone', 'birth_date', 'recovery_question'];

// Perguntas oferecidas na tela. Para um usuário inexistente devolvemos uma delas, sempre a mesma,
// para que a tela de recuperação não revele quem tem conta.
const RECOVERY_QUESTIONS = [
  'Qual o nome de solteira da sua mãe?',
  'Qual o nome do seu primeiro animal de estimação?',
  'Em qual cidade você nasceu?',
  'Qual o nome da sua primeira escola?',
  'Qual o modelo do seu primeiro carro?'
];
const decoyQuestion = (username) => {
  const digest = crypto.createHmac('sha256', process.env.DATA_ENCRYPTION_KEY || 'dev').update(username).digest();
  return RECOVERY_QUESTIONS[digest[0] % RECOVERY_QUESTIONS.length];
};

// Hashes já calculados por registerWithConsent, para register() não travar o servidor calculando-os.
const HASHES = Symbol('hashes');

/** Retorna mensagem de erro se a senha for inválida, ou null se estiver ok. */
function validatePassword(password) {
  if (typeof password !== 'string' || password.length === 0) return 'Informe uma senha.';
  if (password.length < MIN_PASSWORD_LENGTH) return `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  if (password.length > 256) return 'A senha é longa demais.';
  return null;
}

/** A resposta secreta é comparada sem diferenciar maiúsculas nem espaços nas pontas. */
const normalizeAnswer = (answer) => (typeof answer === 'string' ? answer.trim().toLowerCase() : '');

function sanitizeQuota(value, fallback) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** "Ana Maria Silva" -> ['Ana', 'Maria Silva'] */
function splitName(fullName) {
  const [first, ...rest] = fullName.trim().split(/\s+/);
  return [first, rest.join(' ')];
}

/** Decifra os dados pessoais na própria linha. */
function decryptPii(user) {
  for (const field of ENCRYPTED_FIELDS) {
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

  /** Revoga todas as outras sessões do usuário, mantendo apenas o aparelho atual (se houver token). */
  revokeOtherUserSessions(userId, currentToken) {
    try {
      const revoked = this.sessionRepo.deleteOtherUserSessions(userId, currentToken);
      return { success: true, revoked };
    } catch (err) {
      console.error('Erro ao revogar outras sessões do usuário:', err);
      return { success: false, revoked: 0 };
    }
  }

  /** A senha confere? Executa scrypt assíncrono nativo (com fallback para bcrypt legado). */
  async verifyPassword(userId, password) {
    const user = this.db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId);
    return !!user && typeof password === 'string' && password.length <= 256
      && verifyPasswordHash(password, user.password_hash);
  }

  async login(username, password) {
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
      return { success: false, error: GENERIC_LOGIN_ERROR };
    }
    const user = this.db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    const valid = await verifyPasswordHash(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !valid) return { success: false, error: GENERIC_LOGIN_ERROR };
    // Migração transparente: hashes bcrypt legados são atualizados para scrypt nativo no login.
    try {
      if (needsPasswordUpgrade(user.password_hash)) {
        const upgradedHash = await hashPassword(password);
        this.db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(upgradedHash, user.id);
      }
    } catch (_) {}
    const { password_hash, recovery_answer, ...safeUser } = user;
    decryptPii(safeUser);
    safeUser.terms_pending = !(user.accepted_terms_version >= TERMS_VERSION);
    this.logEvent('auth:login', `Usuário ${username} fez login.`, user.family_id);
    return { success: true, user: safeUser };
  }

  acceptTerms(userId) {
    const acceptedAt = new Date().toISOString();
    this.db.prepare('UPDATE users SET accepted_terms_timestamp = ?, accepted_terms_version = ? WHERE id = ?')
      .run(acceptedAt, TERMS_VERSION, userId);
    this.logAudit({ userId, action: 'TERMS_ACCEPT', entityType: 'user', entityId: userId, description: `Aceitou os Termos de Uso e a Política de Privacidade (versão ${TERMS_VERSION})` });
    return { success: true, accepted_terms_timestamp: acceptedAt, accepted_terms_version: TERMS_VERSION };
  }

  /**
   * Cadastro vindo de fora (tela ou rede). Quem cria a própria conta precisa aceitar os termos;
   * quem cadastra outra pessoa declara ter autorização dela (ou ser responsável legal, se menor).
   * Data e versão do aceite são do servidor, nunca as enviadas no pedido.
   */
  async registerWithConsent(data) {
    const consent = data.familyId ? data.guardian_consent : data.accepted_terms;
    if (consent !== true) {
      return {
        success: false,
        error: data.familyId
          ? 'Confirme que você tem autorização para cadastrar esta pessoa.'
          : 'É preciso aceitar os Termos de Uso e a Política de Privacidade.'
      };
    }
    const passwordError = validatePassword(data.password);
    if (passwordError) return { success: false, error: passwordError };

    const answer = normalizeAnswer(data.recovery_answer);
    const hashes = {
      password: await hashPassword(data.password),
      answer: answer ? await hashPassword(answer) : null,
    };
    const result = this.register({
      ...data,
      // Quem é cadastrado por outra pessoa ainda aceita por si ao entrar (terms_pending)
      accepted_terms_timestamp: data.familyId ? null : new Date().toISOString(),
      accepted_terms_version: data.familyId ? 0 : TERMS_VERSION,
      [HASHES]: hashes,
    });
    if (result.success && data.familyId) {
      this.logAudit({ userId: result.userId, action: 'MEMBER_CONSENT', entityType: 'user', entityId: result.userId, description: 'Cadastrou uma pessoa da família declarando ter a autorização dela ou ser seu responsável legal' });
    }
    return result;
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

    const answer = normalizeAnswer(recovery_answer);
    const { password: hash, answer: answerHash } = data[HASHES] || {
      password: hashPasswordSync(finalPassword),
      answer: answer ? hashPasswordSync(answer) : null,
    };
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const profileType = requestedFamilyId ? 3 : 2; // Se adicionado à família, padrão Primogênito (3), senão Responsável (2)

    let nameToSave = finalName;
    if (!nameToSave && first_name) {
      nameToSave = `${first_name} ${last_name || ''}`.trim();
    }
    if (typeof nameToSave !== 'string' || !nameToSave.trim()) return { success: false, error: 'Informe o nome.' };
    let firstNameToSave = first_name;
    let lastNameToSave = last_name;
    if (!firstNameToSave) {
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
      encryptField(birth_date), finalUsername, hash, color, finalFamilyId, profileType,
      encryptField(recovery_question), answerHash,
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
      // Usuário inexistente ou sem pergunta recebe uma pergunta qualquer: a resposta nunca vai conferir.
      const hasQuestion = user && user.recovery_question && user.recovery_answer;
      return { success: true, question: hasQuestion ? decryptField(user.recovery_question) : decoyQuestion(username) };
    } catch (err) {
      console.error(err);
      return { success: false, error: GENERIC_RECOVERY_ERROR };
    }
  }

  async resetPasswordWithAnswer(username, answer, newPassword) {
    try {
      if (typeof username !== 'string' || typeof answer !== 'string' || !username || !answer.trim()) {
        return { success: false, error: GENERIC_RESET_ERROR };
      }
      const passwordError = validatePassword(newPassword);
      if (passwordError) return { success: false, error: passwordError };

      const user = this.db.prepare('SELECT id, recovery_answer FROM users WHERE username = ?').get(username);
      const storedHash = user && user.recovery_answer;
      const isMatch = await verifyPasswordHash(normalizeAnswer(answer), storedHash || DUMMY_HASH);
      if (!storedHash || !isMatch) return { success: false, error: GENERIC_RESET_ERROR };

      const newHash = await hashPassword(newPassword);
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

  /** Só o CPF e a data de nascimento saem decifrados; e-mail e telefone continuam cifrados. */
  getUserById(id) {
    const cleanId = (typeof id === 'object' && id !== null) ? (id.id || id.userId || id.user_id) : id;
    if (!cleanId) return null;
    const user = this.db.prepare('SELECT id, name, first_name, last_name, email, phone, cpf, birth_date, username, avatar_color, avatar_image, family_id, profile_type, is_system_admin FROM users WHERE id = ?').get(cleanId);
    if (user) {
      if (user.cpf) user.cpf = decryptField(user.cpf);
      if (user.birth_date) user.birth_date = decryptField(user.birth_date);
    }
    return user;
  }

  /** Campos ausentes (undefined) mantêm o valor atual; vazios apagam o dado. */
  async updateUser(data) {
    // Calculados antes de tudo: daqui em diante nada espera, e a checagem de nome repetido vale
    const newHash = typeof data.password === 'string' && data.password.trim() && !validatePassword(data.password)
      ? await hashPassword(data.password) : null;
    const newAnswer = normalizeAnswer(data.recovery_answer);
    const newAnswerHash = newAnswer ? await hashPassword(newAnswer) : null;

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

    if (!current) return { success: false, error: 'Usuário não encontrado' };

    // O administrador principal (adm) nunca perde o perfil 1.
    const finalProfileType = current && current.username === 'adm' ? 1 : orCurrent(profile_type, 'profile_type', 2);

    let nameToSave = name || current.name;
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
        encryptedOrCurrent(birth_date, 'birth_date'),
        username,
        changingPassword ? newHash : null,
        orCurrent(avatar_image, 'avatar_image'),
        finalProfileType,
        encryptedOrCurrent(recovery_question, 'recovery_question'),
        orCurrent(recovery_answer === undefined ? undefined : newAnswerHash, 'recovery_answer'),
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
    this._anonymizeLogs(userId);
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

    for (const table of ['house_contributions', 'house_outings', 'accounts', 'categories', 'user_permissions', 'app_settings', 'sessions']) {
      run(`DELETE FROM ${table} WHERE user_id = ?`, userId);
    }
    run('DELETE FROM users WHERE id = ?', userId);
  }

  /** Os registros técnicos da família ficam, mas sem o nome, o endereço e os dados de quem saiu. */
  _anonymizeLogs(userId) {
    const user = this.db.prepare('SELECT name, username, family_id FROM users WHERE id = ?').get(userId);
    if (!user) return;
    this.db.prepare(`
      UPDATE audit_logs
      SET user_name = 'Pessoa removida', ip_address = NULL, description = '', old_values = NULL, new_values = NULL
      WHERE user_id = ?
    `).run(userId);

    const names = [user.name, user.username].filter(n => n && n.length > 1).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (names.length === 0) return;
    const mention = new RegExp(`(?<![\\p{L}\\d])(${names.join('|')})(?![\\p{L}\\d])`, 'giu');
    const update = this.db.prepare('UPDATE server_logs SET message = ? WHERE id = ?');
    for (const log of this.db.prepare('SELECT id, message FROM server_logs WHERE family_id = ?').all(user.family_id)) {
      const clean = String(log.message || '').replace(mention, 'Pessoa removida');
      if (clean !== log.message) update.run(clean, log.id);
    }
  }

  /** Cifra o que versões antigas gravaram legível e apaga registros técnicos com mais de 12 meses. */
  protectStoredPersonalData() {
    const update = this.db.prepare('UPDATE users SET birth_date = ?, recovery_question = ? WHERE id = ?');
    this.db.transaction(() => {
      for (const u of this.db.prepare('SELECT id, birth_date, recovery_question FROM users').all()) {
        const [birth, question] = [u.birth_date, u.recovery_question]
          .map(v => (v && decryptField(v) === v ? encryptField(v) : v));
        if (birth !== u.birth_date || question !== u.recovery_question) update.run(birth, question, u.id);
      }
      this.db.prepare("DELETE FROM server_logs WHERE created_at < datetime('now', '-12 months')").run();
    })();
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
    perms.house_amount = (saved && Number(saved.house_amount)) || 0;
    return perms;
  }

  updateUserPermissions(data) {
    // Permissão que não veio no pedido fica como está
    const current = this.getUserPermissions(data.targetUserId);
    this.db.prepare(`
      INSERT INTO user_permissions (user_id, ${PERMISSION_COLUMNS.join(', ')})
      VALUES (?, ${PERMISSION_COLUMNS.map(() => '?').join(', ')})
      ON CONFLICT(user_id) DO UPDATE SET ${PERMISSION_COLUMNS.map((c) => `${c} = excluded.${c}`).join(', ')}
    `).run(data.targetUserId, ...PERMISSION_COLUMNS.map((c) => (data[c] === undefined ? current[c] : permissionValue(c, data[c]))));
    if (data.house_amount !== undefined) {
      this.db.prepare('UPDATE user_permissions SET house_amount = ? WHERE user_id = ?').run(Math.max(0, Number(data.house_amount) || 0), data.targetUserId);
    }
    const privateNow = this.getUserPermissions(data.targetUserId).private_space;
    if (privateNow !== current.private_space) {
      this.logAudit({
        userId: data.targetUserId,
        action: privateNow ? 'PRIVATE_SPACE_ON' : 'PRIVATE_SPACE_OFF',
        entityType: 'user',
        entityId: data.targetUserId,
        description: privateNow ? 'Ligou o espaço reservado de um filho' : 'Desligou o espaço reservado de um filho',
      });
    }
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
    // O histórico da família mostra nomes e valores: o que é do espaço reservado não entra nele
    const actor = currentActor();
    if (actor && !/^(auth|family):/.test(eventType) && this.isPrivateMember(actor.userId)) return;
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
    const visible = hidePrivateSql('t', 0);
    return this.db.prepare(`
      SELECT f.*,
             (SELECT COUNT(*) FROM users u WHERE u.family_id = f.id) as user_count,
             (SELECT COUNT(*) FROM accounts a JOIN users u ON a.user_id = u.id WHERE u.family_id = f.id) as account_count,
             (SELECT COUNT(*) FROM transactions t JOIN users u ON t.user_id = u.id WHERE u.family_id = f.id${visible}) as transaction_count,
             (SELECT COALESCE(SUM(t.amount), 0) FROM transactions t JOIN users u ON t.user_id = u.id WHERE u.family_id = f.id AND t.type='expense'${visible}) as total_expense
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
    const { id, name, quota_users = null, quota_accounts = null } = data;
    if (typeof name !== 'string' || !name.trim()) return { success: false, error: 'Informe o nome da família.' };
    try {
      this.db.prepare(`
        UPDATE families
        SET name = ?, quota_users = COALESCE(?, quota_users), quota_accounts = COALESCE(?, quota_accounts)
        WHERE id = ?
      `).run(name.trim(), quota_users, quota_accounts, id);
      this.logEvent('family:update', `Família ${name} (ID ${id}) foi atualizada.`, id);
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

module.exports = (Base) => withHouse(withExports(withOwnership(withFamilyUsers(Base))));
