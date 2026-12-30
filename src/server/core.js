/**
 * src/server/core.js
 * Servidor HTTP Express enxuto: Segurança HTTP (Helmet/CORS/RateLimit),
 * Cookies de Sessão HttpOnly, Arquivos Estáticos e Despachante RPC unificado.
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const helmet = require('helmet');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const logger = require('./logger');
const { validateRpcArgs, isBadPayloadError } = require('./rpc-validators');

const {
  PUBLIC_CHANNELS,
  SENSITIVE_CHANNELS,
  safeCompare,
  extractSessionToken,
  setSessionCookie,
  clearSessionCookie,
  checkLoginLock,
  loginAttemptKey,
  recordAttemptResult,
  clientIp: clientIpOf,
  isSameFamilyUser,
  canRegisterIntoFamily,
  parseAllowedOrigins,
  isOriginAllowed,
} = require('./security');
const {
  createRpcRegistry,
  buildHandlers,
  createOwnershipChecks,
  applyArgScope,
  runAsActor,
} = require('./rpc-registry');

const RENDERER_DIR = path.join(__dirname, '..', 'renderer');
const HTML_CACHE_CONTROL = 'no-store, no-cache, must-revalidate, proxy-revalidate';

// Mensagens genéricas: não revelam se o usuário existe (evita enumeração de contas).
const GENERIC_LOCK_MESSAGE = 'Muitas tentativas incorretas. Tente novamente em alguns minutos.';
const GENERIC_SERVER_ERROR = 'Erro interno do servidor. Tente novamente mais tarde.';

function createExpressApp(db) {
  const app = express();
  const { handlers, ownershipChecks, argScopers } = createRpcRegistry(db);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
      }
    },
    crossOriginEmbedderPolicy: false,
  }));

  app.use((req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=(), usb=()');
    next();
  });

  // Atrás de um proxy: req.ip vem do X-Forwarded-For (no Fly.io, ver clientIp em security.js).
  app.set('trust proxy', 1);

  // Allowlist exata (CORS_ORIGINS) + localhost/LAN privada via URL parse estrito.
  const allowedOrigins = parseAllowedOrigins(process.env.CORS_ORIGINS);
  const corsOptions = {
    origin: (origin, callback) => {
      // Origem não permitida: não envia cabeçalhos CORS (o navegador bloqueia), sem gerar erro 500.
      callback(null, isOriginAllowed(origin, allowedOrigins));
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  };
  app.use(cors(corsOptions));
  // SEC-05: 15 MB só para sessões autenticadas (backup/OFX/CSV); anônimos limitados a 1 MB (protege VM 256 MB).
  const smallJson = express.json({ limit: '1mb' });
  const largeJson = express.json({ limit: '15mb' });
  app.use((req, res, next) => (extractSessionToken(req) ? largeJson : smallJson)(req, res, next));

  app.get(['/health', '/healthz'], (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/favicon.ico', (req, res) => {
    const iconPath = path.join(RENDERER_DIR, 'icon-192.png');
    if (fs.existsSync(iconPath)) {
      res.sendFile(iconPath);
    } else {
      res.status(204).end();
    }
  });

  app.use('/js/vendor', express.static(path.join(RENDERER_DIR, 'js', 'vendor'), {
    maxAge: '30d',
    immutable: true,
  }));

  app.use(express.static(RENDERER_DIR, {
    maxAge: 0,
    etag: true,
    lastModified: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', HTML_CACHE_CONTROL);
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      } else if (/\.(png|jpg|jpeg|svg|webp|ico|woff2?)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=604800');
      } else {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      }
    }
  }));

  const keyGenerator = (req) => ipKeyGenerator(clientIpOf(req));
  const generalLimiter = rateLimit({
    keyGenerator,
    windowMs: 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitos toques seguidos. Espere 1 minuto e tente de novo.' }
  });
  app.use('/api/', generalLimiter);

  // Senha certa não conta nas 10 tentativas (a família divide o mesmo Wi-Fi), só no teto de 40 logins
  const authLimits = [40, 10].map(max => rateLimit({
    keyGenerator,
    windowMs: 15 * 60 * 1000,
    max,
    skipSuccessfulRequests: max === 10,
    requestWasSuccessful: (req, res) => res.locals.loggedIn === true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas tentativas de autenticação. Tente novamente em 15 minutos.' }
  }));
  const [loginCeiling, failedAttempts] = authLimits;

  const sensitiveChannelLimiter = (req, res, next) => {
    const { channel } = req.body || {};
    if (channel && SENSITIVE_CHANNELS.has(channel)) {
      return loginCeiling(req, res, (err) => (err ? next(err) : failedAttempts(req, res, next)));
    }
    next();
  };

  const adminKeyLimiter = rateLimit({
    keyGenerator,
    windowMs: 15 * 60 * 1000,
    max: 5,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas tentativas. Tente novamente em 15 minutos.' }
  });

  app.get('/api/admin/backup', adminKeyLimiter, async (req, res) => {
    const adminKey = req.headers['x-admin-key'];
    const expectedKey = process.env.ADMIN_OPERATION_KEY;
    if (!expectedKey || expectedKey.length < 16) {
      console.error('[Segurança] ADMIN_OPERATION_KEY não está configurada ou é muito curta.');
      return res.status(500).json({ error: 'Erro interno de configuração do servidor.' });
    }
    if (!adminKey || !safeCompare(adminKey, expectedKey)) {
      return res.status(403).json({ error: 'Acesso negado.' });
    }
    if (!fs.existsSync(db.dbPath)) {
      return res.status(404).json({ error: 'Banco de dados não encontrado.' });
    }
    const tmpPath = path.join(os.tmpdir(), `ff-admin-backup-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.db`);
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      for (const suffix of ['', '-wal', '-shm']) {
        try { if (fs.existsSync(tmpPath + suffix)) fs.unlinkSync(tmpPath + suffix); } catch (_) {}
      }
    };
    try {
      await db.backup(tmpPath);
      res.setHeader('Content-Type', 'application/x-sqlite3');
      res.setHeader('Content-Disposition', `attachment; filename="backup-financeiro-${new Date().toISOString().split('T')[0]}.db"`);
      res.on('finish', cleanup);
      res.on('close', cleanup);
      res.sendFile(tmpPath, (err) => {
        cleanup();
        if (err && !res.headersSent) {
          logger.error('Erro ao enviar backup administrativo', { err });
          res.status(500).json({ error: GENERIC_SERVER_ERROR });
        }
      });
    } catch (err) {
      cleanup();
      logger.error('Erro ao gerar snapshot WAL-safe do backup administrativo', { err });
      if (!res.headersSent) {
        res.status(500).json({ error: GENERIC_SERVER_ERROR });
      }
    }
  });

  // SEC-03: defesa em profundidade contra CSRF — rejeita Origin não autorizado no servidor (HTTP 403).
  const enforceAllowedOrigin = (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && !isOriginAllowed(origin, allowedOrigins)) {
      return res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    }
    next();
  };

  app.post('/api/rpc', enforceAllowedOrigin, sensitiveChannelLimiter, async (req, res) => {
    if (db._isRestoring) {
      return res.status(503).json({ error: 'Estamos recuperando os dados. Tente de novo em alguns minutos.' });
    }
    const { channel } = req.body || {};
    let { args } = req.body || {};
    if (typeof channel !== 'string' || !Object.prototype.hasOwnProperty.call(handlers, channel)) {
      return res.status(404).json({ error: 'Canal RPC não encontrado.' });
    }
    const handler = handlers[channel];
    const validationError = validateRpcArgs(channel, args);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const token = extractSessionToken(req);
    const session = token ? db.getSession(token) : null;

    if (channel === 'auth:register') {
      const regData = (args && args[0]) || {};
      if (regData.familyId && !canRegisterIntoFamily(session, regData.familyId)) {
        return res.status(403).json({ error: 'Acesso negado: apenas responsáveis autenticados podem adicionar membros à família.' });
      }
    }

    if (!PUBLIC_CHANNELS.has(channel)) {
      if (!session) {
        return res.status(401).json({ error: 'Sessão expirada. Faça login novamente.' });
      }

      const checkFn = ownershipChecks[channel];
      if (!checkFn) {
        return res.status(403).json({ error: 'Acesso negado a este recurso' });
      }
      try {
        const hasAccess = checkFn(session, ...(args || []));
        if (!hasAccess) {
          return res.status(403).json({ error: 'Acesso negado a este recurso' });
        }
      } catch (err) {
        console.error(`Erro na checagem de posse para ${channel}:`, err);
        return res.status(403).json({ error: 'Erro de autorização' });
      }
    }

    // scopeArgs também roda em canais públicos (ex.: auth:register recebe o visualizador, se houver sessão).
    args = applyArgScope(argScopers, channel, session, args);

    // Bloqueio por tentativas erradas: login, pergunta secreta e senha atual.
    const clientIp = clientIpOf(req);
    const attemptKey = loginAttemptKey(channel, args, session);
    if (attemptKey) {
      const lockCheck = checkLoginLock(attemptKey, clientIp);
      if (!lockCheck.allowed) {
        return res.status(429).json({ error: `${GENERIC_LOCK_MESSAGE} (${lockCheck.lockTimeLeft}s)` });
      }
    }

    try {
      if (channel === 'auth:revokeOtherSessions') {
        const revoked = db.revokeOtherUserSessions(session.userId, token);
        return res.json({ result: revoked });
      }
      const result = await runAsActor(session, () => handler(...args), { ip: clientIp });

      if (channel === 'auth:logout') {
        if (token) {
          db.deleteSession(token);
        }
        clearSessionCookie(req, res);
        return res.json({ result: { success: true } });
      }

      recordAttemptResult(channel, attemptKey, result, clientIp);

      if (channel === 'auth:login' && result && result.success) {
        // O token vai somente no cookie HttpOnly (nunca no corpo JSON, fora do alcance de XSS).
        const sessionToken = db.createSession(result.user);
        setSessionCookie(req, res, sessionToken);
        res.locals.loggedIn = true;
      }

      res.json({ result });
    } catch (err) {
      // Tipo errado, campo faltando ou registro em uso: o pedido é que está errado, não o servidor
      if (isBadPayloadError(err)) {
        logger.warn('Pedido RPC recusado', { channel, err });
        return res.status(400).json({ error: 'Não deu para salvar. Confira os dados: algo está errado ou já existe.' });
      }
      // Detalhes do erro ficam só no log estruturado sem PII; o cliente recebe mensagem genérica + ID de correlação.
      const errorId = logger.newCorrelationId();
      logger.error('Erro interno no despachante RPC', { errorId, channel, err });
      res.status(500).json({ error: GENERIC_SERVER_ERROR, errorId });
    }
  });

  // Tratador final: evita que erros de middleware (JSON inválido, payload grande) vazem stack trace.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = Number(err && (err.status || err.statusCode)) || 500;
    if (status >= 500) console.error('[HTTP] Erro não tratado:', err);
    res.status(status).json({ error: status >= 500 ? GENERIC_SERVER_ERROR : 'Requisição inválida.' });
  });

  return { app, handlers, ownershipChecks, argScopers };
}

module.exports = {
  createExpressApp,
  createRpcRegistry,
  createOwnershipChecks,
  applyArgScope,
  runAsActor,
  buildHandlers,
  PUBLIC_CHANNELS,
  isSameFamilyUser,
  canRegisterIntoFamily,
};
