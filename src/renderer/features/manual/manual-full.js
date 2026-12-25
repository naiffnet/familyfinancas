/**
 * src/renderer/features/manual/manual-full.js
 * Manual completo: menu em árvore, busca, trilha e troca de tópico.
 * Os textos ficam em manual-part1.js (capítulos 1 a 6) e manual-part2.js (7 a 13).
 */

// Menu do manual. Tópico: [id, rótulo, cor de destaque opcional]; o id casa com #topic-<id> nos textos.
const MANUAL_CHAPTERS = [
  { cat: 'primeiros', title: '🌟 1. Primeiros Passos & Acesso', color: '#60a5fa', rgb: '59,130,246', topics: [
    ['primeiros-familia', '1.1 Criando Família e Usuário'],
    ['primeiros-perfis', '1.2 Perfis & Permissões Granulares'],
    ['primeiros-recuperacao', '1.3 Recuperação de Senha Segura'],
    ['primeiros-temas', '1.4 Temas & Personalização Visual'],
  ] },
  { cat: 'contas', title: '🏦 2. Contas & Benefícios', color: '#06b6d4', rgb: '6,182,212', topics: [
    ['contas-cadastro', '2.1 Contas, Poupanças & Dinheiro'],
    ['contas-beneficios', '2.2 Cartões Benefício (*Flash, Caju*)'],
    ['contas-transferencias', '2.3 Transferências Sem Duplicação'],
    ['contas-limites', '2.4 Cheque Especial & LIS'],
  ] },
  { cat: 'cartoes', title: '💳 3. Cartões de Crédito', color: '#a855f7', rgb: '168,85,247', topics: [
    ['cartao-ciclo', '3.1 Ciclo & Melhor Dia de Compra'],
    ['cartao-limite', '3.2 Limite Total vs Comprometido'],
    ['cartao-pagamento', '3.3 Pagamento Integral da Fatura'],
    ['cartao-rotativo', '3.4 Não dá para pagar a fatura toda'],
    ['cartao-antecipacao', '3.5 Antecipação com Desconto'],
    ['cartao-acordo', '3.6 Renegociação & Acordos'],
    ['cartao-estorno', '3.7 Compra devolvida (estorno)'],
  ] },
  { cat: 'lancamentos', title: '📝 4. Lançamentos & NF-e', color: '#10b981', rgb: '16,185,129', topics: [
    ['lanc-despesas-receitas', '4.1 Despesas e Receitas'],
    ['lanc-competencia', '4.2 Mês de Competência'],
    ['lanc-nfce-qr', '4.3 Leitor de Nota Fiscal (QR Code)'],
    ['lanc-duplicados', '4.4 Alerta de Duplicidades'],
    ['lanc-popup-detalhes', '4.5 Pop-up de Detalhes & 3 Ações', '#38bdf8'],
  ] },
  { cat: 'juros', title: '⚖️ 5. Juros, Multas & Feriados', color: '#f59e0b', rgb: '245,158,11', topics: [
    ['juros-prorrogacao', '5.1 Prorrogação em Feriados'],
    ['juros-calculo', '5.2 Cálculo de Juros & Multas'],
    ['juros-projecao', '5.3 Projeção para Pagamento Hoje'],
    ['juros-pagamento', '5.4 Pagamento com Acréscimo/Desconto'],
  ] },
  { cat: 'planejamento', title: '🔄 6. Planejamento Mensal', color: '#ec4899', rgb: '236,72,153', topics: [
    ['plan-fixas-parceladas', '6.1 Despesas Fixas & Parceladas'],
    ['plan-prioritarias', '6.2 Despesas Prioritárias ⭐'],
    ['plan-adiar', '6.3 Adiar Parcela para o Mês'],
    ['plan-kanban', '6.4 Kanban com Drag & Drop'],
    ['plan-decisao-cards', '6.5 Cards de Decisão de Recorrência', '#a78bfa'],
  ] },
  { cat: 'orcamento', title: '🎯 7. Orçamentos & Metas CDI', color: '#f43f5e', rgb: '244,63,94', topics: [
    ['orc-tetos', '7.1 Tetos de Orçamento'],
    ['orc-503020', '7.2 Regra 50-30-20 (*Equilíbrio*)', '#f43f5e'],
    ['orc-barras', '7.3 Barras de Limite Coloridas'],
    ['orc-metas', '7.4 Metas com CDI & Simulador PMT'],
  ] },
  { cat: 'dashboard', title: '📊 8. Dashboard & Painel', color: '#fb923c', rgb: '249,115,22', topics: [
    ['dash-modos', '8.1 Os 3 Modos de Visualização'],
    ['dash-filtros', '8.2 Filtros por Membro e Conta'],
    ['dash-kanban', '8.3 Kanban em 3 Colunas'],
    ['dash-pendencias', '8.4 Pendências de Meses Anteriores'],
  ] },
  { cat: 'relatorios', title: '📈 9. Relatórios & Governança', color: '#818cf8', rgb: '129,140,248', topics: [
    ['rep-fluxo', '9.1 Fluxo de Caixa Mensal'],
    ['rep-graficos', '9.2 Gráficos por Categoria'],
    ['rep-patrimonio', '9.3 Patrimônio & Classes de Ativos'],
    ['rep-projecao', '9.4 Projeção Preditiva (30 Dias)', '#8b5cf6'],
    ['rep-radar-assinaturas', '9.5 Radar de Assinaturas & Recorrências', '#ec4899'],
    ['rep-auditoria-juros', '9.6 Auditoria de Juros & Encargos'],
    ['rep-fair-share', '9.7 Divisão Familiar (*Fair Share*)', '#3b82f6'],
    ['rep-dre', '9.8 DRE Pessoal Estruturado', '#10b981'],
    ['rep-stress-test', '9.9 Simulador de Estresse (*E se...?*)', '#f59e0b'],
    ['rep-impressao-pdf', '9.10 Impressão & Exportação PDF'],
  ] },
  { cat: 'seguranca', title: '🛡️ 10. Auditoria & LGPD', color: '#14b8a6', rgb: '20,184,166', topics: [
    ['seg-trilha-auditoria', '10.1 Histórico de Modificações'],
    ['seg-lgpd', '10.2 Direitos LGPD & Privacidade'],
  ] },
  { cat: 'backup', title: '💾 11. Backups & Restauração', color: '#eab308', rgb: '234,179,8', topics: [
    ['bak-exportacao', '11.1 Exportação Excel, CSV, DB'],
    ['bak-teste-integridade', '11.2 Testar Integridade (.db)'],
    ['bak-restauracao', '11.3 Restaurando um Backup'],
    ['bak-saude-metricas', '11.4 Saúde & Métricas SQLite'],
  ] },
  { cat: 'mobile', title: '📱 12. Acesso Celular & Mobile', color: '#38bdf8', rgb: '56,189,248', topics: [
    ['mob-conexao-wifi', '12.1 Conexão Wi-Fi / QR Code'],
    ['mob-layout-touch', '12.2 Layout Touch & Header'],
  ] },
  { cat: 'faq', title: '❓ 13. FAQ & Dúvidas Frequentes', color: '#f87171', rgb: '248,113,113', topics: [
    ['faq-duvidas', '13.1 Dúvidas Mais Frequentes'],
  ] },
];

