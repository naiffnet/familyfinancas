/**
 * src/database/helpers/queries.js
 * Trechos de SQL repetidos e escopo de leitura por perfil (administrador, família ou só o próprio).
 * Alias e colunas são sempre literais do código; valores do usuário vão em parâmetros (?).
 */
const { currentActor, isAdminActor } = require('../core/actor-context');

/** Exclui lançamentos mesclados/removidos pelo sync. `alias` = apelido da tabela na consulta ('' se não houver). */
function notDeletedSql(alias = '') {
  const col = alias ? `${alias}.is_deleted` : 'is_deleted';
  return `(${col} IS NULL OR ${col} = 0)`;
}

/** Valor líquido de um lançamento: valor + multa/juros − desconto (equivale a netAmount em JS). */
function netAmountSql(alias = '') {
  const p = alias ? `${alias}.` : '';
  return `(${p}amount + COALESCE(${p}penalty_amount,0) - COALESCE(${p}discount_amount,0))`;
}

/** Filtro de mês/ano; use com monthParams(month, year). `dateExpr` pode ser coluna ou COALESCE(...). */
function inMonthSql(dateExpr = 'date') {
  return `strftime('%m', ${dateExpr}) = ? AND strftime('%Y', ${dateExpr}) = ?`;
}

/**
 * O que o usuário pode ler: 'all' (perfil 1, ADM Geral), 'family' (can_view_all) ou 'own'.
 * `ownIfNoFamily`: quem vê tudo mas não tem família lê os próprios dados; sem a opção, não lê nada
 * (family_id = NULL nunca casa em SQL).
 * Dentro de um pedido vale também o limite de quem pediu: ler "como" outra pessoa nunca mostra
 * mais do que o próprio pedinte pode ver ('all' é só para administrador).
 * @param appDb instância do AppDatabase (usa appDb.db e appDb.getUserPermissions)
 */
function getViewerScope(appDb, userId, { ownIfNoFamily = false } = {}) {
  const user = appDb.db.prepare('SELECT family_id, profile_type FROM users WHERE id = ?').get(userId);
  const familyId = user ? user.family_id : null;
  let kind = 'own';
  const actor = currentActor();
  const asAdmin = !actor || isAdminActor(actor);
  if (!asAdmin && !appDb.familyRights(actor).canViewAll) {
    return { user, userId: actor.userId, familyId, kind };
  }
  if (user && user.profile_type === 1 && asAdmin) {
    kind = 'all';
  } else if (appDb.getUserPermissions(userId).can_view_all === 1 && (familyId || !ownIfNoFamily)) {
    kind = 'family';
  }
  return { user, userId, familyId, kind };
}

/**
 * Condição de escopo para colar no WHERE, já com o " AND " na frente.
 * Informe as colunas que identificam a família e o dono; basta uma delas casar:
 *   scopeSql(scope, ['u_tx.family_id', 'u_acc.family_id'], ['t.user_id', 'a.user_id'])
 * Retorna { sql, params }: posicione `params` conforme a ordem dos ? da consulta.
 */
function scopeSql(scope, familyColumns, ownColumns) {
  if (scope.kind === 'all') return { sql: '', params: [] };
  const isFamily = scope.kind === 'family';
  const columns = isFamily ? familyColumns : ownColumns;
  return {
    sql: ` AND (${columns.map((c) => `${c} = ?`).join(' OR ')})`,
    params: columns.map(() => (isFamily ? scope.familyId : scope.userId)),
  };
}

module.exports = { notDeletedSql, netAmountSql, inMonthSql, getViewerScope, scopeSql };
