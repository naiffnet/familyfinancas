/**
 * src/server/logger.js
 * Logger estruturado JSON com redação automática de PII (Etapa 6.9 / LGPD).
 * Garante que CPF, e-mail, telefone, senhas, tokens e dados bancários nunca vazem nos logs.
 */
const crypto = require('crypto');

const SENSITIVE_KEYS = new Set([
  'password', 'password_hash', 'newpassword', 'currentpassword',
  'cpf', 'email', 'phone', 'telefone', 'celular',
  'token', 'sessiontoken', 'authorization', 'cookie', 'set-cookie',
  'recovery_answer', 'recoveryanswer', 'secret', 'apikey', 'x-admin-key',
  'agency', 'account_number', 'accountnumber', 'pix_code', 'pixcode',
]);

const CPF_REGEX = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g;
const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

function redactString(str) {
  return String(str)
    .replace(CPF_REGEX, '[REDACTED_CPF]')
    .replace(EMAIL_REGEX, '[REDACTED_EMAIL]');
}

function redactPii(value, depth = 0) {
  if (depth > 6) return '[MAX_DEPTH]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return redactString(value);
  if (typeof value !== 'object') return value;
  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactString(value.message || ''),
      code: value.code,
    };
  }
  if (Array.isArray(value)) {
    return value.slice(0, 50).map(item => redactPii(item, depth + 1));
  }
  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    if (SENSITIVE_KEYS.has(k.toLowerCase())) {
      clean[k] = '[REDACTED]';
    } else {
      clean[k] = redactPii(v, depth + 1);
    }
  }
  return clean;
}

function emit(level, msg, meta = {}) {
  if (process.env.NODE_ENV === 'test' && level === 'info') return;
  const entry = {
    ts: new Date().toISOString(),
    level,
    msg: redactString(msg),
    ...redactPii(meta),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

const logger = {
  info: (msg, meta) => emit('info', msg, meta),
  warn: (msg, meta) => emit('warn', msg, meta),
  error: (msg, meta) => emit('error', msg, meta),
  newCorrelationId: () => crypto.randomUUID().slice(0, 8),
  redactPii,
};

module.exports = logger;
