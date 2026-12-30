/**
 * src/server/rpc-validators.js
 * Validação estrutural de payload por canal RPC (Etapa 1.2).
 * Roda antes de canAccess/handler: payload malformado retorna HTTP 400 em vez de exceção 500.
 */

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isId = (v) => (typeof v === 'number' && Number.isInteger(v) && v > 0) || (typeof v === 'string' && /^\d+$/.test(v));
const isIsoDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v);
const isFinitePos = (v) => Number.isFinite(Number(v)) && Number(v) > 0;

/**
 * Validadores por canal. Retornam string de erro ou null se válido.
 * Canais sem schema específico ainda têm `args` validado como Array no despachante.
 */
const CHANNEL_VALIDATORS = {
  'auth:login': ([d]) => {
    if (!isPlainObject(d) || !isNonEmptyString(d.username) || typeof d.password !== 'string' || !d.password) {
      return 'Informe usuário e senha.';
    }
    return null;
  },
  'auth:register': ([d]) => {
    if (!isPlainObject(d)) return 'Dados de cadastro inválidos.';
    if (!isNonEmptyString(d.username)) return 'Nome de usuário obrigatório.';
    if (typeof d.password !== 'string' || d.password.length === 0) return 'Senha obrigatória.';
    return null;
  },
  'auth:resetPasswordWithAnswer': ([d]) => {
    if (!isPlainObject(d) || !isNonEmptyString(d.username) || !isNonEmptyString(d.answer) || typeof d.newPassword !== 'string') {
      return 'Dados de recuperação de senha inválidos.';
    }
    return null;
  },
  'transactions:create': ([d]) => {
    if (!isPlainObject(d)) return 'Payload de transação inválido.';
    if (!isId(d.user_id)) return 'user_id inválido.';
    if (!isFinitePos(d.amount)) return 'Valor da transação deve ser positivo.';
    if (!isIsoDate(d.date)) return 'Data da transação inválida (esperado YYYY-MM-DD).';
    return null;
  },
  'transactions:update': ([d]) => {
    if (!isPlainObject(d) || !isId(d.id)) return 'ID de transação inválido.';
    if (d.amount !== undefined && !isFinitePos(d.amount)) return 'Valor da transação deve ser positivo.';
    return null;
  },
  'transactions:delete': ([id]) => {
    if (!isId(id)) return 'ID de transação inválido.';
    return null;
  },
  'accounts:create': ([d]) => {
    if (!isPlainObject(d) || !isNonEmptyString(d.name)) return 'Nome da conta obrigatório.';
    if (!isId(d.user_id || d.userId)) return 'Usuário titular obrigatório.';
    return null;
  },
  'accounts:transfer': ([d]) => {
    if (!isPlainObject(d)) return 'Payload de transferência inválido.';
    const fromId = d.from_account_id || d.fromAccountId;
    const toId = d.to_account_id || d.toAccountId;
    if (!isId(fromId) || !isId(toId)) return 'Contas de origem e destino são obrigatórias.';
    if (!isFinitePos(d.amount)) return 'Valor da transferência deve ser positivo.';
    return null;
  },
  'invoices:pay': ([d]) => {
    if (!isPlainObject(d) || !isId(d.invoiceId)) return 'invoiceId inválido.';
    return null;
  },
  'invoices:reopen': ([d]) => {
    if (!isPlainObject(d) || !isId(d.invoiceId)) return 'invoiceId inválido.';
    return null;
  },
  'sync:pushPull': ([d]) => {
    if (!isPlainObject(d)) return 'Payload de sincronização inválido.';
    if (d.changes !== undefined && !isPlainObject(d.changes)) return 'Campo changes deve ser um objeto.';
    return null;
  },
  'backup:restore': ([d]) => {
    if (!isPlainObject(d) || !isNonEmptyString(d.fileData)) return 'Arquivo de backup obrigatório.';
    return null;
  },
  'loans:create': ([d]) => {
    if (!isPlainObject(d) || !isId(d.user_id)) return 'user_id inválido.';
    if (!isNonEmptyString(d.person_name)) return 'Informe o nome da pessoa.';
    if (!isFinitePos(d.amount)) return 'Valor do empréstimo deve ser positivo.';
    if (d.direction !== undefined && !['lent', 'borrowed'].includes(d.direction)) return 'Direção inválida.';
    return null;
  },
  'loans:settle': ([d]) => {
    if (!isPlainObject(d) || !isId(d.id)) return 'ID do empréstimo inválido.';
    if (d.amount !== undefined && !isFinitePos(d.amount)) return 'Valor de quitação deve ser positivo.';
    return null;
  },
  'eventBudgets:create': ([d]) => {
    if (!isPlainObject(d) || !isId(d.user_id)) return 'user_id inválido.';
    if (!isNonEmptyString(d.name)) return 'Nome do projeto/evento obrigatório.';
    if (!isFinitePos(d.target_amount)) return 'Teto do projeto deve ser positivo.';
    return null;
  },
  'eventBudgets:addEntry': ([d]) => {
    if (!isPlainObject(d) || !isId(d.event_budget_id)) return 'ID do projeto inválido.';
    if (!isNonEmptyString(d.description)) return 'Descrição obrigatória.';
    if (!isFinitePos(d.amount)) return 'Valor do gasto deve ser positivo.';
    return null;
  },
};