function getManualSidebarHtml() {
  // O primeiro tópico já nasce selecionado, como o texto visível em manual-part1.js
  const topicHtml = (cat, [id, label, accent]) => {
    const active = id === MANUAL_CHAPTERS[0].topics[0][0];
    const look = active
      ? 'color: var(--text-primary); border-left: 2px solid var(--accent); background: var(--bg-raised);'
      : `color: ${accent || 'var(--text-muted)'};${accent ? ' font-weight: 700;' : ''} border-left: 2px solid transparent;`;
    return `<div class="wiki-tree-item${active ? ' active' : ''}" data-cat="${cat}" data-topic="${id}" style="padding: 6px 10px; border-radius: 6px; font-size: 12px; cursor: pointer; ${look}">• ${label}</div>`;
  };

  return `
    <div id="manual-tree-sidebar" style="width: 285px; min-width: 285px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-md); overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 6px; scrollbar-width: thin;">
      ${MANUAL_CHAPTERS.map(c => `
      <div class="wiki-tree-group">
        <div class="wiki-tree-header" data-cat="${c.cat}" style="padding: 8px 12px; border-radius: 6px; font-weight: 700; font-size: 12.5px; color: ${c.color}; background: rgba(${c.rgb},0.1); cursor: pointer; display: flex; align-items: center; justify-content: space-between;">
          <span>${c.title}</span>
          <span class="wiki-tree-arrow">▾</span>
        </div>
        <div class="wiki-tree-subs" style="display: flex; flex-direction: column; gap: 2px; padding-left: 10px; margin-top: 4px;">
          ${c.topics.map(t => topicHtml(c.cat, t)).join('')}
        </div>
      </div>`).join('')}
    </div>
  `;
}

/** Links entre tópicos: chamado pelo data-action "open-manual-topic" (core/router.js). */
window.openManualTopic = function(topicId) {
  const container = document.getElementById('page-manual');
  if (!container) return;

  // A tela começa na ajuda rápida: abre o manual completo antes de ir ao tópico
  if (!container.querySelector('#manual-tree-sidebar')) renderManualFull();
  const targetItem = container.querySelector(`.wiki-tree-item[data-topic="${topicId}"]`);
  if (!targetItem) return;

  // Abre o capítulo caso esteja recolhido
  const subs = targetItem.closest('.wiki-tree-subs');
  if (subs.style.display === 'none') subs.previousElementSibling.click();

  targetItem.click();
};

