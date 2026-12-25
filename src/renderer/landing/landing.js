/**
 * src/renderer/landing/landing.js
 * Interações da página de apresentação (index.html): tema, menu móvel, simulador, FAQ e
 * detalhes dos recursos. Os cliques são delegados por data-landing-action, porque a CSP
 * (script-src 'self') bloqueia onclick inline.
 */

// ── Tema (landing-theme.js já aplicou o tema salvo antes da primeira pintura) ──
function applyLandingTheme(theme) {
  const isLight = theme === 'light';
  const normalized = isLight ? 'light' : 'dark-emerald';
  document.documentElement.setAttribute('data-theme', normalized);
  document.body.setAttribute('data-theme', normalized);
  try {
    localStorage.setItem('financas_theme', normalized);
  } catch (e) {
    console.warn('LocalStorage not accessible:', e);
  }
  const btn = document.getElementById('landing-theme-toggle');
  btn.innerHTML = isLight ? '🌙' : '☀️';
  btn.title = isLight ? 'Mudar para Modo Escuro' : 'Mudar para Modo Claro';
}

const currentLandingTheme = () => document.documentElement.getAttribute('data-theme');

// ── Navegação por seções ──
function scrollToSection(sectionId) {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('mobile-nav-drawer').classList.remove('open');
  document.getElementById('mobile-menu-toggle').classList.remove('open');
}

function toggleMobileMenu() {
  document.getElementById('mobile-nav-drawer').classList.toggle('open');
  document.getElementById('mobile-menu-toggle').classList.toggle('open');
}

// ── FAQ: só uma resposta aberta por vez ──
function toggleFaq(questionBtn) {
  const clicked = questionBtn.closest('.faq-item');
  const willOpen = !clicked.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(item => {
    const open = item === clicked && willOpen;
    item.classList.toggle('open', open);
    item.querySelector('.faq-question').setAttribute('aria-expanded', String(open));
  });
}

