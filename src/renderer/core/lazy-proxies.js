/**
 * src/renderer/core/lazy-proxies.js
 * Proxies das funções públicas que moram em chunks sob demanda: a primeira chamada carrega
 * o chunk e delega para a função real, que então toma o lugar do proxy em window.
 * Função de chunk chamada por outro chunk ou pelo core precisa estar aqui.
 */
(function initLazyFeatureProxies() {
  const LAZY_FUNCTIONS = {
    'planning': [
      'renderRecurring', 'openRecurringModal', 'openPayInvoiceModal', 'openEditMonthTransactionModal',
      'confirmReopenInvoice', 'openRenegotiateInvoiceModal', 'openTransactionDetailsModal', 'openAdvanceInstallmentsModal',
    ],
    'accounts': ['renderAccounts', 'openAccountHubModal', 'openAccountModal', 'openTransferModal', 'openImportStatementModal'],
    'budget-goals': ['renderBudget', 'openBudgetModal', 'renderGoals', 'openGoalModal', 'openGoalDepositModal'],
    'house': ['renderHouse', 'openHouseHelpModal'],
    'reports': ['renderReports'],
    'manual': ['renderManual'],
    'settings': ['renderSettings', 'openSettingsModal'],
    'scanner': ['openNFCeScannerModal'],
    'admin-dedup': ['renderFamilies', 'openDeduplicationModal'],
  };

  for (const [chunkName, fnNames] of Object.entries(LAZY_FUNCTIONS)) {
    for (const fnName of fnNames) {
      const proxyFn = async (...args) => {
        await ChunkLoader.load(chunkName);
        const realFn = window[fnName];
        if (typeof realFn === 'function' && realFn !== proxyFn) return realFn(...args);
      };
      window[fnName] = proxyFn;
    }
  }
})();
