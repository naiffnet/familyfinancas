/**
 * src/database/db.js
 * Ponto de entrada do banco: junta as regras de cada assunto em uma classe só.
 * A ordem importa: recorrências vêm antes de lançamentos e faturas, que as usam.
 */
const { DbCore } = require('./core/db-core');
const withFamilyUsers = require('./family/db-family-users');
const withAccounts = require('./accounts/db-accounts');
const withRecurring = require('./transactions/db-recurring');
const withTransactions = require('./transactions/db-transactions');
const withCardInvoices = require('./cards/db-card-invoices');
const withReports = require('./reports/db-reports');
const withSyncDedup = require('./sync/db-sync-dedup');
const withLoansEvents = require('./loans/db-loans-events');

class AppDatabase extends withLoansEvents(
  withSyncDedup(
    withReports(
      withCardInvoices(
        withTransactions(
          withRecurring(
            withAccounts(
              withFamilyUsers(DbCore)
            )
          )
        )
      )
    )
  )
) {}

module.exports = AppDatabase;
