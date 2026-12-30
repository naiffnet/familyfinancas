/**
 * src/server/security.js
 * Primitivas de autenticação, sessão HttpOnly, proteção contra brute-force e RBAC/IDOR familiar.
 */
const crypto = require('crypto');
const net = require('net');
const { maskUserPii } = require('../shared/pii-mask');

const SESSION_COOKIE_NAME = 'ff_session';
const SESSION_COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 dias

const PUBLIC_CHANNELS = new Set([
  'auth:login',
  'auth:register',
  'auth:getRecoveryQuestion',
  'auth:resetPasswordWithAnswer',
  'families:checkName',
  'server:getInfo',
  'auth:logout',
]);

const SENSITIVE_CHANNELS = new Set([
  'auth:login',
  'auth:register',
  'auth:getRecoveryQuestion',
  'auth:resetPasswordWithAnswer',
  'families:checkName',
]);

function safeCompare(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function parseCookies(req) {
  const header = req && req.headers ? req.headers.cookie : '';
  const cookies = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch (e) {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

function extractSessionToken(req) {
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookies(req);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function writeSessionCookie(req, res, value, maxAge) {
  const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${maxAge}`,
  ];
  if (isSecure) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function setSessionCookie(req, res, token) {
  writeSessionCookie(req, res, token, SESSION_COOKIE_MAX_AGE);
}

function clearSessionCookie(req, res) {
  writeSessionCookie(req, res, '', 0);
}

// Bloqueio temporário por tentativas erradas, em duas contagens:
//  - usuário + IP: 5 erros travam aquele aparelho por 5 minutos;
//  - usuário, somando todos os IPs: impede quem troca de endereço a cada tentativa. Um IP que já
//    entrou com sucesso nessa conta não é afetado, então um estranho não tranca o dono para fora.
// Na recuperação por pergunta secreta a segunda contagem é bem mais curta e não tem exceção.
const loginAttempts = new Map();
const knownIps = new Map();
const MINUTE_MS = 60 * 1000;
const PER_IP_LIMIT = { max: 5, lockMs: 5 * MINUTE_MS, windowMs: 15 * MINUTE_MS };
const PER_USER_LIMIT = { max: 20, lockMs: 15 * MINUTE_MS, windowMs: 15 * MINUTE_MS };
const RESET_LIMIT = { max: 5, lockMs: 60 * MINUTE_MS, windowMs: 60 * MINUTE_MS };
const MAX_TRACKED_KEYS = 10000;
const MAX_KNOWN_IPS = 20;

const normalizeKey = (key) => String(key || '').trim().toLowerCase();

/** Descarta o que venceu e, se ainda estiver cheio, os registros mais antigos. */
function pruneAttempts(now) {
  if (loginAttempts.size < MAX_TRACKED_KEYS) return;
  for (const [key, attempt] of loginAttempts) {
    if (attempt.lockUntil <= now && now > attempt.expiresAt) loginAttempts.delete(key);
  }
  for (const key of loginAttempts.keys()) {
    if (loginAttempts.size < MAX_TRACKED_KEYS) break;
    loginAttempts.delete(key);
  }
}

function countFailure(key, limit, now) {
  let attempt = loginAttempts.get(key);
  if (attempt && attempt.lockUntil > now) return;
  if (!attempt || now > attempt.expiresAt) attempt = { count: 0, lockUntil: 0 };
  attempt.count++;
  attempt.expiresAt = now + limit.windowMs;
  if (attempt.count >= limit.max) {
    attempt.lockUntil = now + limit.lockMs;
    attempt.count = 0;
  }
  loginAttempts.set(key, attempt);
}

function recordLoginAttempt(username, success, ip = '') {
  const now = Date.now();
  const user = normalizeKey(username);
  if (success) {
    loginAttempts.delete(`${user}|${ip}`);
    loginAttempts.delete(user);
    const ips = [ip, ...(knownIps.get(user) || []).filter(known => known !== ip)];
    knownIps.set(user, ips.slice(0, MAX_KNOWN_IPS));
    if (knownIps.size > MAX_TRACKED_KEYS) knownIps.delete(knownIps.keys().next().value);
    return;
  }
  pruneAttempts(now);
  countFailure(`${user}|${ip}`, PER_IP_LIMIT, now);
  countFailure(user, user.startsWith('reset:') ? RESET_LIMIT : PER_USER_LIMIT, now);
}

function checkLoginLock(username, ip = '') {
  const now = Date.now();
  const user = normalizeKey(username);
  const isKnownIp = !user.startsWith('reset:') && (knownIps.get(user) || []).includes(ip);
  const lockedUntil = Math.max(
    loginAttempts.get(`${user}|${ip}`)?.lockUntil || 0,
    isKnownIp ? 0 : (loginAttempts.get(user)?.lockUntil || 0)
  );
  return lockedUntil > now
    ? { allowed: false, lockTimeLeft: Math.ceil((lockedUntil - now) / 1000) }
    : { allowed: true };
}

/**
 * Chave de bloqueio dos canais sujeitos a força bruta: login, redefinição por pergunta secreta e
 * os que pedem a senha atual de quem já entrou. null quando o canal não é protegido.
 */
function loginAttemptKey(channel, args, session) {
  if (channel === 'auth:updateUser' || channel === 'auth:deleteSelf') {
    return session ? `senha-atual:${session.userId}` : null;
  }
  if (channel !== 'auth:login' && channel !== 'auth:resetPasswordWithAnswer') return null;
  const { username } = (args && args[0]) || {};
  if (!username) return null;
  return channel === 'auth:login' ? String(username) : `reset:${username}`;
}

/** Registra o resultado de um canal protegido; erro que não seja de senha não conta como tentativa. */
function recordAttemptResult(channel, attemptKey, result, ip) {
  if (!attemptKey) return;
  const success = !!(result && result.success);
  const wrongSecret = SENSITIVE_CHANNELS.has(channel) ? !success : !!(result && result.wrongPassword);
  if (success || wrongSecret) recordLoginAttempt(attemptKey, success, ip);
}

/** Rodando na nuvem, onde o mesmo servidor atende várias famílias (e não no computador de uma). */
const isHostedServer = () => !!process.env.FLY_APP_NAME;

/**
 * Endereço de quem fez o pedido. No Fly.io o último X-Forwarded-For é do próprio Fly; o do
 * visitante vem em Fly-Client-IP. Sem isso, todos os visitantes dividiriam o mesmo limite.
 */
function clientIp(req) {
  const flyIp = isHostedServer() && req.headers['fly-client-ip'];
  return flyIp && net.isIP(String(flyIp)) ? String(flyIp) : (req.ip || '');
}

// Chave Symbol usada pelo scopeArgs para entregar ao handler quem está consultando.
// Como payloads chegam via JSON (HTTP) ou structured clone (IPC), o cliente não consegue forjá-la.
const SESSION_VIEWER = Symbol('sessionViewer');

function viewerFromSession(session) {
  if (!session) return null;
  return {
    userId: session.userId,
    familyId: session.familyId,
    profileType: session.profileType,
    isSystemAdmin: session.isSystemAdmin,
  };
}

function isSystemAdminSession(session) {
  return !!(session && (session.isSystemAdmin === 1 || session.profileType === 1));
}

/**
 * LGPD: CPF/e-mail/telefone de outros membros só podem ser vistos pelo próprio titular,
 * pelo responsável (perfil 2) da mesma família ou pelo administrador do sistema.
 * Sem sessão/visualizador conhecido, mascara os dados de todos (fail-closed).
 */
function canViewMemberPii(viewer, member) {
  if (!viewer || !member) return false;
  if (isSystemAdminSession(viewer)) return true;
  if (Number(viewer.userId) === Number(member.id)) return true;
  if (Number(viewer.profileType) === 2 && viewer.familyId && Number(viewer.familyId) === Number(member.family_id)) return true;
  return false;
}

function maskMemberPii(users, viewer) {
  if (!Array.isArray(users)) return users;
  return users.map((u) => {
    if (!u || canViewMemberPii(viewer, u)) return u;
    return maskUserPii(u);
  });
}

/**
 * CORS estrito: allowlist exata (env CORS_ORIGINS, separado por vírgula), localhost/127.0.0.1
 * em qualquer porta e IPs privados de LAN (10/8, 172.16/12, 192.168/16) — sempre via URL parse,
 * nunca por prefixo/sufixo de string (evita http://10.evil.com, localhost.evil.com, *.fly.dev).
 */
function parseAllowedOrigins(raw) {
  return new Set(String(raw || '')
    .split(',')
    .map(s => s.trim().replace(/\/+$/, '').toLowerCase())
    .filter(Boolean));
}

function isPrivateLanIPv4(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return false;
  const o = m.slice(1).map(Number);
  if (o.some(n => n > 255)) return false;
  if (o[0] === 10) return true;
  if (o[0] === 192 && o[1] === 168) return true;
  if (o[0] === 172 && o[1] >= 16 && o[1] <= 31) return true;
  return false;
}

function isOriginAllowed(origin, allowList = parseAllowedOrigins(process.env.CORS_ORIGINS)) {
  if (!origin) return true; // requisições same-origin/não-browser não enviam Origin
  let url;
  try {
    url = new URL(origin);
  } catch (e) {
    return false;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  if (url.username || url.password) return false;
  if (url.pathname !== '/' || url.search || url.hash) return false;
  const normalized = url.origin.toLowerCase();
  if (allowList.has(normalized)) return true;
  // Na nuvem só vale a lista; rede local e localhost são do app instalado no computador
  if (isHostedServer()) return false;
  const host = url.hostname.toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return true;
  if (isPrivateLanIPv4(host)) return true;
  return false;
}

/** Id do usuário em argumentos que chegam como id puro ou como objeto { userId | id }. */
function payloadUserId(d) {
  return (typeof d === 'object' && d !== null) ? (d.userId || d.id) : d;
}

/**
 * O usuário pertence à família? Com a SESSÃO no 3º argumento, o administrador do sistema e o
 * próprio usuário passam sempre; com o familyId puro, vale só a comparação de família.
 */
function isSameFamilyUser(db, userId, sessionOrFamilyId) {
  if (sessionOrFamilyId === null || sessionOrFamilyId === undefined) return false;
  const session = typeof sessionOrFamilyId === 'object' ? sessionOrFamilyId : null;
  if (isSystemAdminSession(session)) return true;

  if (userId === null || userId === undefined) return false;
  const cleanUserId = typeof userId === 'object'
    ? (userId.userId || userId.user_id || userId.id)
    : userId;
  if (!cleanUserId) return false;
  if (session && Number(cleanUserId) === Number(session.userId)) return true;

  const target = db.getUserById(cleanUserId);
  if (!target || !target.family_id) return false;

  const expectedFamilyId = session ? session.familyId : sessionOrFamilyId;
  if (!expectedFamilyId) return false;
  return Number(target.family_id) === Number(expectedFamilyId);
}

function canRegisterIntoFamily(session, familyId) {
  if (!familyId) return true;
  if (!session) return false;
  if (isSystemAdminSession(session)) return true;
  return session.profileType === 2 && Number(session.familyId) === Number(familyId);
}

module.exports = {
  SESSION_COOKIE_NAME,
  PUBLIC_CHANNELS,
  SENSITIVE_CHANNELS,
  safeCompare,
  parseCookies,
  extractSessionToken,
  setSessionCookie,
  clearSessionCookie,
  recordLoginAttempt,
  checkLoginLock,
  loginAttemptKey,
  recordAttemptResult,
  isHostedServer,
  clientIp,
  payloadUserId,
  isSameFamilyUser,
  canRegisterIntoFamily,
  SESSION_VIEWER,
  viewerFromSession,
  isSystemAdminSession,
  canViewMemberPii,
  maskMemberPii,
  parseAllowedOrigins,
  isPrivateLanIPv4,
  isOriginAllowed,
};
