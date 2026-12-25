/**
 * src/database/sync/db-sync-dedup.js
 * Smart Sync: recebe as alterações do celular (Last-Write-Wins por sync_id) e devolve as do servidor.
 * Estende o motor anti-duplicidade (db-dedup.js), usado para barrar lançamentos repetidos no push.
 */
const crypto = require('crypto');
const { roundMoney } = require('../helpers/money');
const { hidePrivateSql, notDeletedSql, ownerSql } = require('../helpers/queries');
const { currentActor } = require('../core/actor-context');
const withDedup = require('./db-dedup');

const EPOCH = '1970-01-01T00:00:00.000Z';

/** Compara timestamps ISO-8601 e formato SQLite ("YYYY-MM-DD HH:MM:SS") em UTC epoch ms. */
function isNewerOrEqualTimestamp(incoming, existing) {
  if (!incoming || !existing) return true;
  const toMs = (s) => {
    const str = String(s).trim();
    const iso = str.includes('T') ? str : str.replace(' ', 'T') + (str.endsWith('Z') ? '' : 'Z');
    return Date.parse(iso);
  };
  const a = toMs(incoming);
  const b = toMs(existing);
  if (Number.isFinite(a) && Number.isFinite(b)) return a >= b;
  return String(incoming) >= String(existing);
}

const positiveMoney = (value) => roundMoney(Math.abs(Number(value) || 0));

