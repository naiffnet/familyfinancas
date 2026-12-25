/**
 * src/database/family/db-ownership.js
 * Checagens de posse usadas pelo despachante RPC para isolar uma família da outra.
 * Fail-closed: qualquer erro de consulta nega o acesso.
 */
const { currentActor, isAdminActor } = require('../core/actor-context');

module.exports = (Base) => class extends Base {
  /** O que a sessão pode ver e alterar das OUTRAS pessoas da família. */
  familyRights(session) {
    if (isAdminActor(session) || session.profileType === 2) return { canViewAll: true, canEditAll: true };
    const perms = this.getUserPermissions(session.userId);
    return { canViewAll: perms.can_view_all === 1, canEditAll: perms.can_edit_all === 1 };
  }

  /** Id de quem pediu, se só puder ver os próprios dados; null quando pode ver a família. */
  _onlyOwnUserId() {
    const actor = currentActor();
    return actor && !this.familyRights(actor).canViewAll ? actor.userId : null;
  }

  _rowExists(sql, ...params) {
    try {
      return !!this.db.prepare(sql).get(...params);
    } catch (e) { return false; }
  }

  /** `table` é sempre literal do código e precisa ter a coluna user_id. */
  _ownedByFamily(table, id, familyId) {
    return this._rowExists(
      `SELECT 1 FROM ${table} r JOIN users u ON u.id = r.user_id WHERE r.id = ? AND u.family_id = ?`,
      id, familyId
    );
  }

  checkAccountFamily(accountId, familyId) { return this._ownedByFamily('accounts', accountId, familyId); }

  checkTransactionFamily(transactionId, familyId) { return this._ownedByFamily('transactions', transactionId, familyId); }

  checkGoalFamily(goalId, familyId) { return this._ownedByFamily('goals', goalId, familyId); }

  checkRecurringFamily(recurringId, familyId) { return this._ownedByFamily('recurring_items', recurringId, familyId); }

  /** Leitura/uso de categoria: as globais (user_id NULL) valem para todas as famílias. */
  checkCategoryFamily(categoryId, familyId) {
    return this._rowExists(
      'SELECT 1 FROM categories c WHERE c.id = ? AND (c.user_id IS NULL OR EXISTS (SELECT 1 FROM users u WHERE u.id = c.user_id AND u.family_id = ?))',
      categoryId, familyId
    );
  }

  /** Escrita em categoria: as da própria família; as globais, apenas para o admin do sistema. */
  checkCategoryMutable(categoryId, session) {
    try {
      if (!session || !categoryId) return false;
      const row = this.db.prepare(
        'SELECT c.user_id, u.family_id FROM categories c LEFT JOIN users u ON u.id = c.user_id WHERE c.id = ?'
      ).get(categoryId);
      if (!row) return false;
      if (row.user_id === null) return session.isSystemAdmin === 1 || session.profileType === 1;
      return row.family_id !== null && Number(row.family_id) === Number(session.familyId);
    } catch (e) { return false; }
  }

  checkInvoiceFamily(invoiceId, familyId) {
    return this._rowExists(
      'SELECT 1 FROM invoices i JOIN accounts a ON a.id = i.card_account_id JOIN users u ON u.id = a.user_id WHERE i.id = ? AND u.family_id = ?',
      invoiceId, familyId
    );
  }

  checkSyncConflictFamily(conflictId, familyId) {
    return this._rowExists('SELECT 1 FROM sync_conflicts WHERE id = ? AND family_id = ?', conflictId, familyId);
  }
};
