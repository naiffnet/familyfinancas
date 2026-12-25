/**
 * src/server/domains/planning-goals.rpc.js
 * Rotas RPC de Limites de Orçamento (Budgets) e Metas/Cofrinhos (Goals).
 */
const { isSameFamilyUser } = require('../security');

module.exports = function createPlanningGoalsRpc(db) {
  return {
    'budgets:getAll': {
      access: 'payload-user-strict',
      handler: (d) => db.getBudgets(d.userId, d.month, d.year),
    },
    'budgets:set': {
      access: 'custom',
      canAccess: (session, d) => !!d && isSameFamilyUser(db, d.user_id, session.familyId)
        && (!d.category_id || db.checkCategoryFamily(d.category_id, session.familyId)),
      handler: (d) => db.setBudget(d),
    },
    'goals:getAll': {
      access: 'custom',
      canAccess: (session, userId) => userId === session.userId || isSameFamilyUser(db, userId, session.familyId),
      handler: (userId) => db.getGoals(userId),
    },
    'goals:create': {
      access: 'custom',
      canAccess: (session, d) => isSameFamilyUser(db, d.user_id, session.familyId),
      handler: (d) => db.createGoal(d),
    },
    'goals:update': {
      access: 'custom',
      canAccess: (session, d) => db.checkGoalFamily(d.id, session.familyId),
      handler: (d) => db.updateGoal(d),
    },
    'goals:delete': {
      access: 'custom',
      canAccess: (session, id) => db.checkGoalFamily(id, session.familyId),
      handler: (id) => db.deleteGoal(id),
    },
    'goals:addDeposit': {
      access: 'custom',
      canAccess: (session, d) => !!d && db.checkGoalFamily(d.goal_id, session.familyId) && (!d.account_id || db.checkAccountFamily(d.account_id, session.familyId)),
      handler: (d) => db.addGoalDeposit(d),
    },
    'goals:getSimulations': {
      access: 'custom',
      canAccess: (session, d) => isSameFamilyUser(db, typeof d === 'object' ? (d.userId || d.id) : d, session),
      handler: (d) => db.getGoalSimulations(typeof d === 'object' ? (d.userId || d.id) : d),
    },
  };
};
