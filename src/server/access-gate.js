/**
 * src/server/access-gate.js
 * Trava central de posse: antes de qualquer canal não público, confere TODOS os ids do pedido,
 * pelo nome do campo e em qualquer profundidade. Assim um id com nome alternativo (user_id no
 * lugar de userId, por exemplo) nunca passa sem conferência, mesmo que a regra do canal o ignore.
 *
 * Vale junto com a política do canal (rpc-registry.js): as duas precisam aprovar.
 *  - outra família: sempre negado;
 *  - outra pessoa da família: ler exige "ver tudo" e alterar exige "editar tudo";
 *  - responsável (perfil 2) vê e altera tudo da própria família;
 *  - espaço reservado de um filho: só ele, nem o responsável nem o administrador;
 *  - administrador do sistema passa direto no resto: quem decide é a política do canal.
 */
const { isSystemAdminSession } = require('./security');

const FIELD_KINDS = Object.fromEntries(Object.entries({
  user: ['userId', 'user_id', 'targetUserId'],
  account: ['accountId', 'account_id', 'from_account_id', 'fromAccountId', 'to_account_id', 'toAccountId',
    'transfer_to_account_id', 'paymentAccountId', 'payment_account_id', 'downPaymentAccountId',
    'cardAccountId', 'card_account_id'],
  category: ['categoryId', 'category_id'],
  recurring: ['recurring_item_id', 'recurringItemId', 'itemId'],
  transaction: ['transactionId', 'transactionIds', 'txId', 'primaryTxId', 'duplicateTxId', 'billTransactionId', 'tx1_id', 'tx1Id',
    'tx2_id', 'tx2Id', 'candidateId', 'excludeId'],
  invoice: ['invoiceId', 'invoice_id'],
  goal: ['goalId', 'goal_id'],
  loan: ['loanId', 'loan_id'],
  eventBudget: ['eventBudgetId', 'event_budget_id'],
  conflict: ['conflictId'],
}).flatMap(([kind, names]) => names.map((name) => [name, kind])));

// O que `id` (ou o 1º argumento solto) identifica. O canal exato vence o prefixo; sem regra = usuário.
const ID_KINDS = {
  'accounts:getAll': 'user',
  'categories:getAll': 'user',
  'recurring:getAll': 'user',
  'recurring:getMonthly': 'user',
  'recurring:getSubscriptionRadar': 'user',
  'transactions:getAll': 'user',
  'goals:getAll': 'user',
  'goals:getSimulations': 'user',
  'loans:getAll': 'user',
  'eventBudgets:getAll': 'user',
  'invoices:getMonthly': 'user',
  // `id` de uma linha do extrato é do banco, não nosso
  'accounts:reconcileOfx': null,
  'accounts:executeReconciliation': null,
  'importer:importBatch': null,
  house: null,
  accounts: 'account',
  cards: 'account',
  categories: 'category',
  recurring: 'recurring',
  transactions: 'transaction',
  goals: 'goal',
  loans: 'loan',
  eventBudgets: 'eventBudget',
  invoices: 'invoice',
  sync: 'conflict',
};

// Sem id de dado familiar no pedido, ou com regra própria (administração e filtros por família).
const SKIPPED = /^(families|server|logs|importer:parse|backup:(testIntegrity|export|restore)$|auth:(getUsers|acceptTerms|revokeOtherSessions)$)/;
// Perfil e permissões: quem pode mexer em quem é decidido na política do canal (responsável x membro).
const IDENTITY = /^(auth|permissions):/;
const READS = /:(get|export|find|check|reconcileOfx|simulate)/;
// Lançar na conta conjunta que a pessoa enxerga não exige "editar tudo".
const USES_VISIBLE_ACCOUNT = /^(transactions|recurring):(create|update)$/;

const isBlank = (v) => v === undefined || v === null || v === '' || v === 0 || v === '0' || v === false;
const isIdValue = (v) => (typeof v === 'number' && Number.isSafeInteger(v) && v > 0)
  || (typeof v === 'string' && /^[1-9]\d{0,14}$/.test(v));

function idKindOf(channel) {
  if (channel in ID_KINDS) return ID_KINDS[channel];
  const prefix = channel.split(':')[0];
  return prefix in ID_KINDS ? ID_KINDS[prefix] : 'user';
}

/** Lista { key, kind, value } de todos os ids do pedido, ou null se algum tiver formato inválido. */
function collectIds(channel, args) {
  const idKind = idKindOf(channel);
  const refs = [];

  const add = (key, kind, value) => {
    if (isBlank(value)) return true;
    if (!isIdValue(value)) return false;
    refs.push({ key, kind, value: Number(value) });
    return true;
  };

  const walk = (node, depth) => {
    if (depth > 8) return false;
    if (Array.isArray(node)) return node.every((item) => typeof item !== 'object' || item === null || walk(item, depth + 1));
    return Object.entries(node).every(([key, value]) => {
      // As linhas do sync são conferidas uma a uma em syncPushPull (as recusadas são contadas)
      if (channel === 'sync:pushPull' && key === 'changes') return true;
      const kind = key === 'id' ? idKind : FIELD_KINDS[key];
      if (kind) {
        if (key === 'transactionIds' && Array.isArray(value)) return value.every((v) => add(key, kind, v));
        // recurring:getAll aceita os filtros aninhados em userId
        const nestedFilters = channel === 'recurring:getAll' && key === 'userId' && value && typeof value === 'object';
        if (!nestedFilters) return add(key, kind, value);
      }
      return !value || typeof value !== 'object' || walk(value, depth + 1);
    });
  };

  const valid = args.every((arg, index) => {
    if (arg && typeof arg === 'object') return walk(arg, 0);
    return index > 0 || !idKind || add('id', idKind, arg);
  });
  return valid ? refs : null;
}