// ── Regras gerais, pelo nome do campo ──────────────────────────────────────
// Valem para todos os canais e em qualquer profundidade: um mês 9999 ou 1e300 parcelas travaria
// o servidor inteiro, e um valor absurdo estragaria os saldos.
const MAX_MONEY = 1e10;
const MAX_TEXT = 5000;
const MAX_LIST = 5000;
const MAX_DEPTH = 8;

const range = (names, min, max) => names.map((name) => [name, { min, max }]);
const INTEGER_FIELDS = Object.fromEntries([
  ...range(['month', 'targetMonth', 'currentMonth', 'firstInstallmentMonth'], 1, 12),
  ...range(['year', 'targetYear', 'currentYear', 'firstInstallmentYear'], 2000, 2100),
  ...range(['months'], 1, 60),
  ...range(['days', 'daysWindow'], 1, 366),
  ...range(['limit'], 1, 500),
  ...range(['offset', 'position'], 0, 1e6),
  ...range(['installmentsCount'], 2, 120),
  ...range(['countToAdvance'], 1, 120),
  ...range(['repeat_months'], 0, 480),
  ...range(['start_installment'], 1, 480),
  ...range(['due_day', 'closing_day'], 0, 31),
  ...range(['competence_offset'], -12, 12),
  ...range(['quota_users', 'quota_accounts'], 1, 1000),
]);
const NUMBER_FIELDS = Object.fromEntries([
  ...range(['penaltyAmount', 'penalty_amount', 'discountAmount', 'discount_amount', 'downPayment', 'paidAmount',
    'installmentAmount', 'target_amount', 'credit_limit', 'house_amount'], 0, MAX_MONEY),
  ...range(['interest_rate', 'penalty_fixed_rate', 'nextMonthRevolvingRate'], 0, 1000),
  ...range(['amount', 'balance', 'initial_balance'], -MAX_MONEY, MAX_MONEY),
]);
const DATE_FIELDS = new Set(['date', 'paymentDate', 'payment_date', 'due_date', 'competence_date', 'fromDate',
  'deadline', 'birth_date', 'downPaymentDate', 'startDate', 'endDate', 'start_date', 'end_date', 'created_at',
  'loan_date', 'settled_date', 'entry_date']);
const COLOR_FIELDS = new Set(['color', 'avatar_color']);
const TEXT_LIMITS = {
  username: 60, password: 256, current_password: 256, newPassword: 256, answer: 200, recovery_answer: 200,
  recovery_question: 200, name: 120, first_name: 120, last_name: 120, familyName: 120, person_name: 120,
  email: 200, phone: 40, cpf: 20, description: 500, icon: 16, color: 32, avatar_color: 32,
  ofxString: 1.5e6, csvString: 1.5e6, fileData: Infinity,
};
// Linhas de extrato e de sincronização: o próprio tratador descarta uma a uma as que não servem.
const ROW_CONTAINERS = new Set(['importer:importBatch', 'accounts:reconcileOfx', 'accounts:executeReconciliation', 'sync:pushPull']);

const isBlank = (v) => v === undefined || v === null || v === '';

