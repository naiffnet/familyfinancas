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
  if (btn) {
    btn.innerHTML = isLight
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
    btn.title = isLight ? 'Mudar para Modo Escuro' : 'Mudar para Modo Claro';
  }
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
    badge: 'Cartões',
    title: 'Cartões e faturas',
    tagline: 'Saiba quanto vem na fatura antes de ela chegar.',
    problem: 'As parcelas antigas ocupam o limite, e a fatura chega maior do que se esperava.',
    benefits: [
      { title: 'Dia certo', desc: 'Você cadastra o dia em que a fatura fecha e o dia em que vence.' },
      { title: 'Quanto ainda pode usar', desc: 'O app mostra quanto do limite já está ocupado e quanto sobra.' },
      { title: 'Marcar como paga', desc: 'Ao marcar a fatura como paga, o valor sai da conta escolhida e o limite volta.' },
      { title: 'A cara do seu banco', desc: 'Cada cartão aparece com as cores do banco.' }
    ],
    highlight: '💡 Compras feitas depois que a fatura fecha só entram na fatura seguinte.'
  },
  reneg: {
    icon: '🤝',
    badge: 'Novo',
    title: 'Acordo da fatura',
    tagline: 'A fatura pesou e você combinou parcelas com o banco? Anote aqui.',
    problem: 'Depois do acordo, fica difícil saber quanto falta pagar e quanto do limite está preso.',
    benefits: [
      { title: 'Veja o total', desc: 'O app mostra quanto você vai pagar no total e quanto é a mais que a fatura.' },
      { title: 'Entrada e parcelas', desc: 'A entrada e as parcelas ficam anotadas nos meses certos.' },
      { title: 'Limite do cartão', desc: 'O limite volta aos poucos, conforme você paga as parcelas.' },
      { title: 'Todos acompanham', desc: 'A família vê quanto falta para terminar.' }
    ],
    highlight: '⭐ O acordo é feito com o banco. O app só anota e organiza.'
  },
  recurring: {
    icon: '🔄',
    badge: 'Contas de todo mês',
    title: 'Contas que se repetem entram sozinhas',
    tagline: 'Cadastre uma vez e pronto: todo mês elas aparecem.',
    problem: 'Anotar água, luz, aluguel e parcelas todo mês cansa, e esquecer custa multa.',
    benefits: [
      { title: 'Todo mês, sozinhas', desc: 'Contas, parcelas e salário aparecem no mês sem digitar de novo.' },
      { title: 'Mudou o valor?', desc: 'Mude só este mês ou este mês e os próximos.' },
      { title: 'Parcelas contadas', desc: 'Você vê 1/12, 2/12… e sabe quando termina.' },
      { title: 'O que já tem dono', desc: 'Veja quanto do que entra já vai para as contas do mês.' }
    ],
    highlight: '🚀 Menos digitação e menos conta esquecida.'
  },
  family: {
    icon: '👨‍👩‍👧‍👦',
    badge: 'Para a casa toda',
    title: 'Cada filho com a sua tela',
    tagline: 'Adultos veem tudo. Filhos veem o que é deles.',
    problem: 'É difícil ensinar os filhos a cuidar do dinheiro sem mostrar todas as contas da casa.',
    benefits: [
      { title: 'Você escolhe', desc: 'O responsável decide o que cada pessoa pode ver.' },
      { title: 'Tela para crianças', desc: 'Quanto tem, quanto já gastou e um botão para anotar.' },
      { title: 'Cofrinhos', desc: 'Os filhos maiores podem juntar dinheiro para o que querem comprar.' },
      { title: 'Quem mudou o quê', desc: 'Dá para ver quem anotou ou mudou cada gasto.' }
    ],
    highlight: '🧸 Aprender a cuidar da mesada desde cedo ajuda para a vida toda.'
  },
  security: {
    icon: '🛡️',
    badge: 'Privacidade & LGPD',
    title: 'Privacidade & Controle dos Seus Dados',
    tagline: 'Seus dados financeiros não são produto: sem anúncios, sem venda e com você no controle.',
    problem: 'Muita gente deixa de organizar as contas por medo de não saber quem vê seus dados e para que eles são usados.',
    benefits: [
      { title: 'Cada Família Separada', desc: 'Uma família não enxerga a outra, e o responsável escolhe o que cada pessoa da casa pode ver e mudar.' },
      { title: 'Dados Pessoais Criptografados', desc: 'CPF, contatos, data de nascimento e pergunta de segurança são criptografados (AES-256-GCM) antes de gravar.' },
      { title: 'Seus Direitos na LGPD', desc: 'Veja, corrija, baixe ou apague seus dados direto em Configurações, sem precisar pedir para ninguém.' },
      { title: 'Cópias & Exportação', desc: 'O app faz uma cópia de segurança por dia, e você exporta seu histórico em Excel, CSV ou JSON quando quiser.' }
    ],
    highlight: '🔒 No programa instalado, seus dados ficam só no seu computador. No site, ficam em servidor de hospedagem em São Paulo.'
  },
  loans: {
    badge: 'Novo',
    title: 'Emprestado / A Receber & Projetos',
    tagline: 'Separe o que é seu do que você passou no cartão para parentes, amigos ou viagens.',
    problem: 'Compras emprestadas no cartão e gastos de viagem se misturam com o orçamento mensal da casa.',
    benefits: [
      { title: 'A Receber e A Pagar', desc: 'Registre quem te deve ou para quem você deve, com quitação parcial ou total.' },
      { title: 'Projetos e Eventos', desc: 'Crie um orçamento próprio para viagem, reforma ou festa fora do ciclo mensal.' },
      { title: 'Ritmo diário', desc: 'Veja quanto ainda pode gastar por dia até o fim do evento ou do mês.' },
      { title: 'Calendário do mês', desc: 'Identifique visualmente os dias com mais vencimentos antes de apertar.' }
    ],
    highlight: 'Organização real para a vida fora da planilha.'
  },
  reports: {
    icon: '📊',
    badge: 'Análises',
    title: 'Veja o que entra e o que sai',
    tagline: 'Descubra para onde foi o dinheiro e onde dá para economizar.',
    problem: 'Saber só quanto tem na conta não mostra onde o dinheiro foi parar.',
    benefits: [
      { title: 'Mês a mês', desc: 'Compare o que entrou e o que saiu em cada mês.' },
      { title: 'Por tipo de gasto', desc: 'Mercado, casa, lazer: toque em um deles e veja cada gasto.' },
      { title: 'Próximos 30 dias', desc: 'Saiba antes se algum dia pode faltar dinheiro.' },
      { title: 'Planilha', desc: 'Baixe tudo para abrir no Excel quando quiser.' }
    ],
    highlight: '📈 Com o mês à vista, fica mais fácil decidir o próximo passo.'
  }
};

