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
};

function validateRpcArgs(channel, args) {
  if (args !== undefined && !Array.isArray(args)) {
    return 'Formato de argumentos inválido: esperado array.';
  }
  const fn = CHANNEL_VALIDATORS[channel];
  if (!fn) return null;
  return fn(args || []);
}

module.exports = {
  validateRpcArgs,
  CHANNEL_VALIDATORS,
};