async function renderManualFull() {
  const page = document.getElementById('page-manual');
  if (!page) return;

  page.innerHTML = `
    <div class="page-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; flex-wrap: wrap; gap: 12px;">
      <div>
        <button type="button" class="hs-back" id="btn-manual-back">← Voltar para a ajuda rápida</button>
        <h2 class="page-title">📖 Manual completo</h2>
        <p class="page-subtitle">Cada tela do app explicada em detalhes, por capítulos.</p>
      </div>
      <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm" id="btn-download-manual-pdf">📥 Imprimir ou salvar em PDF</button>
      </div>
    </div>

    <!-- TRILHA DE NAVEGAÇÃO -->
    <div id="manual-breadcrumb" style="display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--text-muted); margin-bottom: 14px; background: var(--bg-surface); padding: 10px 16px; border-radius: var(--radius-sm); border: 1px solid var(--border); flex-wrap: wrap;">
      <span style="font-weight: 700; color: var(--text-muted); cursor: pointer;" id="manual-crumb-root" data-action="open-manual-topic" data-topic="primeiros-familia">📚 MANUAL</span>
      <span style="opacity: 0.4;">›</span>
      <span id="manual-crumb-cat" style="color: #60a5fa; font-weight: 600;">🌟 1. Primeiros Passos & Acesso</span>
      <span style="opacity: 0.4;">›</span>
      <span id="manual-crumb-sub" style="color: var(--accent-light); font-weight: 700;">1.1 Criando Família e Usuário</span>
    </div>

    <!-- BUSCA -->
    <div style="margin-bottom: 14px; position: relative;">
      <input type="text" id="manual-search-input" aria-label="Procurar no manual" placeholder="🔍 Procurar no manual..."
             style="width: 100%; padding: 10px 16px; border-radius: var(--radius-md); border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary); font-size: 13px; outline: none; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
    </div>

    <!-- MENU EM ÁRVORE (ESQUERDA) + TEXTOS (DIREITA) -->
    <div class="manual-full-layout" style="display: flex; gap: 16px; height: calc(100vh - 230px); min-height: 520px;">
      ${getManualSidebarHtml()}
      <div id="manual-display-panel" style="flex: 1; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-md); overflow-y: auto; padding: 22px; scrollbar-width: thin;">
        ${getManualTopicsPart1Html()}
        ${getManualTopicsPart2Html()}
      </div>
    </div>
  `;

  setupManualEvents(page);
}

function setupManualEvents(container) {
  const treeItems = container.querySelectorAll('.wiki-tree-item');
  const topicContents = container.querySelectorAll('.manual-topic-content');
  const displayPanel = container.querySelector('#manual-display-panel');
  const crumbCat = container.querySelector('#manual-crumb-cat');
  const crumbSub = container.querySelector('#manual-crumb-sub');

  // Mostra ou esconde o bloco e troca o símbolo que indica o estado
  const toggle = (el, shownDisplay, sign, shownSign, hiddenSign) => {
    const show = el.style.display === 'none';
    el.style.display = show ? shownDisplay : 'none';
    sign.textContent = show ? shownSign : hiddenSign;
  };

  container.querySelectorAll('.wiki-tree-header').forEach(header => {
    header.onclick = () => toggle(header.nextElementSibling, 'flex', header.querySelector('.wiki-tree-arrow'), '▾', '▸');
  });
  container.querySelectorAll('.wiki-faq-q').forEach(question => {
    question.onclick = () => toggle(question.nextElementSibling, 'block', question.querySelector('.faq-chevron'), '➖', '➕');
  });

  treeItems.forEach(item => {
    item.onclick = () => {
      treeItems.forEach(i => {
        i.classList.remove('active');
        i.style.color = 'var(--text-muted)';
        i.style.fontWeight = 'normal';
        i.style.borderLeftColor = 'transparent';
        i.style.background = 'transparent';
      });
      item.classList.add('active');
      item.style.color = 'var(--text-primary)';
      item.style.fontWeight = '700';
      item.style.borderLeftColor = 'var(--accent)';
      item.style.background = 'var(--bg-raised)';

      crumbCat.textContent = item.closest('.wiki-tree-group').querySelector('.wiki-tree-header span').textContent;
      crumbSub.textContent = item.textContent.replace('•', '').trim();

      topicContents.forEach(tc => {
        tc.style.display = tc.id === `topic-${item.dataset.topic}` ? 'block' : 'none';
      });
      displayPanel.scrollTop = 0;
    };
  });

  container.querySelector('#manual-search-input').oninput = (e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) {
      container.querySelector('.wiki-tree-item.active').click();
      return;
    }
    crumbCat.textContent = 'Busca no Manual';
    crumbSub.textContent = `Resultados para "${q}"`;
    topicContents.forEach(tc => {
      tc.style.display = tc.textContent.toLowerCase().includes(q) ? 'block' : 'none';
    });
  };

  container.querySelector('#btn-manual-back').onclick = () => renderManual();
  container.querySelector('#btn-download-manual-pdf').onclick = () => window.print();
}