/** Data que existe no calendário ("AAAA-MM-DD", com ou sem hora, ou só "AAAA-MM"), de 1900 a 2100. */
function isRealDate(value) {
  const parts = typeof value === 'string' && /^(\d{4})-(\d{2})(?:-(\d{2}))?(?:$|[T ])/.exec(value);
  if (!parts) return false;
  const [year, month, day] = [Number(parts[1]), Number(parts[2]), Number(parts[3] || 1)];
  const date = new Date(Date.UTC(year, month - 1, day));
  return year >= 1900 && year <= 2100 && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function fieldError(key, value) {
  if (key === 'firstInstallmentMonth' && typeof value === 'string' && value.includes('-')) {
    const inRange = /^20\d{2}-\d{2}$/.test(value) && isRealDate(value);
    return inRange ? null : 'Mês da primeira parcela inválido.';
  }
  const limits = INTEGER_FIELDS[key] || NUMBER_FIELDS[key];
  if (limits && !isBlank(value)) {
    const n = typeof value === 'string' || typeof value === 'number' ? Number(value) : NaN;
    const valid = Number.isFinite(n) && n >= limits.min && n <= limits.max && (!INTEGER_FIELDS[key] || Number.isInteger(n));
    if (!valid) return `Valor fora do permitido em "${key}".`;
  }
  if (DATE_FIELDS.has(key) && !isBlank(value) && !isRealDate(value)) return `Data inválida em "${key}".`;
  if (COLOR_FIELDS.has(key) && !isBlank(value) && (typeof value !== 'string' || !/^#[0-9a-fA-F]{3,8}$/.test(value.trim()))) {
    return `Cor inválida em "${key}".`;
  }
  return null;
}

/** Nas linhas de extrato só se barra o valor absurdo; o resto é conferido linha a linha pelo tratador. */
const rowFieldError = (key, value) => (NUMBER_FIELDS[key] && Math.abs(Number(value)) > MAX_MONEY ? `Valor fora do permitido em "${key}".` : null);

function valueError(channel, key, value, depth, insideRows) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER) return 'Número inválido.';
  } else if (typeof value === 'string') {
    if (value.length > (TEXT_LIMITS[key] || MAX_TEXT)) return `Texto longo demais em "${key || 'pedido'}".`;
  } else if (value && typeof value === 'object') {
    if (depth >= MAX_DEPTH) return 'Pedido inválido.';
    if (Array.isArray(value)) {
      if (value.length > MAX_LIST) return `Lista grande demais (máximo de ${MAX_LIST} itens por vez).`;
      return firstError(value, (item) => valueError(channel, key, item, depth + 1, insideRows));
    }
    const checkField = insideRows ? rowFieldError : fieldError;
    return firstError(Object.entries(value), ([name, inner]) => checkField(name, inner)
      || valueError(channel, name, inner, depth + 1, insideRows
        || (ROW_CONTAINERS.has(channel) && !!inner && typeof inner === 'object')));
  }
  return null;
}

function firstError(list, check) {
  for (const item of list) {
    const error = check(item);
    if (error) return error;
  }
  return null;
}

function validateRpcArgs(channel, args) {
  if (args !== undefined && !Array.isArray(args)) {
    return 'Formato de argumentos inválido: esperado array.';
  }
  const list = args || [];
  if (list.length > 5) return 'Pedido inválido.';
  const error = firstError(list, (arg) => valueError(channel, '', arg, 0, false));
  if (error) return error;
  if (channel === 'transactions:togglePaidWithDate' && !isBlank(list[1]) && !isRealDate(list[1])) {
    return 'Data de pagamento inválida.';
  }
  const fn = CHANNEL_VALIDATORS[channel];
  return fn ? fn(list) : null;
}

/** O erro veio de dados do pedido (tipo errado, campo faltando, regra do banco), não de uma falha do servidor? */
function isBadPayloadError(err) {
  const message = String((err && err.message) || '');
  return /^SQLITE_(CONSTRAINT|MISMATCH|TOOBIG)/.test((err && err.code) || '')
    || /SQLite3 can only bind|named parameter|parameter values were provided|^Cannot destructure/.test(message);
}

module.exports = {
  validateRpcArgs,
  isBadPayloadError,
  CHANNEL_VALIDATORS,
};
