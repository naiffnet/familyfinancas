/**
 * src/database/core/session-repo.js
 * Sessões de login. O banco guarda apenas o SHA-256 do token (coluna `token`), nunca o valor bruto:
 * um vazamento do arquivo SQLite/backup não permite sequestrar sessões ativas. Linhas antigas com
 * token bruto simplesmente deixam de casar (o usuário refaz o login).
 * A tabela é criada uma vez, em DbCore.initialize().
 */
const crypto = require('crypto');

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

class SessionRepository {
  constructor(db) {
    this.db = db;
  }

  ensureTable() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        username TEXT NOT NULL,
        family_id INTEGER NOT NULL,
        profile_type INTEGER NOT NULL,
        is_system_admin INTEGER DEFAULT 0,
        expires_at INTEGER NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
  }

  saveSession(token, user) {
    const isSystemAdmin = user.is_system_admin || 0;
    const expiresAt = Date.now() + SESSION_TTL_MS;
    this.db.prepare(`
      INSERT OR REPLACE INTO sessions
      (token, user_id, username, family_id, profile_type, is_system_admin, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(hashToken(token), user.id, user.username, user.family_id, user.profile_type, isSystemAdmin, expiresAt);
    this.cleanupExpired();
    return {
      userId: user.id,
      username: user.username,
      familyId: user.family_id,
      profileType: user.profile_type,
      isSystemAdmin,
      expiresAt
    };
  }

  getSession(token) {
    if (!token || typeof token !== 'string') return null;
    // Perfil, família e flag de admin vêm SEMPRE da tabela users (valor atual), não do cache
    // gravado no login: rebaixar ou mover um usuário vale já na requisição seguinte.
    const row = this.db.prepare(`
      SELECT s.user_id, s.expires_at, u.username, u.family_id, u.profile_type, u.is_system_admin
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ?
    `).get(hashToken(token));
    if (!row) return null;

    if (row.expires_at < Date.now()) {
      this.deleteSession(token);
      return null;
    }

    return {
      userId: row.user_id,
      username: row.username,
      familyId: row.family_id,
      profileType: row.profile_type,
      isSystemAdmin: row.is_system_admin || 0,
      expiresAt: row.expires_at
    };
  }

  deleteSession(token) {
    if (!token || typeof token !== 'string') return;
    this.db.prepare("DELETE FROM sessions WHERE token = ?").run(hashToken(token));
  }

  /** Revoga todas as sessões de um usuário (troca/reset de senha, mudança de perfil, exclusão). */
  deleteUserSessions(userId) {
    if (userId === null || userId === undefined) return 0;
    return this.db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId).changes;
  }

  /** Revoga todas as outras sessões de um usuário, preservando o token da sessão atual. */
  deleteOtherUserSessions(userId, currentToken) {
    if (userId === null || userId === undefined) return 0;
    if (!currentToken || typeof currentToken !== 'string') {
      return this.deleteUserSessions(userId);
    }
    return this.db.prepare("DELETE FROM sessions WHERE user_id = ? AND token != ?").run(userId, hashToken(currentToken)).changes;
  }

  cleanupExpired() {
    try {
      this.db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
    } catch (e) {}
  }
}

module.exports = SessionRepository;