module.exports = (Base) => class extends withDedup(Base) {
  // ── Guardas de isolamento familiar ──
  // Quem não pode "editar tudo" (_syncEditorId preenchido) só grava as próprias linhas e contas.
  _syncEditorId() {
    const actor = currentActor();
    return actor && !this.familyRights(actor).canEditAll ? actor.userId : null;
  }

  _syncUserInFamily(uid, familyId) {
    if (!uid || !familyId) return false;
    const editorId = this._syncEditorId();
    if (editorId && Number(uid) !== editorId) return false;
    return !!this.db.prepare(`SELECT 1 FROM users u WHERE u.id = ? AND u.family_id = ?${hidePrivateSql('u', uid, 'u.id')}`).get(uid, familyId);
  }

  _syncAccountInFamily(accountId, familyId) {
    if (!accountId || !familyId) return false;
    const editorId = this._syncEditorId();
    return !!this.db.prepare(`SELECT 1 FROM accounts a JOIN users u ON u.id = a.user_id WHERE a.id = ? AND u.family_id = ? AND (? IS NULL OR u.id = ?)${hidePrivateSql('a', 0)}`).get(accountId, familyId, editorId, editorId);
  }

  _syncCategoryAllowed(categoryId, familyId) {
    if (!categoryId) return true; // categoria é opcional
    const ownOnly = this._onlyOwnUserId();
    return !!this.db.prepare(
      'SELECT 1 FROM categories c WHERE c.id = ? AND (c.user_id IS NULL OR EXISTS (SELECT 1 FROM users u WHERE u.id = c.user_id AND u.family_id = ? AND (? IS NULL OR u.id = ?)))'
    ).get(categoryId, familyId, ownOnly, ownOnly);
  }

  /**
   * Procura no servidor o registro do item recebido e diz se ele pode ser gravado.
   * `refused`: 'rejected' = o registro é de outra família ou de sistema (sem dono);
   * 'stale' = o servidor tem uma versão mais nova. `table` é sempre literal do código.
   */
  _syncFind(table, item, familyId) {
    const syncId = item.sync_id || crypto.randomUUID();
    const existing = this.db.prepare(`
      SELECT * FROM ${table} WHERE sync_id = ?
    `).get(syncId);

    let refused = null;
    if (existing) {
      if (!this._syncUserInFamily(existing.user_id, familyId)) refused = 'rejected';
      else if (!isNewerOrEqualTimestamp(item.updated_at, existing.updated_at)) refused = 'stale';
    }
    return { syncId, existing, refused };
  }

  /** Atualiza `existing` com `row`, ou insere `row` + `insertOnly`. Nomes de coluna são literais do código. */
  _syncSave(table, existing, row, insertOnly) {
    if (existing) {
      const sets = Object.keys(row).map(c => `${c} = @${c}`).join(', ');
      this.db.prepare(`UPDATE ${table} SET ${sets} WHERE id = @id`).run({ ...row, id: existing.id });
      return existing.id;
    }
    const values = { ...insertOnly, ...row };
    const cols = Object.keys(values);
    return this.db.prepare(
      `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(c => `@${c}`).join(', ')})`
    ).run(values).lastInsertRowid;
  }

  /** Aplica (1) ou reverte (-1) o efeito no saldo; excluídos (is_deleted) não movimentam saldo. */
  _syncApplyTxBalance(tx, sign) {
    if (!Number(tx.is_deleted)) this._applyBalanceEffects(this._txBalanceEffects(tx), sign);
  }

  // ── Gravação de cada entidade ──
  // Retornam 'applied', 'rejected' (contado em result.rejected) ou o motivo de o item ter sido ignorado.

  _syncPushTransaction(tx, { familyId, userId, now, result }) {
    const ownerId = tx.user_id || userId;
    if (!this._syncUserInFamily(ownerId, familyId)) return 'rejected';

    let accountId = tx.account_id;
    if (!accountId) {
      const defaultAcc = this.db.prepare(`SELECT id FROM accounts WHERE user_id = ? AND ${notDeletedSql()} ORDER BY CASE WHEN type = 'checking' THEN 1 ELSE 2 END LIMIT 1`).get(ownerId);
      accountId = defaultAcc ? defaultAcc.id : null;
    }
    if (!this._syncAccountInFamily(accountId, familyId) || !this._syncCategoryAllowed(tx.category_id, familyId)) return 'rejected';

    // Destino de transferência: só aceito se for outra conta da mesma família.
    const type = ['income', 'expense', 'transfer'].includes(tx.type) ? tx.type : 'expense';
    const transferTo = (type === 'transfer' && tx.transfer_to_account_id) || null;
    if (transferTo && (Number(transferTo) === Number(accountId) || !this._syncAccountInFamily(transferTo, familyId))) return 'rejected';

    const { syncId, existing, refused } = this._syncFind('transactions', tx, familyId);
    if (refused) return refused;

    let suspect = null;
    if (!existing) {
      // Registro novo vindo do celular: passa pelo motor anti-duplicidade
      const ownOnly = this._onlyOwnUserId();
      const nearbyTxs = this.db.prepare(`
        SELECT t.* FROM transactions t
        JOIN users u ON t.user_id = u.id
        WHERE u.family_id = ? AND (? IS NULL OR u.id = ?) AND ${notDeletedSql('t')}${hidePrivateSql('t', userId)}
        AND abs(julianday(t.date) - julianday(?)) <= 3
      `).all(familyId, ownOnly, ownOnly, tx.date);
      for (const cand of nearbyTxs) {
        const score = this.calculateSimilarity(tx, cand);
        if (score >= 95) return 'duplicate';
        if (score >= 75 && !suspect) suspect = { existingTxId: cand.id, score };
      }
      // Transferência nova sem destino moveria dinheiro só de um lado: recusada.
      if (type === 'transfer' && !transferTo) return 'rejected';
    }

    // Multa, desconto ou destino ausentes no item: preserva o que já está gravado.
    const old = existing || {};
    const row = {
      user_id: ownerId,
      account_id: accountId,
      category_id: tx.category_id || null,
      type,
      amount: positiveMoney(tx.amount),
      description: tx.description || '',
      date: tx.date,
      is_paid: tx.is_paid ? 1 : 0,
      payment_date: tx.payment_date || null,
      is_deleted: tx.is_deleted ? 1 : 0,
      penalty_amount: tx.penalty_amount !== undefined ? positiveMoney(tx.penalty_amount) : (old.penalty_amount || 0),
      discount_amount: tx.discount_amount !== undefined ? positiveMoney(tx.discount_amount) : (old.discount_amount || 0),
      transfer_to_account_id: type === 'transfer' ? (transferTo || old.transfer_to_account_id || null) : null,
      updated_at: tx.updated_at || now
    };

    // Lançamento quitado no celular movimenta o saldo no servidor também (mesma regra do CRUD local):
    // reverte o efeito da versão antiga e aplica o da nova.
    if (existing) this._syncApplyTxBalance(existing, -1);
    const id = this._syncSave('transactions', existing, row, { sync_id: syncId });
    this._syncApplyTxBalance(this.db.prepare('SELECT * FROM transactions WHERE id = ?').get(id), 1);

    if (suspect) result.suspectDuplicates.push({ newTxId: id, ...suspect });
    return 'applied';
  }

  _syncPushRecurring(rec, { familyId, userId, now }) {
    const ownerId = rec.user_id || userId;
    if (!this._syncUserInFamily(ownerId, familyId)
      || (rec.account_id && !this._syncAccountInFamily(rec.account_id, familyId))
      || !this._syncCategoryAllowed(rec.category_id, familyId)) return 'rejected';

    const { syncId, existing, refused } = this._syncFind('recurring_items', rec, familyId);
    if (refused) return refused;

    this._syncSave('recurring_items', existing, {
      user_id: ownerId,
      name: rec.name || 'Conta Fixa',
      type: rec.type || 'expense',
      amount: Math.abs(Number(rec.amount) || 0),
      category_id: rec.category_id || null,
      account_id: rec.account_id || null,
      due_day: rec.due_day || 1,
      is_active: rec.is_active !== undefined ? rec.is_active : 1,
      is_priority: rec.is_priority || 0,
      icon: rec.icon || '📋',
      color: rec.color || '#10b981',
      notes: rec.notes || null,
      is_deleted: rec.is_deleted ? 1 : 0,
      updated_at: rec.updated_at || now
    }, { sync_id: syncId });
    return 'applied';
  }

  _syncPushAccount(acc, { familyId, userId, now }) {
    const ownerId = acc.user_id || userId;
    if (!this._syncUserInFamily(ownerId, familyId)) return 'rejected';

    const { syncId, existing, refused } = this._syncFind('accounts', acc, familyId);
    if (refused) return refused;

    this._syncSave('accounts', existing, {
      user_id: ownerId,
      name: acc.name,
      type: acc.type || 'checking',
      bank: acc.bank || 'outro',
      color: acc.color || '#10b981',
      credit_limit: acc.credit_limit || null,
      closing_day: acc.closing_day || null,
      due_day: acc.due_day || null,
      is_active: acc.is_active !== undefined ? acc.is_active : 1,
      is_deleted: acc.is_deleted ? 1 : 0,
      updated_at: acc.updated_at || now
    }, {
      sync_id: syncId,
      // Só em conta NOVA: é o saldo inicial digitado pelo usuário (mesma regra do accounts:create).
      // Em conta existente o saldo é derivado das transações quitadas e nunca vem do cliente.
      balance: roundMoney(acc.balance)
    });
    return 'applied';
  }

  _syncPushCategory(cat, { familyId, userId, now }) {
    const ownerId = cat.user_id || userId;
    if (!this._syncUserInFamily(ownerId, familyId)) return 'rejected';

    // Categorias de sistema (user_id NULL) e de outras famílias não podem ser sobrescritas via sync.
    const { syncId, existing, refused } = this._syncFind('categories', cat, familyId);
    if (refused) return refused;

    this._syncSave('categories', existing, {
      name: cat.name,
      icon: cat.icon || '📌',
      color: cat.color || '#10b981',
      type: cat.type || 'both',
      is_deleted: cat.is_deleted ? 1 : 0,
      updated_at: cat.updated_at || now
    }, { sync_id: syncId, user_id: ownerId }); // o dono de uma categoria existente não muda
    return 'applied';
  }

  syncPushPull({ familyId, userId, clientSyncTimestamp, changes = {} }) {
    if (!familyId || !this._syncUserInFamily(userId, familyId)) {
      return { success: false, error: 'Acesso negado' };
    }
    const now = new Date().toISOString();
    const result = {
      success: true,
      serverSyncTimestamp: now,
      applied: { transactions: 0, recurring: 0, accounts: 0, categories: 0 },
      rejected: 0,
      suspectDuplicates: [],
      serverChanges: { transactions: [], recurring: [], accounts: [], categories: [] }
    };
    const context = { familyId, userId, now, result };

    const pushAll = (key, pushOne) => {
      if (!Array.isArray(changes[key])) return;
      for (const item of changes[key]) {
        const outcome = pushOne.call(this, item, context);
        if (outcome === 'applied') result.applied[key]++;
        else if (outcome === 'rejected') result.rejected++;
      }
    };

    this.db.transaction(() => {
      // 1. Grava o que o cliente enviou
      pushAll('transactions', this._syncPushTransaction);
      pushAll('recurring', this._syncPushRecurring);
      pushAll('accounts', this._syncPushAccount);
      pushAll('categories', this._syncPushCategory);

      // 2. Coleta o que mudou no servidor desde a última sincronização
      const since = clientSyncTimestamp || EPOCH;
      const { serverChanges } = result;
      serverChanges.transactions = this._syncChangedSince('transactions', familyId, since).all();
      serverChanges.accounts = this._syncChangedSince('accounts', familyId, since).all();
      serverChanges.recurring = this._syncChangedSince('recurring_items', familyId, since).all();
      const ownOnly = this._onlyOwnUserId();
      serverChanges.categories = this.db.prepare(`
        SELECT c.* FROM categories c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE (c.user_id IS NULL OR (u.family_id = ? AND (? IS NULL OR u.id = ?))) AND julianday(c.updated_at) > julianday(?)${hidePrivateSql('c', userId)}
      `).all(familyId, ownOnly, ownOnly, since);
    })();

    return result;
  }

  /** Consulta pronta (já com parâmetros) do que mudou na família; julianday() iguala os formatos de data. */
  _syncChangedSince(table, familyId, since, columns = 'x.*') {
    const ownOnly = this._onlyOwnUserId();
    const owner = ownerSql(table === 'accounts' ? 'x' : 't').replaceAll('t.', 'x.');
    return this.db.prepare(`
      SELECT ${columns} FROM ${table} x
      JOIN users u ON x.user_id = u.id
      WHERE u.family_id = ? AND (? IS NULL OR u.id = ?) AND julianday(x.updated_at) > julianday(?)${hidePrivateSql('x', 0, owner)}
    `).bind(familyId, ownOnly, ownOnly, since);
  }

  /** Diz apenas se há alterações na nuvem, de forma leve (< 100 bytes). */
  getSyncStatus({ familyId, clientSyncTimestamp }) {
    const since = clientSyncTimestamp || EPOCH;
    const totalChanges = ['transactions', 'recurring_items', 'accounts']
      .reduce((total, table) => total + this._syncChangedSince(table, familyId, since, 'count(*) as c').get().c, 0);

    return {
      hasChanges: totalChanges > 0,
      totalChanges,
      serverTime: new Date().toISOString()
    };
  }
};