function openFeatureModal(featureKey) {
  const data = FEATURES_DATA[featureKey];
  if (!data) return;
  const setText = (part, text) => { document.getElementById(`feature-modal-${part}`).textContent = text; };
  setText('badge', data.badge);
  setText('title', data.title);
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
  const income = parseFloat(incomeSlider?.value) || 7000;
  const monthlySavings = income * 0.15;
  const yearlySavings = monthlySavings * 12;
  const formatBrl = (val) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const setMoney = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = formatBrl(val);
  };
  setMoney('calc-income-display', income);
  setMoney('calc-monthly-savings', monthlySavings);
  setMoney('calc-yearly-savings', yearlySavings);
  setMoney('calc-future-reserve', yearlySavings * 2 * 1.10);

  const dynamicCta = document.getElementById('calc-dynamic-cta');
  if (dynamicCta) {
    dynamicCta.textContent = `Começar a guardar ${formatBrl(monthlySavings)}/mês agora ➔`;
  }
}

// ── Barra Sticky Mobile: só aparece quando nem Hero nem seção PagBank estão visíveis ──
function initMobileStickyCta() {
  const stickyBar = document.getElementById('mobile-sticky-cta');
  const heroEl = document.querySelector('.hero-section');
  const supportEl = document.getElementById('apoio-section');
  if (!stickyBar || !heroEl || typeof IntersectionObserver === 'undefined') return;

  let heroVisible = true;
  let supportVisible = false;

  const syncVisibility = () => {
    const shouldShow = !heroVisible && !supportVisible;
    stickyBar.classList.toggle('is-visible', shouldShow);
    stickyBar.setAttribute('aria-hidden', String(!shouldShow));
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.target === heroEl) heroVisible = entry.isIntersecting;
      if (entry.target === supportEl) supportVisible = entry.isIntersecting;
    });
    syncVisibility();
  }, { threshold: 0.05 });

  observer.observe(heroEl);
  if (supportEl) observer.observe(supportEl);
}

// ── Prévia interativa do Dock no Hero ──
function switchPreviewTab(btn) {
  const key = btn.dataset.preview;
  if (!key) return;
  document.querySelectorAll('.imp-dock-item').forEach((item) => {
    const active = item === btn;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.imp-preview-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.dataset.previewPanel === key);
  });
  const titleEl = document.getElementById('imp-preview-title');
  if (titleEl && btn.dataset.title) titleEl.textContent = btn.dataset.title;
}

// ── Eventos ──
const LANDING_ACTIONS = {
  'scroll': (el) => scrollToSection(el.dataset.section),
  'toggle-menu': toggleMobileMenu,
  'toggle-theme': () => applyLandingTheme(currentLandingTheme() === 'light' ? 'dark-emerald' : 'light'),
  'toggle-faq': toggleFaq,
  'open-feature': (el) => openFeatureModal(el.dataset.feature),
  'close-feature': closeFeatureModal,
  'switch-preview': switchPreviewTab,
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
  if (e.key === 'Escape') {
    closeFeatureModal();
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    const card = e.target.closest?.('.clickable-card[data-landing-action="open-feature"]');
    if (card) {
      e.preventDefault();
      openFeatureModal(card.dataset.feature);
    }
  }
});

document.addEventListener('DOMContentLoaded', () => {
  applyLandingTheme(currentLandingTheme());
  if (incomeSlider) {
    incomeSlider.addEventListener('input', updateCalculator);
  }
  updateCalculator();
  initMobileStickyCta();
});
