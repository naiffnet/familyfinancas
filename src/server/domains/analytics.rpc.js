/**
 * src/server/domains/analytics.rpc.js
 * Rotas RPC de Resumos do Dashboard e Inteligência Analítica / Relatórios Financeiros.
 */
module.exports = function createAnalyticsRpc(db) {
  return {
    'dashboard:getSummary': {
      access: 'payload-user-strict',
      handler: (d) => db.getDashboardSummary(d.userId, d.month, d.year),
    },
    'dashboard:getGeneralSummary': {
      access: 'payload-user',
      handler: (d) => db.getGeneralDashboardSummary(d.userId),
    },
    'dashboard:getMonthlyChart': {
      access: 'payload-user',
      handler: (d) => db.getMonthlyChart(d.userId, d.months),
    },
    'dashboard:getCategoryChart': {
      access: 'payload-user',
      handler: (d) => db.getCategoryChart(d.userId, d.month, d.year),
    },
    'reports:getCashflow': {
      access: 'payload-user',
      handler: (d) => db.getCashflow(d.userId, d.month, d.year),
    },
    'reports:getPatrimony': {
      access: 'payload-user',
      handler: (d) => db.getPatrimony(d.userId),
    },
    'reports:getInterestAudit': {
      access: 'payload-user',
      handler: (d) => db.getInterestAuditReport(d.userId, d.month, d.year),
    },
    'reports:getPredictiveCashflow': {
      access: 'payload-user',
      handler: (d) => db.getPredictiveCashflowForecast(d),
    },
    'reports:getBudget503020': {
      access: 'payload-user',
      handler: (d) => db.getBudget503020Analysis(d.userId, d.month, d.year),
    },
    'reports:getPatrimonyAllocation': {
      access: 'payload-user',
      handler: (d) => db.getPatrimonyAllocation(typeof d === 'object' ? (d.userId || d.id) : d),
    },
    'reports:getFamilyFairShare': {
      access: 'payload-user',
      handler: (d) => db.getFamilyFairShareReport(d.userId, d.month, d.year, d.mode),
    },
    'reports:getPersonalDRE': {
      access: 'payload-user',
      handler: (d) => db.getPersonalDRE(d.userId, d.month, d.year),
    },
    'reports:simulateStressScenarios': {
      access: 'payload-user',
      handler: (d) => db.simulateStressScenarios(d.userId, d),
    },
  };
};
