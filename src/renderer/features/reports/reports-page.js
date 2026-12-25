/**
 * src/renderer/features/reports/reports-page.js
 * Tela "Análises": lista de abas, cabeçalho, troca de aba e as peças que as abas repetem.
 * Cada aba é uma função render(content) em reports-simple/-month/-family/-outlook.js.
 */

// Abas em linguagem simples. "main" aparece em destaque; o resto fica no grupo "Mais".
const REPORT_TABS = [
  { id: 'summary',       label: '✨ Resumo',            group: 'main', render: renderReportsSummary },
  { id: 'cashflow',      label: '📋 Entradas e saídas', group: 'main', render: renderReportsCashflow },
  { id: 'categories',    label: '🏷️ Gastos por tipo',   group: 'main', render: renderReportsCategories },
  { id: 'forecast',      label: '🔮 Próximos 30 dias',  group: 'main', render: renderReportsForecast },
  { id: 'subscriptions', label: '📱 Assinaturas',       group: 'more', render: renderReportsSubscriptions },
  { id: 'interest',      label: '⚠️ Juros e multas',    group: 'more', render: renderReportsInterest },
  { id: 'fair_share',    label: '🤝 Quem paga o quê',   group: 'more', render: renderReportsFairShare },
  { id: 'patrimony',     label: '🏠 Tudo o que temos',  group: 'more', render: renderReportsPatrimony },
  { id: 'dre',           label: '📑 Resultado do mês',  group: 'more', render: renderReportsDre },
  { id: 'stress_test',   label: '🧪 E se…?',            group: 'more', render: renderReportsStressTest },
];

/** Usuário e mês selecionados, no formato que as chamadas reports.* recebem. */
function reportPeriodArgs() {
  return { userId: State.user.id, month: State.currentMonth, year: State.currentYear };
}

/** Caixa curta de explicação (1 frase) usada no topo de cada aba. */
function reportIntro(text) {
  return `<p class="rs-intro">💡 ${text}</p>`;
}

/** Faixa de cartões de número grande. Os campos são HTML: quem chama escapa com H(). */
function reportKpis(cards) {
  return `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
      ${cards.map(({ label, value, note, color, border }) => `
        <div class="card" style="text-align: center; border-top: 3px solid ${border};">
          <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">${label}</div>
          <div style="font-size: 22px; font-weight: 800; color: ${color};">${value}</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">${note}</div>
        </div>`).join('')}
    </div>`;
}

async function renderReports() {
  let currentTab = 'summary';
  const loadTab = () => REPORT_TABS.find(t => t.id === currentTab).render(document.getElementById('report-content'));
  const tabButtons = group => REPORT_TABS.filter(t => t.group === group)
    .map(t => `<button type="button" class="report-tab ${t.id === currentTab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('');

  document.getElementById('page-reports').innerHTML = `
    <div class="page-header">
      <div><h2 class="page-title">Análises</h2><p class="rs-page-sub">Respostas simples sobre o dinheiro da família</p></div>
      <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px">
        <button class="btn btn-secondary btn-sm" id="btn-print-report" style="display:flex;align-items:center;gap:6px" title="Imprimir ou salvar em PDF">
          <span>🖨️</span> Imprimir / PDF
        </button>
        <div id="report-period"></div>
      </div>
    </div>
    <div class="report-tabs rs-tabs">
      ${tabButtons('main')}
      <details class="rs-tabs-more" id="rs-tabs-more"><summary>Mais</summary><div>${tabButtons('more')}</div></details>
    </div>
    <div id="report-content"></div>`;

  document.getElementById('report-period').appendChild(buildPeriodSelector(loadTab));
  document.getElementById('btn-print-report').addEventListener('click', () => window.print());

  const buttons = document.querySelectorAll('.report-tab');
  buttons.forEach(btn => {
    btn.onclick = () => {
      buttons.forEach(b => b.classList.toggle('active', b === btn));
      currentTab = btn.dataset.tab;
      const more = document.getElementById('rs-tabs-more');
      more.open = more.contains(btn);
      loadTab();
    };
  });

  await loadTab();
}
