/**
 * src/server/domains/identity.rpc.js
 * Rotas RPC de Autenticação, Usuários, Configurações Pessoais, Permissões e Famílias.
 */
const {
  isSameFamilyUser,
  payloadUserId,
  SESSION_VIEWER,
  viewerFromSession,
  isSystemAdminSession,
  maskMemberPii,
} = require('../security');

/**
 * auth:getUsers: não-admins sempre ficam presos à própria família (familyId da sessão);
 * o visualizador é anexado via Symbol para o handler mascarar PII (LGPD).
 */
function scopeGetUsers(session, args) {
  const [first, ...rest] = args;
  let payload = {};
  if (first && typeof first === 'object') {
    payload = { familyId: first.familyId };
  } else if (first !== undefined && first !== null && first !== '') {
    payload = { familyId: first };
  }
  if (!isSystemAdminSession(session)) {
    // Sem família na sessão: força um id impossível em vez de "todas as famílias".
    payload.familyId = session.familyId || -1;
  }
  payload[SESSION_VIEWER] = viewerFromSession(session);
  return [payload, ...rest];
}

/** Só anexa o visualizador ao payload (null se não houver sessão). */
function scopeViewerOnly(session, args) {
  const [first, ...rest] = args;
  const payload = (first && typeof first === 'object') ? { ...first } : {};
  payload[SESSION_VIEWER] = viewerFromSession(session);
  return [payload, ...rest];
}

