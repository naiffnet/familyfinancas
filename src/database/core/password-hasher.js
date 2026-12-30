/**
 * src/database/core/password-hasher.js
 * Hash de senhas com `crypto.scrypt` nativo do Node (executa na thread pool C++ sem travar o event loop).
 * Mantém leitura/verificação 100% compatível com hashes bcrypt legados ($2a$/$2b$) e sinaliza
 * re-hash transparente no próximo login para nunca desconectar ou bloquear famílias existentes.
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const SCRYPT_PREFIX = 'scrypt$';
const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

// Hash fictício scrypt válido para tempo de resposta constante quando o usuário não existe.
const DUMMY_PASSWORD_HASH = `${SCRYPT_PREFIX}${'0'.repeat(32)}$${'0'.repeat(128)}`;

function hashPassword(plain) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(String(plain), salt, SCRYPT_KEYLEN, SCRYPT_PARAMS, (err, derived) => {
      if (err) return reject(err);
      resolve(`${SCRYPT_PREFIX}${salt}$${derived.toString('hex')}`);
    });
  });
}

function hashPasswordSync(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plain), salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
  return `${SCRYPT_PREFIX}${salt}$${derived.toString('hex')}`;
}

async function verifyPasswordHash(plain, stored) {
  if (typeof plain !== 'string' || typeof stored !== 'string' || !stored) return false;
  if (stored.startsWith(SCRYPT_PREFIX)) {
    const parts = stored.split('$');
    if (parts.length !== 3 || !parts[1] || !parts[2]) return false;
    const [, salt, hexHash] = parts;
    const expected = Buffer.from(hexHash, 'hex');
    return new Promise((resolve) => {
      crypto.scrypt(plain, salt, expected.length || SCRYPT_KEYLEN, SCRYPT_PARAMS, (err, derived) => {
        if (err || derived.length !== expected.length) return resolve(false);
        resolve(crypto.timingSafeEqual(derived, expected));
      });
    });
  }
  return bcrypt.compare(plain, stored);
}

function needsPasswordUpgrade(stored) {
  return typeof stored === 'string' && !stored.startsWith(SCRYPT_PREFIX);
}

module.exports = {
  DUMMY_PASSWORD_HASH,
  hashPassword,
  hashPasswordSync,
  verifyPasswordHash,
  needsPasswordUpgrade,
};