const OWNER_SQL = {
  user: 'SELECT id AS owner, family_id FROM users WHERE id = ?',
  account: 'SELECT r.user_id AS owner, u.family_id FROM accounts r JOIN users u ON u.id = r.user_id WHERE r.id = ?',
  category: 'SELECT r.user_id AS owner, u.family_id FROM categories r LEFT JOIN users u ON u.id = r.user_id WHERE r.id = ?',
  goal: 'SELECT r.user_id AS owner, u.family_id FROM goals r JOIN users u ON u.id = r.user_id WHERE r.id = ?',
  loan: 'SELECT r.user_id AS owner, u.family_id FROM personal_loans r JOIN users u ON u.id = r.user_id WHERE r.id = ?',
  eventBudget: 'SELECT r.user_id AS owner, u.family_id FROM event_budgets r JOIN users u ON u.id = r.user_id WHERE r.id = ?',
  // Lançamento e conta fixa também são de quem é dono da conta: é assim que o painel os mostra
  recurring: `SELECT r.user_id AS owner, a.user_id AS owner2, u.family_id FROM recurring_items r
    JOIN users u ON u.id = r.user_id LEFT JOIN accounts a ON a.id = r.account_id WHERE r.id = ?`,
  transaction: `SELECT r.user_id AS owner, a.user_id AS owner2, u.family_id FROM transactions r
    JOIN users u ON u.id = r.user_id LEFT JOIN accounts a ON a.id = r.account_id WHERE r.id = ?`,
  invoice: `SELECT a.user_id AS owner, u.family_id FROM invoices r JOIN accounts a ON a.id = r.card_account_id
    JOIN users u ON u.id = a.user_id WHERE r.id = ?`,
  conflict: `SELECT t.user_id AS owner, r.family_id FROM sync_conflicts r
    LEFT JOIN transactions t ON t.id = r.primary_tx_id WHERE r.id = ?`,
};

// Linha gravada, para aceitar numa edição a referência que já estava lá.
const CURRENT_ROW_SQL = {
  'accounts:update': 'SELECT * FROM accounts WHERE id = ?',
  'recurring:update': 'SELECT * FROM recurring_items WHERE id = ?',
  'transactions:update': 'SELECT * FROM transactions WHERE id = ?',
  'goals:update': 'SELECT * FROM goals WHERE id = ?',
};

function createAccessGate(db) {
  const isPrivateToOther = (session, { kind, value }) => {
    const row = db.db.prepare(OWNER_SQL[kind]).get(value);
    // Quem manda é o dono da conta: gasto do filho no cartão da casa é da casa
    const owner = row && Number(row.owner2 || row.owner);
    return !!owner && owner !== Number(session.userId) && db.isPrivateMember(owner);
  };

  /** Todos os ids do pedido podem ser usados por esta sessão, neste canal? */
  return function passesGate(channel, session, args) {
    if (!session || !session.userId) return false;
    if (SKIPPED.test(channel)) return true;

    const refs = collectIds(channel, args);
    // Perfil e senha continuam com o responsável; o que o filho anota, não
    if (refs && !IDENTITY.test(channel) && refs.some((ref) => isPrivateToOther(session, ref))) return false;
    if (isSystemAdminSession(session)) return true;
    if (!refs) return false;
    if (refs.length === 0) return true;

    const { canViewAll, canEditAll } = db.familyRights(session);
    const isRead = READS.test(channel);
    const currentSql = CURRENT_ROW_SQL[channel];
    const target = currentSql && args[0] && args[0].id;
    const current = target ? db.db.prepare(currentSql).get(target) : null;

    return refs.every(({ key, kind, value }) => {
      if (current && key !== 'id' && Number(current[key]) === value) return true;

      const row = db.db.prepare(OWNER_SQL[kind]).get(value);
      if (!row) return false;
      // Categoria padrão do app: todos usam; alterá-la depende da política do canal
      if (kind === 'category' && row.owner === null) return true;
      if (!session.familyId || Number(row.family_id) !== Number(session.familyId)) return false;

      if (IDENTITY.test(channel)) return true;
      if (Number(row.owner) === session.userId || (row.owner2 && Number(row.owner2) === session.userId)) return true;
      if (isRead) return canViewAll;
      if (kind === 'category' && key !== 'id') return canViewAll;
      if (kind === 'account' && key !== 'id' && USES_VISIBLE_ACCOUNT.test(channel)) return canViewAll;
      return canEditAll;
    });
  };
}

module.exports = { createAccessGate, collectIds };
