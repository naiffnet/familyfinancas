/**
 * scripts/concat-modules.js
 * Compilador Modular Multi-Bundle & Code-Splitting do FinançasFamília (v6.0)
 *
 * Responsabilidades:
 * 1. Empacota `src/desktop/preload.entry.js` + `src/shared/rpc-manifest.js` -> `src/desktop/preload.js` (compatível com Electron sandbox).
 * 2. Empacota o Core Shell do Renderer (`src/renderer/app.bundle.js`) contendo apenas Login, Shell, Dashboard e Quick Entry.
 * 3. Compila os Feature Chunks sob demanda em `src/renderer/chunks/*.chunk.js` com escopo isolado (IIFE) e registro de exports.
 * 4. Compila os módulos de CSS (Design Tokens + UI Components + Feature CSS) em `src/renderer/style.css`.
 * 5. Audita que nenhum arquivo-fonte ultrapasse o teto arquitetural de linhas.
 *
 * Uso: `--check` compara sem gravar (CI), `--watch` reconstrói a cada alteração, `--no-minify` para depurar.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

let esbuild = null;
try {
  esbuild = require('esbuild');
} catch (e) {
  // Fallback sem minificação caso devDependencies não estejam presentes
}

const ROOT = path.join(__dirname, '..');
const RENDERER = path.join(ROOT, 'src', 'renderer');
const CHUNKS_DIR = path.join(RENDERER, 'chunks');
const NO_MINIFY = process.argv.includes('--no-minify');
const CHECK_MODE = process.argv.includes('--check');
const MAX_LINES_GUARD = 960;

// 1. Módulos do Core Bundle (Carregamento Imediato: Login + Home + Quick Entry)
const CORE_MODULES = [
  'core/chunk-loader.js',
  'core/state-store.js',
  'core/catalogs.js',
  'core/bank-calendar.js',
  'core/title-suggester.js',
  'core/router.js',
  'core/lazy-proxies.js',
  'ui/avatars.js',
  'ui/shared-helpers.js',
  'ui/physical-card/physical-card.js',
  'ui/charts/category-chart.js',
  'ui/feedback/sound-haptics.js',
  'ui/feedback/duplicate-checker.js',
  'features/coach/financial-coach.js',
  'features/dashboard/dashboard-simple.js',
  'features/dashboard/cacula-dashboard.js',
  'features/dashboard/dashboard-page.js',
  'features/quick-entry/mobile-shell.js',
  'features/quick-entry/mobile-quick-entry.js',
  'features/quick-entry/avulso-modal.js',
  'features/quick-entry/payment-modal.js',
  'features/auth/auth-forms.js',
  'features/auth/signup-wizard.js',
  'features/auth/user-modals.js',
  'features/auth/app-session.js',
  'features/auth/cloud-sync-service.js',
  'features/auth/lgpd-theme-init.js',
];

// 2. Definição dos Feature Chunks Carregados sob Demanda (Code-Splitting)
const LAZY_CHUNKS = {
  'planning': {
    files: [
      'features/planning/planning-simple.js',
      'features/planning/planning-entry-row.js',
      'features/planning/planning-calendar.js',
      'features/planning/planning-page.js',
      'features/planning/planning-dialogs.js',
      'features/planning/planning-invoices.js',
      'features/planning/planning-actions.js',
      'features/planning/transaction-details-modal.js',
      'features/planning/recurring-modal.js',
    ],
    exports: [
      'renderRecurring',
      'openRecurringModal',
      'openPayInvoiceModal',
      'openEditMonthTransactionModal',
      'confirmReopenInvoice',
      'openRenegotiateInvoiceModal',
      'openTransactionDetailsModal',
      'openAdvanceInstallmentsModal',
    ],
  },
  'accounts': {
    files: [
      'features/accounts/accounts-simple.js',
      'features/accounts/accounts-page.js',
      'features/accounts/account-hub-modal.js',
      'features/accounts/account-hub-edit.js',
      'features/accounts/account-modals.js',
      'features/accounts/import-statement-modal.js',
    ],
    exports: [
      'renderAccounts',
      'openAccountHubModal',
      'openAccountModal',
      'openTransferModal',
      'openImportStatementModal',
    ],
  },
  'budget-goals': {
    files: [
      'features/budget/event-budgets-section.js',
      'features/budget/budget-page.js',
      'features/goals/loans-section.js',
      'features/goals/goals-page.js',
    ],
    exports: [
      'renderBudget',
      'openBudgetModal',
      'renderGoals',
      'openGoalModal',
      'openGoalDepositModal',
    ],
  },
  'house': {
    files: [
      'features/house/house-page.js',
      'features/house/house-modals.js',
    ],
    exports: [
      'renderHouse',
      'openHouseHelpModal',
    ],
  },
  'reports': {
    files: [
      'features/reports/reports-simple.js',
      'features/reports/reports-month.js',
      'features/reports/reports-family.js',
      'features/reports/reports-outlook.js',
      'features/reports/reports-page.js',
    ],
    exports: [
      'renderReports',
    ],
  },
  'settings': {
    files: [
      'features/settings/settings-profile.js',
      'features/settings/settings-family.js',
      'features/settings/settings-appearance.js',
      'features/settings/settings-categories.js',
      'features/settings/settings-backups.js',
      'features/settings/settings-privacy.js',
      'features/settings/settings-audit.js',
      'features/settings/settings-updater.js',
      'features/settings/settings-modal.js',
    ],
    exports: [
      'renderSettings',
      'openSettingsModal',
    ],
  },
  'scanner': {
    files: [
      'features/scanner/nfce-parser.js',
      'features/scanner/nfce-camera.js',
      'features/scanner/nfce-confirmation-modal.js',
      'features/scanner/nfce-scanner-ui.js',
    ],
    exports: [
      'openNFCeScannerModal',
    ],
  },
  'manual': {
    files: [
      'features/manual/manual-content.js',
      'features/manual/manual-full.js',
      'features/manual/manual-simple.js',
    ],
    exports: [
      'renderManual',
    ],
  },
  'admin-dedup': {
    files: [
      'features/admin/families-admin.js',
      'features/admin/deduplication-modal.js',
    ],
    exports: [
      'renderFamilies',
      'openAdmNewFamilyModal',
      'openAdmEditFamilyModal',
      'openDeduplicationModal',
    ],
  },
};

// 3. Ordem exata de cascata dos módulos CSS (Tokens -> Componentes -> Features -> Mobile)
const CSS_MODULES = [
  'styles/01-tokens-base.css',
  'styles/02a-components-core.css',
  'styles/02b-components-modals-tables.css',
  'styles/07-cashew-features.css',
  'features/planning/planning.css',
  'features/dashboard/dashboard.css',
  'ui/physical-card/physical-card.css',
  'features/quick-entry/quick-entry-budgets.css',
  'features/auth/lan-connect.css',
  'features/dashboard/cacula.css',
  'features/auth/signup-wizard.css',
  'styles/03-dnd-mobile-menu.css',
  'features/settings/settings.css',
  'styles/04-responsive-lists.css',
  'features/dashboard/dashboard-modes.css',
  'features/admin/admin.css',
  'features/dashboard/dashboard-simple.css',
  'features/reports/reports-simple.css',
  'features/planning/planning-simple.css',
  'features/accounts/accounts-simple.css',
  'features/budget/budget-simple.css',
  'features/goals/goals-simple.css',
  'features/house/house.css',
  'features/manual/manual-simple.css',
  'features/scanner/scanner.css',
  'styles/05-mobile-shell-dashboard.css',
  'styles/06-mobile-sheets-gestures.css',
];

/**
 * `isolate: true` (chunks lazy): gera em formato IIFE para que os helpers que o esbuild injeta
 * por causa do keepNames (`var X=Object.defineProperty; var Y=(f,n)=>X(f,"name",...)`) fiquem
 * DENTRO do chunk. Sem isso eles viravam globais de 1–2 letras, e um chunk carregado depois
 * sobrescrevia o helper de outro (ex.: abrir Configurações quebrava Contas & Gastos com
 * "Property description must be an object"). O app.bundle continua sem isolar: ele precisa
 * expor as funções globais.
 */
