/**
 * src/database/core/crypto-utils.js
 * Cifra AES-256-GCM dos dados pessoais gravados no banco. Ao ser carregado, lê o .env da raiz
 * (se existir) para process.env e valida DATA_ENCRYPTION_KEY.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Load environment variables locally if running under electron or local testing
const dotenvPath = path.join(__dirname, '..', '..', '..', '.env');
if (fs.existsSync(dotenvPath)) {
  const envContent = fs.readFileSync(dotenvPath, 'utf8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const k = trimmed.slice(0, idx).trim();
        const v = trimmed.slice(idx + 1).trim();
        // Variáveis já definidas no ambiente (ex.: secrets do Fly/Render) têm precedência sobre o .env.
        // Valores vazios no .env (como no .env.example) também não sobrescrevem nada.
        if (k && process.env[k] === undefined && v !== '') {
          process.env[k] = v;
        }
      }
    }
  }
}

const HEX_KEY_RE = /^[0-9a-fA-F]{64}$/;

/**
 * Resolve a chave AES-256-GCM (64 hex):
 * 1. DATA_ENCRYPTION_KEY no ambiente (ou .env);
 * 2. Electron empacotado (app.isPackaged) com safeStorage: lê ou gera e persiste em userData/.ff_key.enc;
 * 3. Produção sem chave válida: falha fechada;
 * 4. Desenvolvimento/testes: fallback determinístico local.
 */
function resolveEncryptionKey(env = process.env, electronMod = null) {
  let hexKey = env.DATA_ENCRYPTION_KEY;
  if (hexKey && HEX_KEY_RE.test(hexKey)) {
    return Buffer.from(hexKey, 'hex');
  }

  let electron = electronMod;
  if (!electron) {
    try { electron = require('electron'); } catch (_) { electron = null; }
  }

  if (electron && electron.app && electron.app.isPackaged === true
      && electron.safeStorage && typeof electron.safeStorage.isEncryptionAvailable === 'function'
      && electron.safeStorage.isEncryptionAvailable()) {
    const userDataDir = electron.app.getPath('userData');
    const keyFile = path.join(userDataDir, '.ff_key.enc');
    if (fs.existsSync(keyFile)) {
      const decrypted = electron.safeStorage.decryptString(fs.readFileSync(keyFile));
      if (HEX_KEY_RE.test(decrypted)) {
        return Buffer.from(decrypted, 'hex');
      }
    }
    const generated = crypto.randomBytes(32).toString('hex');
    if (!fs.existsSync(userDataDir)) {
      fs.mkdirSync(userDataDir, { recursive: true });
    }
    const encryptedBuf = electron.safeStorage.encryptString(generated);
    fs.writeFileSync(keyFile, encryptedBuf, { mode: 0o600 });
    return Buffer.from(generated, 'hex');
  }

  if (env.NODE_ENV === 'production') {
    throw new Error("ERRO CRÍTICO DE SEGURANÇA: DATA_ENCRYPTION_KEY de 64 caracteres hexadecimais é obrigatória no ambiente de produção. Gere uma chave segura com 'node scripts/generate-keys.js'.");
  } else if (env.NODE_ENV !== 'test') {
    console.warn(
      "\n[Segurança] ================================================================\n" +
      "[Segurança] AVISO: DATA_ENCRYPTION_KEY ausente/inválida. Usando chave de DESENVOLVIMENTO\n" +
      "[Segurança] FIXA E PÚBLICA: CPF/e-mail/telefone gravados assim NÃO estão protegidos.\n" +
      "[Segurança] Nunca use este modo com dados reais. Defina DATA_ENCRYPTION_KEY (64 hex).\n" +
      "[Segurança] ================================================================\n"
    );
  }
  // Deterministic 256-bit dev key derived from app secret string
  hexKey = crypto.createHash('sha256').update('financas-familia-default-dev-key').digest('hex');
  return Buffer.from(hexKey, 'hex');
}

const KEY = resolveEncryptionKey();

function encryptField(plainText) {
  if (!plainText) return null;
  try {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', KEY, iv);
    const encrypted = Buffer.concat([cipher.update(String(plainText), 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, authTag, encrypted]).toString('base64');
  } catch (err) {
    console.error("Erro ao criptografar campo:", err);
    throw new Error("Falha de segurança ao criptografar dados sensíveis.");
  }
}

/** O que não tem formato base64 com certeza não saiu de encryptField (texto puro legado). */
function isBase64(value) {
  return /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value);
}

function decryptField(payload) {
  if (!payload) return null;
  if (!isBase64(payload)) return payload;

  try {
    const raw = Buffer.from(payload, 'base64');
    if (raw.length < 28) return payload; // AES-GCM tag + IV is 28 bytes min
    const iv = raw.subarray(0, 12);
    const authTag = raw.subarray(12, 28);
    const encrypted = raw.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  } catch (err) {
    // Decryption failed (could be legacy plaintext field) - return as is!
    return payload;
  }
}

module.exports = { encryptField, decryptField, isBase64, resolveEncryptionKey };
