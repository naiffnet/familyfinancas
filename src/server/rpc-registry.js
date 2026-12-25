/**
 * src/server/rpc-registry.js
 * Compilador unificado de domínios RPC.
 * Garante em tempo de inicialização que nenhuma rota não-pública fique sem política de autorização.
 */
const { createAccessGate } = require('./access-gate');
const { runAsActor } = require('../database/core/actor-context');
const { PUBLIC_CHANNELS, isSameFamilyUser, isSystemAdminSession } = require('./security');
const createIdentityRpc = require('./domains/identity.rpc');
const createLedgerRpc = require('./domains/ledger.rpc');
const createPlanningGoalsRpc = require('./domains/planning-goals.rpc');
const createHouseRpc = require('./domains/house.rpc');
const createAnalyticsRpc = require('./domains/analytics.rpc');
const createSyncSystemRpc = require('./domains/sync-system.rpc');

/**
 * Políticas de acesso declaráveis em `access`:
 * - 'public'              : sem sessão
 * - 'authenticated'       : qualquer sessão válida
 * - 'system-admin'        : administrador do sistema
 * - 'family-admin'        : administrador do sistema ou responsável (perfil 2)
 * - 'family-user'         : o 1º argumento (id ou objeto) é um usuário da família; admin sempre passa
 * - 'payload-user'        : idem, lendo só o campo userId do payload
 * - 'payload-user-strict' : payload.userId precisa ser da família da sessão, inclusive para o admin
 * - 'custom'              : regra própria em canAccess(session, ...args)
 */
function compileAccessPolicy(db, channel, spec) {
  switch (spec.access) {
    case 'public':
      return null;
    case 'authenticated':
      return (session) => !!session;
    case 'system-admin':
      return isSystemAdminSession;
    case 'family-admin':
      return (session) => isSystemAdminSession(session) || !!(session && session.profileType === 2);
    case 'family-user':
      return (session, arg) => isSameFamilyUser(db, arg, session);
    case 'payload-user':
      return (session, d) => isSameFamilyUser(db, d ? d.userId : null, session);
    case 'payload-user-strict':
      return (session, d) => isSameFamilyUser(db, d.userId, session.familyId);
    case 'custom':
      if (typeof spec.canAccess !== 'function') {
        throw new Error(`[RPC Registry] Canal "${channel}" usa access='custom' mas não definiu canAccess()`);
      }
      return spec.canAccess;
    default:
      throw new Error(`[RPC Registry] Canal "${channel}" possui política access inválida: "${spec.access}"`);
  }
}

function createRpcRegistry(db) {
  const domainSpecs = {
    ...createIdentityRpc(db),
    ...createLedgerRpc(db),
    ...createPlanningGoalsRpc(db),
    ...createHouseRpc(db),
    ...createAnalyticsRpc(db),
    ...createSyncSystemRpc(db),
  };

  const handlers = {};
  const ownershipChecks = {};
  const argScopers = {};
  const passesGate = createAccessGate(db);

  for (const [channel, spec] of Object.entries(domainSpecs)) {
    if (!spec || typeof spec.handler !== 'function') {
      throw new Error(`[RPC Registry] Canal "${channel}" sem função handler válida.`);
    }
    handlers[channel] = spec.handler;

    // scopeArgs(session, args) -> args: reescreve campos de escopo (ex.: familyId) a partir
    // da sessão autenticada, para que o handler nunca confie no valor enviado pelo cliente.
    if (spec.scopeArgs !== undefined) {
      if (typeof spec.scopeArgs !== 'function') {
        throw new Error(`[RPC Registry] Canal "${channel}" possui scopeArgs inválido.`);
      }
      argScopers[channel] = spec.scopeArgs;
    }

    const checkFn = compileAccessPolicy(db, channel, spec);
    if (checkFn) {
      // A trava central confere todos os ids do pedido; a política do canal decide o resto.
      ownershipChecks[channel] = (session, ...args) => passesGate(channel, session, args) && !!checkFn(session, ...args);
    } else {
      PUBLIC_CHANNELS.add(channel);
    }
  }

  return {
    definitions: domainSpecs,
    handlers,
    ownershipChecks,
    argScopers,
  };
}

/**
 * Aplica o scopeArgs do canal (se houver). Deve ser chamado pelos despachantes
 * (Express e Electron IPC) depois da checagem de acesso e antes do handler.
 */
function applyArgScope(argScopers, channel, session, args) {
  const list = Array.isArray(args) ? args : [];
  const scoper = argScopers[channel];
  if (!scoper) return list;
  const scoped = scoper(session, list);
  return Array.isArray(scoped) ? scoped : list;
}

function buildHandlers(db) {
  return createRpcRegistry(db).handlers;
}

function createOwnershipChecks(db) {
  return createRpcRegistry(db).ownershipChecks;
}

module.exports = {
  createRpcRegistry,
  buildHandlers,
  createOwnershipChecks,
  applyArgScope,
  runAsActor,
};