// ── Detalhes dos recursos (chave = data-feature do cartão) ──
const FEATURES_DATA = {
  cards: {
    icon: '💳',
    badge: 'Controle de Crédito',
    title: 'Faturas & Cartões de Crédito Inteligentes',
    tagline: 'Chega de surpresas no fim do mês! Domine os ciclos de fechamento e vencimento de todos os seus cartões.',
    problem: 'A maioria das famílias se desorganiza porque não sabe quanto do limite total já está ocupado com compras parceladas antigas e quando cada valor será cobrado.',
    benefits: [
      { title: 'Ciclo Bancário em Tempo Real', desc: 'Cadastre o dia de fechamento (melhor dia de compras) e vencimento exatos de cada cartão.' },
      { title: 'Widget de Limite Donut', desc: 'Visualize em gráfico visual de 360° quanto do limite total está livre e quanto está comprometido.' },
      { title: 'Quitação & Liberação em 1 Clique', desc: 'Ao pagar a fatura, o app debita da sua conta corrente e restaura o limite do cartão automaticamente.' },
      { title: 'Personalização com as Cores do seu Banco', desc: 'Identificação visual com Nubank, Inter, Itaú, Bradesco, C6 e outros bancos do Brasil.' }
    ],
    highlight: '💡 Dica de Ouro: Compras feitas após o fechamento da fatura caem apenas no mês seguinte, garantindo até 40 dias de prazo para pagar!'
  },
  reneg: {
    icon: '🤝',
    badge: 'Recurso Exclusivo • NOVO',
    title: 'Renegociação & Parcelamento Guiado de Faturas',
    tagline: 'Atrasou o cartão ou a fatura pesou? Faça acordos com entrada e parcelamento sem perder o controle do limite.',
    problem: 'Ao parcelar uma fatura atrasada com o banco, o usuário não sabe como lançar no controle financeiro, bagunça os meses futuros e perde a noção do limite.',
    benefits: [
      { title: 'Simulador em Tempo Real', desc: 'Simule entrada à vista e parcelamentos de 2x até 36x com juros compostos ou valores fixos fornecidos pelo banco.' },
      { title: 'Amortização Contábil Atômica', desc: 'Dá baixa na fatura anterior com status "Renegociada" e debita a entrada da conta corrente na hora.' },
      { title: 'Comprometimento Inteligente do Limite', desc: 'O limite do cartão segura o saldo financiado e vai liberando mês a mês conforme cada parcela do acordo for quitada.' },
      { title: 'Transparência Familiar', desc: 'Toda a renegociação fica registrada no histórico para que todos acompanhem a extinção da dívida.' }
    ],
    highlight: '⭐ Diferencial Único: Nenhum outro aplicativo financeiro no Brasil realiza a gestão contábil de acordos de fatura com controle de limite como o FinançasFamília!'
  },
  recurring: {
    icon: '🔄',
    badge: 'Automação & Auto-Healing',
    title: 'Motor de Recorrências Inteligente',
    tagline: 'Automatize todas as contas fixas, parcelamentos e salários com inteligência de auto-correção.',
    problem: 'Digitar água, luz, internet, aluguel, assinaturas e parcelamentos todo mês consome tempo e gera esquecimentos que custam multas.',
    benefits: [
      { title: 'Geração Mensal Automática', desc: 'O sistema projeta e cria os lançamentos fixos no primeiro dia do mês sem você precisar redigitar nada.' },
      { title: 'Auto-Healing (Auto-Cura)', desc: 'Se você corrigir o valor ou descrição de uma recorrência, o sistema atualiza retroativamente mantendo a coerência histórica.' },
      { title: 'Controle de Parcelas (Ex: 1/12 a 12/12)', desc: 'Numeração progressiva com contagem regressiva para você saber a data exata em que uma dívida será quitada.' },
      { title: 'Despesas Fixas vs Variáveis', desc: 'Saiba exatamente quanto do seu salário já nasce comprometido antes mesmo de iniciar o mês.' }
    ],
    highlight: '🚀 Economia de Tempo: Economize mais de 2 horas por mês que antes eram perdidas preenchendo planilhas manuais.'
  },
  family: {
    icon: '👨‍👩‍👧‍👦',
    badge: 'Planejamento Familiar',
    title: 'Perfis Familiares & Mesadas Gamificadas',
    tagline: 'Uma solução completa para toda a casa: dos responsáveis aos filhos aprendendo sobre o valor do dinheiro.',
    problem: 'Aplicativos individuais não servem para uma família, e envolver os filhos nas finanças sem expor contas sigilosas costumava ser um obstáculo.',
    benefits: [
      { title: 'Níveis de Permissão por Perfil', desc: 'Perfis dedicados para Responsáveis (administração total), Colaboradores e Filhos/Caçulas.' },
      { title: 'Painel Lúdico de Mesada', desc: 'Interface visual educativa e divertida para os pequenos acompanharem tarefas, mesadas e metas de brinquedos.' },
      { title: 'Privacidade Sob Medida', desc: 'Cada membro pode manter contas particulares ou compartilhar gastos comuns da casa.' },
      { title: 'Auditoria de Eventos', desc: 'Registro transparente de quem lançou ou editou cada despesa da família.' }
    ],
    highlight: '🧸 Educação Financeira Infantil: Ensine seus filhos a poupar e planejar sonhos desde pequenos com um painel interativo!'
  },
  security: {
    icon: '🛡️',
    badge: 'Privacidade & LGPD',
    title: 'Criptografia Forte AES-256 & Privacidade Total',
    tagline: 'Seus dados financeiros não são produto. Tenha a segurança de um cofre bancário no seu próprio computador.',
    problem: 'Aplicativos financeiros gratuitos na nuvem vendem hábitos de consumo e dados bancários para empresas de crédito e publicidade.',
    benefits: [
      { title: '100% Local & Offline', desc: 'O banco de dados SQLite fica no seu computador ou servidor pessoal. Ninguém na internet tem acesso aos seus dados.' },
      { title: 'Criptografia Militar AES-256-GCM', desc: 'Documentos sensíveis (como CPF, contatos e perguntas de segurança) são criptografados antes de gravar no disco.' },
      { title: 'Conformidade Rigorosa com a LGPD', desc: 'Garantia de que suas informações financeiras jamais serão monitoradas, mineradas ou compartilhadas.' },
      { title: 'Backups em 1 Clique', desc: 'Gere backups brutos do banco `.db` ou exportações formatadas em Excel a qualquer momento.' }
    ],
    highlight: '🔒 Privacidade Inegociável: Nem mesmo os desenvolvedores do software têm acesso aos valores, saldos ou transações da sua família.'
  },
  reports: {
    icon: '📊',
    badge: 'Inteligência Financeira',
    title: 'Relatórios Avançados & Fluxo de Caixa',
    tagline: 'Transforme números brutos em decisões inteligentes com gráficos interativos e previsibilidade financeira.',
    problem: 'Saber apenas quanto sobrou na conta é arriscado; é fundamental entender o destino de cada centavo e antecipar os próximos meses.',
    benefits: [
      { title: 'Fluxo de Caixa Mensal & Anual', desc: 'Gráficos comparativos de Receitas vs Despesas vs Saldo Líquido acumulado mês a mês.' },
      { title: 'Distribuição por Categorias', desc: 'Gráfico em rosca dinâmico para identificar onde cortar gastos supérfluos sem sacrificar o conforto.' },
      { title: 'Evolução Patrimonial', desc: 'Acompanhe a curva de valorização e acúmulo de patrimônio e investimentos da família.' },
      { title: 'Exportação Excel com Abas Mensais', desc: 'Gera relatórios XLSX profissionais com abas individuais por mês e resumo anual para auditoria ou imposto de renda.' }
    ],
    highlight: '📈 Previsibilidade Absoluta: Tome decisões com base em dados reais e alcance suas metas familiares muito mais rápido!'
  }
};

