/**
 * src/server/core.js
 * Servidor HTTP Express enxuto: Segurança HTTP (Helmet/CORS/RateLimit),
 * Cookies de Sessão HttpOnly, Arquivos Estáticos e Despachante RPC unificado.
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const logger = require('./logger');
const { validateRpcArgs } = require('./rpc-validators');

const {
  PUBLIC_CHANNELS,
  SENSITIVE_CHANNELS,
  safeCompare,
  extractSessionToken,
  setSessionCookie,
  clearSessionCookie,
  recordLoginAttempt,
  checkLoginLock,
  loginAttemptKey,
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

  // Atrás do proxy do Fly.io/Render: usa o primeiro X-Forwarded-For como req.ip
  // (necessário para o rate limit por IP e para o bloqueio usuário+IP).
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
  app.use(express.json({ limit: '15mb' }));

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

  app.get('/', (req, res) => {
    res.setHeader('Cache-Control', HTML_CACHE_CONTROL);
    res.sendFile(path.join(RENDERER_DIR, 'app.html'));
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

  const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas requisições. Tente novamente em 1 minuto.' }
  });
  app.use('/api/', generalLimiter);

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Muitas tentativas de autenticação. Tente novamente em 15 minutos.' }
  });

  const sensitiveChannelLimiter = (req, res, next) => {
    const { channel } = req.body || {};
    if (channel && SENSITIVE_CHANNELS.has(channel)) {
      return authLimiter(req, res, next);
    }
    next();
  };

  app.get('/api/admin/backup', (req, res) => {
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
    res.setHeader('Content-Type', 'application/x-sqlite3');
    res.setHeader('Content-Disposition', `attachment; filename="backup-financeiro-${new Date().toISOString().split('T')[0]}.db"`);
    res.sendFile(db.dbPath);
  });

  app.post('/api/rpc', sensitiveChannelLimiter, async (req, res) => {
    if (db._isRestoring) {
      return res.status(503).json({ error: 'Banco de dados em restauração. Tente novamente em instantes.' });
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

    // Bloqueio por usuário+IP para login e redefinição de senha por pergunta secreta.
    const clientIp = req.ip || '';
    const attemptKey = loginAttemptKey(channel, args);
    if (attemptKey) {
      const lockCheck = checkLoginLock(attemptKey, clientIp);
      if (!lockCheck.allowed) {
        return res.status(429).json({ error: `${GENERIC_LOCK_MESSAGE} (${lockCheck.lockTimeLeft}s)` });
      }
    }

    try {
      const result = await handler(...args);

      if (channel === 'auth:logout') {
        if (token) {
          db.deleteSession(token);
        }
        clearSessionCookie(req, res);
        return res.json({ result: { success: true } });
      }

      if (attemptKey) {
        recordLoginAttempt(attemptKey, !!(result && result.success), clientIp);
      }

      if (channel === 'auth:login' && result && result.success) {
        // O token vai somente no cookie HttpOnly (nunca no corpo JSON, fora do alcance de XSS).
        const sessionToken = db.createSession(result.user);
        setSessionCookie(req, res, sessionToken);
      }

      res.json({ result });
    } catch (err) {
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
  buildHandlers,
  PUBLIC_CHANNELS,
  isSameFamilyUser,
  canRegisterIntoFamily,
};
