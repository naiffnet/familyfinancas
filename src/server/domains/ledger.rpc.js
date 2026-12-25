/**
 * src/server/domains/ledger.rpc.js
 * Rotas RPC do Livro-Razão Financeiro: Contas, Categorias, Recorrências, Transações, Faturas e Cartões.
 */
const { isSameFamilyUser, isSystemAdminSession, payloadUserId } = require('../security');

const isBlank = (v) => v === undefined || v === null || v === '';

/**
 * recurring:getAll aceita o userId puro, { userId, type, month, year } ou esse objeto
 * aninhado em userId; o nível de fora tem precedência.
 */
function recurringFilters(d) {
  if (!d || typeof d !== 'object') return { userId: d };
  const nested = d.userId;
  if (!nested || typeof nested !== 'object') return d;
  return {
    userId: nested.userId,
    type: d.type || nested.type,
    month: d.month || nested.month,
    year: d.year || nested.year,
  };
}

/** Aceita os dois estilos de nome; a checagem e a gravação leem sempre o mesmo valor. */
const transferPayload = (d) => ({
  ...d,
  user_id: d.user_id || d.userId,
  from_account_id: d.from_account_id || d.fromAccountId,
  to_account_id: d.to_account_id || d.toAccountId,
});

module.exports = function createLedgerRpc(db) {
  // Referências opcionais do payload: ausentes passam; presentes precisam ser da família da sessão.
  const accountRefOk = (session, id) => !id || db.checkAccountFamily(id, session.familyId);
  const categoryRefOk = (session, id) => !id || db.checkCategoryFamily(id, session.familyId);
  const transactionRefsOk = (session, d) => accountRefOk(session, d.account_id)
    && accountRefOk(session, d.transfer_to_account_id)
    && categoryRefOk(session, d.category_id);

  const canReadAccount = (session, d) => {
    if (!session) return false;
    if (isSystemAdminSession(session)) return true;
    const accId = typeof d === 'object' && d !== null ? (d.accountId || d.id) : d;
    return db.checkAccountFamily(accId, session.familyId);
  };
  const canReconcile = (session, d) => !!d && isSameFamilyUser(db, d.userId, session.familyId) && accountRefOk(session, d.accountId);
  const canCreateForOwner = (session, d) => isSameFamilyUser(db, d ? (d.user_id || d.userId) : null, session);
  const canTouchTransaction = (session, id) => db.checkTransactionFamily(id, session.familyId);

  /**
   * Faturas/cartões: não basta conferir o userId, pois os handlers usam os outros ids do payload.
   * Exige o id de `invoice` ou `card` (nome do campo) e valida a conta opcional em `account`.
   */
  const canOperateCard = ({ invoice, card, account }) => (session, d) => {
    if (!session || !d || typeof d !== 'object') return false;
    if (!isSameFamilyUser(db, d.userId, session.familyId)) return false;
    if (invoice && (isBlank(d[invoice]) || !db.checkInvoiceFamily(d[invoice], session.familyId))) return false;
    if (card && (isBlank(d[card]) || !db.checkAccountFamily(d[card], session.familyId))) return false;
    return !account || isBlank(d[account]) || db.checkAccountFamily(d[account], session.familyId);
  };

  return {
    // ── Contas & Cartões ──
    'accounts:getAll': {
      access: 'family-user',
      handler: (d) => {
        const { month, year } = (typeof d === 'object' && d !== null) ? d : { month: null, year: null };
        return db.getAccounts(payloadUserId(d), month, year);
      },
    },
    'accounts:getAnalytics': {
      access: 'custom',
      canAccess: canReadAccount,
      handler: (d) => db.getAccountAnalytics(d.accountId || d.id, d.periodMode || 'month', d.month, d.year),
    },
    'accounts:getTransactions': {
      access: 'custom',
      canAccess: canReadAccount,
      handler: (d) => db.getAccountTransactions(d.accountId || d.id, d.month, d.year),
    },
    'accounts:create': {
      access: 'custom',
      canAccess: canCreateForOwner,
      handler: (d) => db.createAccount(d),
    },
    'accounts:update': {
      access: 'custom',
      canAccess: (session, d) => {
        if (isSystemAdminSession(session)) return true;
        if (!db.checkAccountFamily(d?.id || d, session.familyId)) return false;
        // Trocar o dono da conta só é permitido para outro membro da MESMA família.
        const newOwner = d && typeof d === 'object' ? d.user_id : undefined;
        return isBlank(newOwner) || isSameFamilyUser(db, newOwner, session.familyId);
      },
      handler: (d) => db.updateAccount(d),
    },
    'accounts:delete': {
      access: 'custom',
      canAccess: (session, id) => isSystemAdminSession(session) || db.checkAccountFamily(id, session.familyId),
      handler: (id) => db.deleteAccount(typeof id === 'object' ? (id.id || id) : id),
    },
    'accounts:transfer': {
      access: 'custom',
      canAccess: (session, d) => {
        const { user_id, from_account_id, to_account_id } = transferPayload(d);
        return isSameFamilyUser(db, user_id, session.familyId)
          && db.checkAccountFamily(from_account_id, session.familyId) && db.checkAccountFamily(to_account_id, session.familyId);
      },
      handler: (d) => db.transferBetweenAccounts(transferPayload(d)),
    },
    'accounts:reconcileOfx': {
      access: 'custom',
      canAccess: canReconcile,
      handler: (d) => db.reconcileOfxTransactions(d),
    },
    'accounts:executeReconciliation': {
      access: 'custom',
      canAccess: canReconcile,
      handler: (d) => db.executeReconciliation(d),
    },

    // ── Categorias ──
    'categories:getAll': {
      access: 'family-user',
      handler: (d) => db.getCategories(payloadUserId(d)),
    },
    'categories:create': {
      access: 'custom',
      canAccess: canCreateForOwner,
      handler: (d) => db.createCategory(d),
    },
    'categories:update': {
      access: 'custom',
      // Categorias padrão (user_id NULL) são globais: só o admin do sistema pode alterá-las.
      canAccess: (session, d) => db.checkCategoryMutable(d && d.id, session),
      handler: (d) => db.updateCategory(d),
    },
    'categories:delete': {
      access: 'custom',
      canAccess: (session, id) => db.checkCategoryMutable(typeof id === 'object' && id !== null ? id.id : id, session),
      handler: (id) => db.deleteCategory(typeof id === 'object' && id !== null ? (id.id || id) : id),
    },

    // ── Planejamento / Recorrências ──
    'recurring:getAll': {
      access: 'custom',
      canAccess: (session, d) => isSameFamilyUser(db, recurringFilters(d).userId, session.familyId),
      handler: (d) => {
        const { userId, type, month, year } = recurringFilters(d);
        return db.getRecurringItems(userId, type, month, year);
      },
    },
    'recurring:create': {
      access: 'custom',
      canAccess: (session, d) => !!d && isSameFamilyUser(db, d.user_id, session.familyId)
        && accountRefOk(session, d.account_id) && categoryRefOk(session, d.category_id),
      handler: (d) => db.createRecurringItem(d),
    },
    'recurring:update': {
      access: 'custom',
      canAccess: (session, d) => !!d && db.checkRecurringFamily(d.id, session.familyId)
        && accountRefOk(session, d.account_id) && categoryRefOk(session, d.category_id),
      handler: (d) => db.updateRecurringItem(d),
    },
    'recurring:delete': {
      access: 'custom',
      canAccess: (session, d) => db.checkRecurringFamily(d.id, session.familyId),
      handler: ({ id, fromDate }) => db.deleteRecurringItem(id, fromDate),
    },
    'recurring:togglePriority': {
      access: 'custom',
      canAccess: (session, id) => db.checkRecurringFamily(id, session.familyId),
      handler: (id) => db.toggleRecurringPriority(id),
    },
    'recurring:getMonthly': {
      access: 'payload-user-strict',
      handler: (d) => db.getMonthlyTransactionsByRecurring(d.userId, d.month, d.year),
    },
    'recurring:postponeInstallment': {
      access: 'custom',
      canAccess: (session, d) => canTouchTransaction(session, d.txId) && db.checkRecurringFamily(d.itemId, session.familyId),
      handler: ({ txId, itemId }) => db.postponeRecurringInstallment({ txId, itemId }),
    },
    'recurring:updatePositions': {
      access: 'payload-user-strict',
      handler: ({ userId, positions }) => db.updateRecurringPositions(userId, positions),
    },
    'recurring:getSubscriptionRadar': {
      access: 'custom',
      canAccess: (session, d) => isSameFamilyUser(db, payloadUserId(d) || session.userId, session),
      handler: (d) => db.getSubscriptionRadar(typeof d === 'object' ? (d.userId || d.id) : d),
    },

    // ── Transações ──
    'transactions:getAll': {
      access: 'payload-user-strict',
      handler: (f) => db.getTransactions(f),
    },
    'transactions:create': {
      access: 'custom',
      canAccess: (session, d) => !!d && isSameFamilyUser(db, d.user_id, session.familyId) && transactionRefsOk(session, d),
      handler: (d) => db.createTransaction(d),
    },
    'transactions:update': {
      access: 'custom',
      canAccess: (session, d) => !!d && canTouchTransaction(session, d.id) && transactionRefsOk(session, d),
      handler: (d) => db.updateTransaction(d),
    },
    'transactions:delete': {
      access: 'custom',
      canAccess: canTouchTransaction,
      handler: (id) => db.deleteTransaction(id),
    },
    'transactions:togglePaid': {
      access: 'custom',
      canAccess: canTouchTransaction,
      handler: (id) => db.toggleTransactionPaid(id),
    },
    'transactions:togglePaidWithDate': {
      access: 'custom',
      canAccess: canTouchTransaction,
      handler: (id, date, options) => db.toggleTransactionPaidWithDate(id, date, options),
    },
    'transactions:updatePositions': {
      access: 'payload-user-strict',
      handler: ({ userId, positions }) => db.updateTransactionPositions(userId, positions),
    },
    'transactions:refund': {
      access: 'custom',
      canAccess: (session, d) => {
        if (!d || typeof d !== 'object') return false;
        // Confere o mesmo campo que o handler usa: outro id no payload não pode servir de disfarce.
        return isSameFamilyUser(db, d.userId, session) && canTouchTransaction(session, d.transactionId);
      },
      handler: (d) => db.refundTransaction(d),
    },

    // ── Faturas & Operações de Cartão ──
    'invoices:getMonthly': {
      access: 'payload-user-strict',
      handler: (d) => db.getCardInvoices(d.userId, d.month, d.year),
    },
    'invoices:pay': {
      access: 'custom',
      canAccess: canOperateCard({ invoice: 'invoiceId', account: 'paymentAccountId' }),
      handler: (d) => db.payCardInvoice(d),
    },
    'invoices:renegotiate': {
      access: 'custom',
      canAccess: canOperateCard({ invoice: 'invoiceId', account: 'downPaymentAccountId' }),
      handler: (d) => db.renegotiateCardInvoice(d),
    },
    'invoices:reopen': {
      access: 'custom',
      canAccess: canOperateCard({ invoice: 'invoiceId' }),
      handler: (d) => db.reopenCardInvoice(d),
    },
    'invoices:recalculate': {
      access: 'custom',
      canAccess: canOperateCard({ invoice: 'invoiceId' }),
      handler: (d) => db.recalculateCardInvoice(d),
    },
    'cards:anticipateInstallments': {
      access: 'custom',
      canAccess: canOperateCard({ card: 'cardAccountId' }),
      handler: (d) => db.anticipateCardInstallments(d),
    },
    'cards:payInvoicePartial': {
      access: 'custom',
      canAccess: canOperateCard({ invoice: 'invoiceId', account: 'paymentAccountId' }),
      handler: (d) => db.payCardInvoicePartial(d),
    },
    'cards:getAdvanceableInstallments': {
      access: 'custom',
      canAccess: (session, d) => {
        if (!session) return false;
        const cardId = (typeof d === 'object' && d !== null) ? (d.cardAccountId || d.id) : d;
        return !!cardId && db.checkAccountFamily(cardId, session.familyId);
      },
      handler: (d) => db.getAdvanceableInstallments(typeof d === 'object' ? (d.cardAccountId || d.id) : d),
    },
    'cards:advanceInstallments': {
      access: 'custom',
      canAccess: canOperateCard({ card: 'cardAccountId' }),
      handler: (d) => db.advanceInstallments(d),
    },
  };
};