module.exports = function createIdentityRpc(db) {
  /** Ninguém além de um administrador mexe na conta de um administrador. */
  const isAdminAccount = (id) => {
    const user = db.getUserById(id);
    return !!user && (user.profile_type === 1 || user.is_system_admin === 1);
  };
  const canManageMember = (session, id) => {
    if (isSystemAdminSession(session)) return true;
    return session.profileType === 2 && isSameFamilyUser(db, id, session.familyId) && !isAdminAccount(id);
  };

  return {
    'auth:login': {
      access: 'public',
      handler: (d) => db.login(d.username, d.password),
    },
    // Quem foi cadastrado pelo responsável aceita os termos por conta própria no primeiro acesso
    'auth:acceptTerms': {
      access: 'authenticated',
      scopeArgs: scopeViewerOnly,
      handler: (d) => db.acceptTerms(d[SESSION_VIEWER].userId),
    },
    'auth:logout': {
      access: 'public',
      handler: () => ({ success: true }),
    },
    'auth:revokeOtherSessions': {
      access: 'authenticated',
      scopeArgs: scopeViewerOnly,
      handler: (d) => db.revokeOtherUserSessions(d[SESSION_VIEWER].userId, d && d._currentToken),
    },
    'auth:register': {
      access: 'public',
      // Canal público: o despachante anexa o visualizador (se houver sessão). Quotas da família
      // só são aceitas de um administrador do sistema; cadastro público usa os padrões.
      scopeArgs: scopeViewerOnly,
      handler: (d) => {
        const payload = (d && typeof d === 'object') ? { ...d } : {};
        if (!isSystemAdminSession(payload[SESSION_VIEWER])) {
          delete payload.quota_users;
          delete payload.quota_accounts;
        }
        return db.registerWithConsent(payload);
      },
    },
    'auth:getUsers': {
      access: 'authenticated',
      scopeArgs: scopeGetUsers,
      handler: (d) => {
        const viewer = (d && typeof d === 'object') ? (d[SESSION_VIEWER] || null) : null;
        const filters = (d && typeof d === 'object') ? { familyId: d.familyId } : d;
        return maskMemberPii(db.getUsers(filters), viewer);
      },
    },
    'auth:updateUser': {
      access: 'custom',
      canAccess: (session, d) => {
        if (!d || !d.id) return false;
        const isSysAdmin = isSystemAdminSession(session);
        if (!isSysAdmin) {
          if (d.is_system_admin !== undefined && Number(d.is_system_admin) !== 0) return false;
          if (d.profile_type !== undefined) {
            const requestedType = Number(d.profile_type);
            if (requestedType === 1) return false;
            if (session.profileType > 2 && requestedType !== Number(session.profileType)) return false;
          }
        }
        return Number(d.id) === Number(session.userId) || canManageMember(session, d.id);
      },
      scopeArgs: scopeViewerOnly,
      handler: async (d) => {
        // Trocar a própria senha ou a forma de recuperá-la exige a senha atual: uma sessão
        // esquecida aberta não basta para tomar a conta.
        const changesSecret = !!d.password || d.recovery_answer !== undefined || d.recovery_question !== undefined;
        if (changesSecret && Number(d.id) === Number(d[SESSION_VIEWER]?.userId)
          && !await db.verifyPassword(d.id, d.current_password)) {
          return { success: false, wrongPassword: true, error: 'Senha atual incorreta.' };
        }
        return db.updateUser(d);
      },
    },
    'auth:deleteUser': {
      access: 'custom',
      canAccess: canManageMember,
      handler: (id) => db.deleteUser(id),
    },
    'auth:deleteSelf': {
      access: 'custom',
      canAccess: (session, id) => id === session.userId,
      handler: async (userId, password) => {
        if (!await db.verifyPassword(userId, password)) {
          return { success: false, wrongPassword: true, error: 'Senha incorreta.' };
        }
        return db.deleteUserAccount(userId);
      },
    },
    'auth:updatePositions': {
      access: 'custom',
      canAccess: (session, d) => {
        if (session.profileType !== 1 && session.profileType !== 2) return false;
        if (!d || !Array.isArray(d.positions)) return false;
        for (const p of d.positions) {
          if (!p || !isSameFamilyUser(db, p.id, session.familyId)) return false;
        }
        return true;
      },
      handler: (d) => db.updateUserPositions(d.positions),
    },
    'auth:getRecoveryQuestion': {
      access: 'public',
      handler: (username) => db.getRecoveryQuestion(username),
    },
    'auth:resetPasswordWithAnswer': {
      access: 'public',
      handler: ({ username, answer, newPassword }) => db.resetPasswordWithAnswer(username, answer, newPassword),
    },
    'auth:exportMyData': {
      access: 'custom',
      canAccess: (session, userId) => userId === session.userId,
      handler: (userId) => db.exportMyData(userId),
    },
    'settings:get': {
      access: 'custom',
      canAccess: (session, d) => payloadUserId(d) === session.userId,
      handler: (d) => db.getSettings(payloadUserId(d)),
    },
    'settings:set': {
      access: 'custom',
      canAccess: (session, d) => d && d.userId === session.userId,
      handler: ({ userId, key, value }) => db.setSetting(userId, key, value),
    },
    'permissions:get': {
      access: 'custom',
      canAccess: (session, d) => Number(payloadUserId(d)) === session.userId || canManageMember(session, payloadUserId(d)),
      handler: (d) => db.getUserPermissions(payloadUserId(d)),
    },
    'permissions:update': {
      access: 'custom',
      canAccess: (session, d) => !!d && canManageMember(session, d.targetUserId),
      handler: (data) => db.updateUserPermissions(data),
    },
    'families:getAll': {
      access: 'authenticated',
      scopeArgs: scopeViewerOnly,
      handler: (d) => {
        const viewer = (d && typeof d === 'object') ? d[SESSION_VIEWER] : null;
        if (!viewer) return []; // fail-closed se chamado fora do despachante
        const all = db.getFamilies();
        if (isSystemAdminSession(viewer)) return all;
        const own = Array.isArray(all) ? all.filter(f => Number(f.id) === Number(viewer.familyId)) : [];
        // Quem não vê a família inteira recebe o nome e as cotas, sem os totais dela
        if (db.familyRights(viewer).canViewAll) return own;
        return own.map(({ account_count, transaction_count, total_expense, ...basic }) => basic);
      },
    },
    'families:create': {
      access: 'system-admin',
      handler: (d) => db.createFamily(d),
    },
    'families:update': {
      access: 'custom',
      // O responsável muda só o nome da própria família; as cotas são do administrador
      canAccess: (session, d) => !!d && (isSystemAdminSession(session)
        || (session.profileType === 2 && !!d.id && Number(d.id) === Number(session.familyId))),
      scopeArgs: scopeViewerOnly,
      handler: (d) => db.updateFamily(isSystemAdminSession(d[SESSION_VIEWER]) ? d : { id: d.id, name: d.name }),
    },
    'families:delete': {
      access: 'system-admin',
      handler: (id) => db.deleteFamily(id),
    },
    'families:checkName': {
      access: 'public',
      // Canal público: devolve apenas { exists } (sem id da família nem nome do responsável).
      handler: (name) => db.checkFamilyName(name),
    },
  };
};
