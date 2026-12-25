/**
 * src/database/reports/db-reports.js
 * Composição dos subdomínios de Relatórios, Dashboard, Orçamento/Metas e Projeções.
 */
const withDashboardQueries = require('./dashboard-queries');
const withBudgetsGoals = require('./budgets-goals');
const withFinancialAnalytics = require('./financial-analytics');
const withForecastingEngine = require('./forecasting-engine');

module.exports = (Base) =>
  withForecastingEngine(
    withFinancialAnalytics(
      withBudgetsGoals(
        withDashboardQueries(Base)
      )
    )
  );