function openFeatureModal(featureKey) {
  const data = FEATURES_DATA[featureKey];
  const setText = (part, text) => { document.getElementById(`feature-modal-${part}`).textContent = text; };
  setText('badge', data.badge);
  setText('title', `${data.icon} ${data.title}`);
  setText('tagline', data.tagline);
  setText('problem', data.problem);
  setText('highlight', data.highlight);

  document.getElementById('feature-modal-benefits-grid').innerHTML = data.benefits.map(b => `
      <div class="modal-benefit-item">
        <div class="benefit-item-icon">✓</div>
        <div class="benefit-item-content">
          <h4 class="benefit-item-title">${b.title}</h4>
          <p class="benefit-item-desc">${b.desc}</p>
        </div>
      </div>
    `).join('');

  document.getElementById('feature-modal-backdrop').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeFeatureModal() {
  document.getElementById('feature-modal-backdrop').classList.add('hidden');
  document.body.style.overflow = '';
}

// ── Simulador de economia: 15% da renda por mês; reserva de 2 anos com 10% de rendimento ──
const incomeSlider = document.getElementById('calc-income-slider');

function updateCalculator() {
  const income = parseFloat(incomeSlider.value) || 7000;
  const monthlySavings = income * 0.15;
  const yearlySavings = monthlySavings * 12;
  const setMoney = (id, val) => {
    document.getElementById(id).textContent = val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };
  setMoney('calc-income-display', income);
  setMoney('calc-monthly-savings', monthlySavings);
  setMoney('calc-yearly-savings', yearlySavings);
  setMoney('calc-future-reserve', yearlySavings * 2 * 1.10);
}

// ── Eventos ──
const LANDING_ACTIONS = {
  'scroll': (el) => scrollToSection(el.dataset.section),
  'toggle-menu': toggleMobileMenu,
  'toggle-theme': () => applyLandingTheme(currentLandingTheme() === 'light' ? 'dark-emerald' : 'light'),
  'toggle-faq': toggleFaq,
  'open-feature': (el) => openFeatureModal(el.dataset.feature),
  'close-feature': closeFeatureModal,
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-landing-action]');
  if (!el) return;
  const action = el.dataset.landingAction;
  if (action === 'backdrop') {
    // Clique dentro do diálogo também chega aqui: só o fundo fecha, e os links seguem funcionando
    if (e.target === el) closeFeatureModal();
    return;
  }
  e.preventDefault();
  LANDING_ACTIONS[action](el);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeFeatureModal();
});

document.addEventListener('DOMContentLoaded', () => {
  applyLandingTheme(currentLandingTheme());
  incomeSlider.addEventListener('input', updateCalculator);
  updateCalculator();
});
