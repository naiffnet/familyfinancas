/**
 * src/shared/rpc-manifest.js
 * Fonte Única da Verdade (Single Source of Truth) para o contrato cliente-servidor
 * entre Electron IPC (preload.js) e HTTP Web/Mobile (rpc-bridge.js).
 *
 * Modos de adaptação de argumentos (argMode):
 * - 'passthrough'     : (...args) => invoke(channel, ...args)
 * - 'none'            : () => invoke(channel)
 * - 'positionsObj'    : (positions) => invoke(channel, { positions })
 * - 'userPositions'   : (userId, positions) => invoke(channel, { userId, positions })
 * - 'settingsSet'     : (userId, key, value) => invoke(channel, { userId, key, value })
 * - 'recurringGetAll' : aceita (obj) ou (userId, type, month, year)
 * - 'recurringDelete' : (id, fromDate) => invoke(channel, { id, fromDate })
 * - 'ofxString'       : (ofxString) => invoke(channel, { ofxString })
 * - 'csvString'       : (csvString) => invoke(channel, { csvString })
 */

const CLIENT_RPC_MANIFEST = {
  server: {
    getInfo:       { channel: 'server:getInfo', argMode: 'none' },
    getMetrics:    { channel: 'server:getMetrics', argMode: 'none' },
    setLanEnabled: { channel: 'server:setLanEnabled' },
  },
  auth: {
    login:                   { channel: 'auth:login' },
    logout:                  { channel: 'auth:logout', argMode: 'none' },
    revokeOtherSessions:     { channel: 'auth:revokeOtherSessions', argMode: 'none' },
    register:                { channel: 'auth:register' },
    acceptTerms:             { channel: 'auth:acceptTerms', argMode: 'none' },
    getUsers:                { channel: 'auth:getUsers' },
    updateUser:              { channel: 'auth:updateUser' },
    deleteUser:              { channel: 'auth:deleteUser' },
    deleteSelf:              { channel: 'auth:deleteSelf' },
    updatePositions:         { channel: 'auth:updatePositions', argMode: 'positionsObj' },
    getRecoveryQuestion:     { channel: 'auth:getRecoveryQuestion' },
    resetPasswordWithAnswer: { channel: 'auth:resetPasswordWithAnswer' },
    exportMyData:            { channel: 'auth:exportMyData' },
  },
  settings: {
    get: { channel: 'settings:get' },
    set: { channel: 'settings:set', argMode: 'settingsSet' },
  },
  accounts: {
    getAll:                { channel: 'accounts:getAll' },
    getAnalytics:          { channel: 'accounts:getAnalytics' },
    getTransactions:       { channel: 'accounts:getTransactions' },
    create:                { channel: 'accounts:create' },
    update:                { channel: 'accounts:update' },
    delete:                { channel: 'accounts:delete' },
    transfer:              { channel: 'accounts:transfer' },
    reconcileOfx:          { channel: 'accounts:reconcileOfx' },
    executeReconciliation: { channel: 'accounts:executeReconciliation' },
  },
  categories: {
    getAll: { channel: 'categories:getAll' },
    create: { channel: 'categories:create' },
    update: { channel: 'categories:update' },
    delete: { channel: 'categories:delete' },
  },
  recurring: {
    getAll:               { channel: 'recurring:getAll', argMode: 'recurringGetAll' },
    create:               { channel: 'recurring:create' },
    update:               { channel: 'recurring:update' },
    delete:               { channel: 'recurring:delete', argMode: 'recurringDelete' },
    togglePriority:       { channel: 'recurring:togglePriority' },
    getMonthly:           { channel: 'recurring:getMonthly' },
    postponeInstallment:  { channel: 'recurring:postponeInstallment' },
    updatePositions:      { channel: 'recurring:updatePositions', argMode: 'userPositions' },
    getSubscriptionRadar: { channel: 'recurring:getSubscriptionRadar' },
  },
  transactions: {
    getAll:             { channel: 'transactions:getAll' },
    create:             { channel: 'transactions:create' },
    update:             { channel: 'transactions:update' },
    delete:             { channel: 'transactions:delete' },
    togglePaid:         { channel: 'transactions:togglePaid' },
    togglePaidWithDate: { channel: 'transactions:togglePaidWithDate' },
    updatePositions:    { channel: 'transactions:updatePositions', argMode: 'userPositions' },
    refund:             { channel: 'transactions:refund' },
  },
  invoices: {
    getMonthly:     { channel: 'invoices:getMonthly' },
    pay:            { channel: 'invoices:pay' },
    payPartial:     { channel: 'cards:payInvoicePartial' },
    anticipate:     { channel: 'cards:advanceInstallments' },
    getAdvanceable: { channel: 'cards:getAdvanceableInstallments' },
    advance:        { channel: 'cards:advanceInstallments' },
    renegotiate:    { channel: 'invoices:renegotiate' },
    reopen:         { channel: 'invoices:reopen' },
    recalculate:    { channel: 'invoices:recalculate' },
  },
  budgets: {
    getAll: { channel: 'budgets:getAll' },
    set:    { channel: 'budgets:set' },
  },
  goals: {
    getAll:         { channel: 'goals:getAll' },
    create:         { channel: 'goals:create' },
    update:         { channel: 'goals:update' },
    delete:         { channel: 'goals:delete' },
    addDeposit:     { channel: 'goals:addDeposit' },
    getSimulations: { channel: 'goals:getSimulations' },
  },
  loans: {
    getAll: { channel: 'loans:getAll' },
    create: { channel: 'loans:create' },
    settle: { channel: 'loans:settle' },
    delete: { channel: 'loans:delete' },
  },
  eventBudgets: {
    getAll:   { channel: 'eventBudgets:getAll' },
    create:   { channel: 'eventBudgets:create' },
    addEntry: { channel: 'eventBudgets:addEntry' },
    delete:   { channel: 'eventBudgets:delete' },
  },
  house: {
    getMine:      { channel: 'house:getMine' },
    getFamily:    { channel: 'house:getFamily' },
    getOpenBills: { channel: 'house:getOpenBills' },
    create:       { channel: 'house:create' },
    cancel:       { channel: 'house:cancel' },
    review:       { channel: 'house:review' },
    createOuting: { channel: 'house:createOuting' },
    deleteOuting: { channel: 'house:deleteOuting' },
  },
  dashboard: {
    getSummary:        { channel: 'dashboard:getSummary' },
    getGeneralSummary: { channel: 'dashboard:getGeneralSummary' },
    getMonthlyChart:   { channel: 'dashboard:getMonthlyChart' },
    getCategoryChart:  { channel: 'dashboard:getCategoryChart' },
  },
  reports: {
    getCashflow:             { channel: 'reports:getCashflow' },
    getPatrimony:            { channel: 'reports:getPatrimony' },
    getInterestAudit:        { channel: 'reports:getInterestAudit' },
    getPredictiveCashflow:   { channel: 'reports:getPredictiveCashflow' },
    getBudget503020:         { channel: 'reports:getBudget503020' },
    getPatrimonyAllocation:  { channel: 'reports:getPatrimonyAllocation' },
    getFamilyFairShare:      { channel: 'reports:getFamilyFairShare' },
    getPersonalDRE:          { channel: 'reports:getPersonalDRE' },
    simulateStressScenarios: { channel: 'reports:simulateStressScenarios' },
  },
  backup: {
    export:        { channel: 'backup:export', argMode: 'none' },
    restore:       { channel: 'backup:restore' },
    testIntegrity: { channel: 'backup:testIntegrity' },
    exportExcel:   { channel: 'backup:exportExcel' },
    exportJson:    { channel: 'backup:exportJson' },
    exportCsv:     { channel: 'backup:exportCsv' },
  },
  permissions: {
    get:    { channel: 'permissions:get' },
    update: { channel: 'permissions:update' },
  },
  families: {
    getAll:    { channel: 'families:getAll', argMode: 'none' },
    create:    { channel: 'families:create' },
    update:    { channel: 'families:update' },
    delete:    { channel: 'families:delete' },
    checkName: { channel: 'families:checkName' },
  },
  logs: {
    get:         { channel: 'server:getLogs', argMode: 'none' },
    getByFamily: { channel: 'logs:getByFamily' },
  },
  audit: {
    getLogs: { channel: 'audit:getLogs' },
  },
  importer: {
    parseOfx:    { channel: 'importer:parseOfx', argMode: 'ofxString' },
    parseCsv:    { channel: 'importer:parseCsv', argMode: 'csvString' },
    importBatch: { channel: 'importer:importBatch' },
  },
  sync: {
    getStatus:         { channel: 'sync:getStatus' },
    pushPull:          { channel: 'sync:pushPull' },
    findDuplicates:    { channel: 'sync:findDuplicates' },
    checkCandidate:    { channel: 'sync:checkCandidate' },
    mergeTransactions: { channel: 'sync:mergeTransactions' },
    mergeBatch:        { channel: 'sync:mergeBatch' },
    dismissDuplicate:  { channel: 'sync:dismissDuplicate' },
    getHistory:        { channel: 'sync:getHistory' },
  },
};