function minifyJs(code, label = 'bundle.js', { isolate = false } = {}) {
  if (!esbuild || NO_MINIFY) return code;
  return esbuild.transformSync(code, {
    loader: 'js',
    minify: true,
    target: 'es2020',
    keepNames: true,
    sourcefile: label,
    ...(isolate ? { format: 'iife' } : {}),
  }).code;
}

function buildPreloadAndRpcBridge() {
  const preloadEntry = path.join(ROOT, 'src', 'desktop', 'preload.entry.js');
  const rpcBridgeEntry = path.join(RENDERER, 'core', 'rpc-bridge.js');

  let rpcBridgeBundled = '';
  let preloadCode = null;
  if (esbuild) {
    const preloadRes = esbuild.buildSync({
      entryPoints: [preloadEntry],
      bundle: true,
      platform: 'node',
      format: 'cjs',
      external: ['electron'],
      minify: !NO_MINIFY,
      write: false,
    });
    preloadCode = preloadRes.outputFiles[0].text;

    const bridgeResult = esbuild.buildSync({
      entryPoints: [rpcBridgeEntry],
      bundle: true,
      platform: 'browser',
      format: 'iife',
      write: false,
      minify: false,
    });
    rpcBridgeBundled = bridgeResult.outputFiles[0].text;
  } else {
    // Fallback sem esbuild: inlinar manifesto manualmente
    const manifestSrc = fs.readFileSync(path.join(ROOT, 'src', 'shared', 'rpc-manifest.js'), 'utf8');
    const bridgeSrc = fs.readFileSync(rpcBridgeEntry, 'utf8')
      .replace("const { buildClientApiFromManifest } = require('../../shared/rpc-manifest');", '');
    rpcBridgeBundled = `(function(){\nconst module = { exports: {} };\n${manifestSrc}\nconst { buildClientApiFromManifest } = module.exports;\n${bridgeSrc}\n})();`;
  }
  return { rpcBridgeBundled, preloadCode };
}

function normalizeForCheck(content) {
  return String(content || '').replace(/\r\n/g, '\n');
}

function writeOrCheck(filePath, content, drifted) {
  if (CHECK_MODE) {
    if (!fs.existsSync(filePath)) {
      drifted.push(path.relative(ROOT, filePath));
      return;
    }
    const existing = normalizeForCheck(fs.readFileSync(filePath, 'utf8'));
    if (existing !== normalizeForCheck(content)) {
      drifted.push(path.relative(ROOT, filePath));
    }
    return;
  }
  fs.writeFileSync(filePath, content, 'utf8');
}

/** Acrescenta os arquivos a `parts` com um cabeçalho cada; devolve o total de linhas e anota os que passam do teto. */
function appendModules(parts, files, oversized) {
  let total = 0;
  for (const rel of files) {
    const content = fs.readFileSync(path.join(RENDERER, rel), 'utf8');
    const lines = content.split('\n').length;
    total += lines;
    if (lines > MAX_LINES_GUARD) oversized.push({ file: rel, lines });
    parts.push(`\n/* ==== ${rel} ==== */\n${content}`);
  }
  return total;
}

function build() {
  if (!CHECK_MODE) fs.mkdirSync(CHUNKS_DIR, { recursive: true });
  const oversized = [];
  const drifted = [];

  // 1. Preload + RPC Bridge unificados a partir de rpc-manifest.js
  const { rpcBridgeBundled: rpcBridgeCode, preloadCode } = buildPreloadAndRpcBridge();
  if (preloadCode !== null) writeOrCheck(path.join(ROOT, 'src', 'desktop', 'preload.js'), preloadCode, drifted);

  // 2. Core Shell Bundle (`app.bundle.js`) — determinístico (sem timestamp) para suportar --check em CI
  const coreParts = [
    `/* app.bundle.js — FinançasFamília Modular Core v6.0 */`,
    rpcBridgeCode,
  ];
  const coreLines = appendModules(coreParts, CORE_MODULES, oversized);

  // Expor os globais do Core em window.* (const/let de topo não viram propriedade de window sozinhos)
  coreParts.push(`
Object.assign(window, {
  State, fmt, escapeHtml, H, TitleSuggester,
  getNationalHolidays, isBusinessDay, getNextBusinessDay, isWeekendOrHoliday, calculateProjectedInterest, getCardInvoiceRef,
  BANKS, ACCOUNT_TYPES, BENEFIT_TYPES, COLORS, ICONS_EXPENSE, ICONS_INCOME, AVATARS, MONTHS,
  renderAvatarHtml, toast, Modal, navigate, renderPage, refreshActiveView, goToTransaction, buildPeriodSelector,
  optionsHtml, colorSwatchesHtml, bindPicker, canEditOwned, canEditEntry, hasPixCode, moreOptionsHtml, lateFeesFieldsHtml,
  bankLogo,
  renderEmvChipSvg, renderNfcWaveSvg, renderCardNetworkBrand, renderOfficialInstitutionLogo, getPhysicalCardSkin,
  chartOptions, setupCategoryInteractiveChart,
  playScanBeep, vibrateDevice, attachRealtimeDuplicateChecker,
  FinancialCoach,
  openSmartQuickEntry, togglePrivacyMode, renderDashboard, renderCaculaDashboard, openCategorySpendingModal,
  MobileShell, MobileQuickEntry, openAvulsoModal, openPaymentModal, openPaymentDateModal, openPixPaymentModal,
  initLoginScreen, openRegisterModal, openEditUserModal, applyNavigationPermissions,
  startApp, openLanConnectModal, CloudSyncService, setAppTheme, TERMS_OF_USE_TEXT, PRIVACY_POLICY_TEXT
});
`);

  const rawCore = coreParts.join('\n');
  const minCore = minifyJs(rawCore, 'app.bundle.js');
  const coreOutPath = path.join(RENDERER, 'app.bundle.js');
  writeOrCheck(coreOutPath, minCore, drifted);
  const coreKb = (Buffer.byteLength(minCore, 'utf8') / 1024).toFixed(1);
  const rawCoreKb = (Buffer.byteLength(rawCore, 'utf8') / 1024).toFixed(1);

  // 3. Lazy Feature Chunks (`chunks/*.chunk.js`)
  let totalLazyKb = 0;
  let totalLazyLines = 0;
  const chunkStats = [];

  for (const [chunkName, cfg] of Object.entries(LAZY_CHUNKS)) {
    const parts = [`(function() {\n"use strict";`];
    totalLazyLines += appendModules(parts, cfg.files, oversized);

    const exportEntries = cfg.exports.map(fn => `${fn}: typeof ${fn} !== 'undefined' ? ${fn} : undefined`).join(', ');
    parts.push(`\nwindow.ChunkLoader.registerChunkExports('${chunkName}', { ${exportEntries} });\n})();`);

    const rawChunk = parts.join('\n');
    const minChunk = minifyJs(rawChunk, `${chunkName}.chunk.js`, { isolate: true });
    const outChunkPath = path.join(CHUNKS_DIR, `${chunkName}.chunk.js`);
    writeOrCheck(outChunkPath, minChunk, drifted);

    const kb = Buffer.byteLength(minChunk, 'utf8') / 1024;
    totalLazyKb += kb;
    chunkStats.push(`${chunkName}: ${kb.toFixed(1)} KB`);
  }

  // 4. Modular CSS Bundle (`style.css`)
  const cssParts = [`/* === FINANÇASFAMÍLIA — MODULAR STYLESHEET v6.0 === */`];
  appendModules(cssParts, CSS_MODULES, oversized);
  let cssBundle = cssParts.join('\n');
  const rawCssKb = (Buffer.byteLength(cssBundle, 'utf8') / 1024).toFixed(1);
  if (esbuild && !NO_MINIFY) {
    cssBundle = esbuild.transformSync(cssBundle, { loader: 'css', minify: true }).code;
  }
  const styleOut = path.join(RENDERER, 'style.css');
  writeOrCheck(styleOut, cssBundle, drifted);
  const cssKb = (Buffer.byteLength(cssBundle, 'utf8') / 1024).toFixed(1);

  // 5. Cache-busting automático determinístico em app.html (Ponytail 3.9)
  const cssHash = crypto.createHash('sha256').update(cssBundle).digest('hex').slice(0, 8);
  const coreHash = crypto.createHash('sha256').update(minCore).digest('hex').slice(0, 8);
  const appHtmlPath = path.join(RENDERER, 'app.html');
  const currentAppHtml = fs.readFileSync(appHtmlPath, 'utf8');
  const updatedAppHtml = currentAppHtml
    .replace(/href="style\.css(?:\?v=[a-zA-Z0-9._-]+)?"/, `href="style.css?v=${cssHash}"`)
    .replace(/src="app\.bundle\.js(?:\?v=[a-zA-Z0-9._-]+)?"/, `src="app.bundle.js?v=${coreHash}"`);
  writeOrCheck(appHtmlPath, updatedAppHtml, drifted);

  if (CHECK_MODE) {
    if (drifted.length > 0) {
      console.error(`[build:check] FALHOU — Bundles desatualizados em relação aos fontes: ${drifted.join(', ')}`);
      console.error('Execute `node scripts/concat-modules.js` e faça commit dos artefatos gerados.');
      process.exit(1);
    }
    if (oversized.length > 0) {
      console.error(`[build:check] FALHOU — Arquivos acima de ${MAX_LINES_GUARD} linhas:`, oversized);
      process.exit(1);
    }
    console.log('[build:check] OK — Todos os bundles estão sincronizados com o código-fonte.');
    return;
  }

  console.log(`\n=== BUILD MODULAR FINANÇASFAMÍLIA v6.0 ===`);
  console.log(`Core Eager (app.bundle.js): ${coreLines} linhas -> ${coreKb} KB minificado (bruto: ${rawCoreKb} KB)`);
  console.log(`Lazy Chunks (${Object.keys(LAZY_CHUNKS).length} módulos): ${totalLazyLines} linhas -> ${totalLazyKb.toFixed(1)} KB sob demanda`);
  console.log(`  └─ ${chunkStats.join(' | ')}`);
  console.log(`Stylesheet (${CSS_MODULES.length} módulos CSS): ${cssKb} KB minificado (bruto: ${rawCssKb} KB)`);

  if (oversized.length > 0) {
    console.warn(`AVISO — Arquivos acima de ${MAX_LINES_GUARD} linhas:`, oversized);
  } else {
    console.log(`OK — 100% dos módulos JS e CSS estão abaixo do teto de ${MAX_LINES_GUARD} linhas!`);
  }
}

if (process.argv.includes('--watch')) {
  build();
  for (const sub of ['core', 'ui', 'features', 'styles']) {
    fs.watch(path.join(RENDERER, sub), { recursive: true }, (ev, filename) => {
      if (filename && (filename.endsWith('.js') || filename.endsWith('.css'))) {
        console.log(`\n[Watch] Alteração em ${sub}/${filename} — reconstruindo...`);
        build();
      }
    });
  }
} else {
  build();
}