function createMethodInvoker(invoke, spec) {
  const { channel, argMode = 'passthrough' } = spec;
  switch (argMode) {
    case 'none':
      return () => invoke(channel);
    case 'positionsObj':
      return (positions) => invoke(channel, { positions });
    case 'userPositions':
      return (userId, positions) => invoke(channel, { userId, positions });
    case 'settingsSet':
      return (userId, key, value) => invoke(channel, { userId, key, value });
    case 'recurringGetAll':
      return (userId, type, month, year) => (
        typeof userId === 'object' && userId !== null
          ? invoke(channel, userId)
          : invoke(channel, { userId, type, month, year })
      );
    case 'recurringDelete':
      return (id, fromDate) => invoke(channel, { id, fromDate });
    case 'ofxString':
      return (ofxString) => invoke(channel, { ofxString });
    case 'csvString':
      return (csvString) => invoke(channel, { csvString });
    case 'passthrough':
    default:
      return (...args) => invoke(channel, ...args);
  }
}

function buildClientApiFromManifest(invoke) {
  const api = {};
  for (const [namespace, methods] of Object.entries(CLIENT_RPC_MANIFEST)) {
    api[namespace] = {};
    for (const [methodName, spec] of Object.entries(methods)) {
      api[namespace][methodName] = createMethodInvoker(invoke, spec);
    }
  }
  return api;
}

function listAllManifestChannels() {
  const channels = new Set();
  for (const methods of Object.values(CLIENT_RPC_MANIFEST)) {
    for (const spec of Object.values(methods)) {
      channels.add(spec.channel);
    }
  }
  return [...channels];
}

module.exports = {
  CLIENT_RPC_MANIFEST,
  buildClientApiFromManifest,
  listAllManifestChannels,
};
