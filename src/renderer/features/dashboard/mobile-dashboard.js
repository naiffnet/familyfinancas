/**
 * src/renderer/features/dashboard/mobile-dashboard.js
 * Início no celular: previsão do fim do mês + livre por dia, dica do FinancialCoach,
 * carrossel de cartões, saldo nos bancos e contas fixas + avulsos do mês com pagamento em 1 toque.
 */

async function renderMobileAppDashboard(container) {
  if (!container) container = document.getElementById('page-dashboard');
  if (!container) return;

  const now          = new Date();
  const currentMonth = State.currentMonth || (now.getMonth() + 1);
  const currentYear  = State.currentYear  || now.getFullYear();
  const userId       = State.user?.id || 1;

  container.innerHTML = `
    <div class="mobile-lean-container">
      <div class="skeleton-block" style="height:48px;margin-bottom:4px;"></div>
      <div class="skeleton-block" style="height:190px;"></div>
      <div class="skeleton-block" style="height:18px;width:140px;margin-top:8px;"></div>
      <div class="skeleton-block" style="height:150px;"></div>
      <div class="skeleton-block" style="height:60px;"></div>
      <div class="skeleton-block" style="height:60px;"></div>
    </div>
  `;

  const [summary, cashflow] = await Promise.all([
    window.api.dashboard.getSummary({ userId, month: currentMonth, year: currentYear }),
    window.api.reports.getCashflow({ userId, month: currentMonth, year: currentYear }).catch(() => [])
  ]);

  const txs          = Array.isArray(cashflow) ? cashflow : [];
  const accounts     = summary.accounts || [];
  const creditCards  = accounts.filter(a => a.type === 'credit');
  const bankAccounts = accounts.filter(a => a.type !== 'credit');

  // Diagnóstico financeiro para leigos (mesmo motor do PC/Web)
  const coach = FinancialCoach.analyze({ summary, txs, month: currentMonth, year: currentYear, now });

  const monthShort = `${fmt.monthName(currentMonth).slice(0, 3)} ${currentYear}`;
  const isLight    = document.documentElement.getAttribute('data-theme') === 'light';
  const accountsExpanded = localStorage.getItem('mobile_accounts_expanded') === 'true';

  const endLabel = coach.projectedEndBalance >= 0 ? 'Vai Sobrar no Fim do Mês' : 'Vai Faltar no Fim do Mês';
  const endColor = coach.projectedEndBalance >= 0 ? '#10b981' : '#ef4444';
  const commitBarPct = Math.min(100, Math.max(0, coach.commitmentPct));
  const commitBarColor = commitBarPct > 90 ? '#ef4444' : commitBarPct > 75 ? '#f59e0b' : '#10b981';

  container.innerHTML = `
    <div class="mobile-lean-container">

      <!-- 1. Header Unificado: Saudação + Seletor de Mês + Tema -->
      <div class="mobile-lean-header">
        <div class="user-pill" data-action="navigate" data-page="settings">
          ${renderAvatarHtml(State.user, 34)}
          <div class="user-pill-texts">
            <span class="user-greeting">Olá, ${escapeHtml((State.user?.name || 'Usuário').split(' ')[0])}</span>
            <span class="user-family-badge">🏠 ${escapeHtml(State.familyName || 'Minha Família')}</span>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <div class="mobile-compact-month">
            <button class="btn-compact-month" id="m-prev-month" aria-label="Mês anterior">‹</button>
            <span class="compact-month-text">${monthShort}</span>
            <button class="btn-compact-month" id="m-next-month" aria-label="Próximo mês">›</button>
          </div>
          <button class="mobile-header-theme-btn" id="m-header-privacy-btn" aria-label="Ocultar ou mostrar valores">
            ${document.body.classList.contains('privacy-blur') ? '🙈' : '👁️'}
          </button>
          <button class="mobile-header-theme-btn" id="m-header-theme-btn" aria-label="Alternar tema claro ou escuro">
            ${isLight ? '🌙' : '☀️'}
          </button>
        </div>
      </div>

      <!-- 2. Hero Card com Nota de Saúde (0-100), Mentor & Livre por Dia -->
      <div class="mobile-hero-balance-card">
        <div class="hero-balance-header">
          <span class="hero-balance-label">${endLabel}</span>
          <span class="coach-pill-badge coach-pill-${coach.health.level}">Nota ${coach.score}/100 • ${coach.health.badge}</span>
        </div>

        <div class="hero-balance-value money-num" style="color:${endColor};">
          ${fmt.currency(coach.projectedEndBalance)}
        </div>

        ${coach.isCurrentMonth && coach.projectedEndBalance > 0 ? `
          <div class="mobile-safe-day-strip">
            <span>✨ Livre para gastar hoje:</span>
            <strong class="money-num">${fmt.currency(coach.safePerDay)}/dia</strong>
          </div>
        ` : ''}

        <!-- Dica humana do Mentor Financeiro -->
        <div class="mobile-coach-tip" style="border-left-color:${H(coach.health.color)};">
          <strong>${escapeHtml(coach.health.headline)}</strong>
          <span>${escapeHtml(coach.health.advice)}</span>
        </div>

        <div class="hero-inout-row" style="margin-top:12px;">
          <div class="hero-inout-item">
            <span class="inout-label">💰 Entrou</span>
            <span class="inout-val inout-inc money-num">${fmt.currency(coach.paidIncome)}</span>
          </div>
          <div class="hero-inout-sep"></div>
          <div class="hero-inout-item">
            <span class="inout-label">✅ Já Pago</span>
            <span class="inout-val money-num" style="color:var(--text-primary);">${fmt.currency(coach.paidExpense)}</span>
          </div>
          <div class="hero-inout-sep"></div>
          <div class="hero-inout-item">
            <span class="inout-label">⏳ Falta Pagar</span>
            <span class="inout-val inout-exp money-num">${fmt.currency(coach.pendingExpense)}</span>
          </div>
        </div>

        <div class="hero-budget-bar-wrap">
          <div class="hero-budget-labels">
            <span>Renda comprometida no mês</span>
            <span style="font-weight:800;color:${commitBarColor};">${coach.commitmentPct}%</span>
          </div>
          <div class="hero-budget-bar-bg">
            <div class="hero-budget-bar-fill" style="width:${commitBarPct}%;background:${commitBarColor};"></div>
          </div>
        </div>
      </div>

      <!-- 3. Atalhos Rápidos Visíveis -->
      <div class="mobile-quick-strip">
        <button class="mq-chip mq-chip-expense" id="m-ab-expense">💸 + Gasto</button>
        <button class="mq-chip mq-chip-income" id="m-ab-income">💰 + Entrada</button>
        <button class="mq-chip mq-chip-scan" id="m-ab-scanner">📷 Cupom QR</button>
      </div>

      <!-- 4. Cartões de Crédito -->
      <div class="mobile-block-header">
        <div class="block-title-wrap">
          <span class="block-title">💳 Cartões de Crédito</span>
          <span class="block-badge">${creditCards.length}</span>
        </div>
        <button class="block-link" data-action="navigate" data-page="accounts">Ver Todos →</button>
      </div>
      <div class="mobile-cards-slider" id="m-cards-slider">
        ${_mobileCardSliderHtml(creditCards, summary, currentMonth)}
      </div>

      <!-- 5. Contas & Saldos (Colapsável) -->
      <div class="mobile-block-header accounts-toggle-header" id="m-accounts-toggle-header" style="margin-top:10px; cursor:pointer;" data-action="toggle-mobile-accounts">
        <div class="block-title-wrap">
          <span class="block-title">🏦 Saldo nos Bancos</span>
          <span class="accounts-chevron" id="m-accounts-chevron">${accountsExpanded ? '▾' : '▸'}</span>
          <span class="accounts-summary-badge money-num" id="m-accounts-summary-badge">${fmt.currency(bankAccounts.reduce((acc, a) => acc + (a.balance || 0), 0))}</span>
        </div>
        <button class="block-link" data-action="navigate" data-page="accounts" data-stop-prop="1">Abrir →</button>
      </div>
      <div class="mobile-lean-accounts ${accountsExpanded ? '' : 'collapsed'}" id="m-lean-accounts">
        ${_mobileBankAccountsHtml(bankAccounts)}
      </div>

      <!-- 6. Próximas Contas e Gastos do Mês (Fixas + Avulsos!) -->
      <div class="mobile-block-header" style="margin-top:10px;">
        <span class="block-title">📋 Contas & Gastos (${txs.length})</span>
        <button class="block-link" data-action="navigate" data-page="recurring">Ver Tudo →</button>
      </div>
      <div class="mobile-lean-tx-list" id="m-tx-list">
        ${_mobileTxListHtml(txs, currentMonth, currentYear, monthShort)}
      </div>

    </div>
  `;

  _bindMobileHeaderAndChips(container);
  _bindMobileCardDots();
  document.querySelectorAll('.lean-tx-item[data-is-paid="0"]').forEach(_bindMobileSwipeToPay);
}

// ── Blocos de HTML ─────────────────────

function _mobileCardSliderHtml(creditCards, summary, month) {
  if (creditCards.length === 0) {
    return `<div class="empty-slider-box">
      <p>Nenhum cartão cadastrado ainda.</p>
      <button class="btn btn-secondary btn-sm" data-action="navigate" data-page="accounts">+ Cadastrar Cartão</button>
    </div>`;
  }

  const dotsHtml = creditCards.length > 1
    ? `<div class="slider-dots" id="m-slider-dots">
        ${creditCards.map((_, i) => `<div class="slider-dot ${i === 0 ? 'active' : ''}" data-idx="${i}"></div>`).join('')}
      </div>`
    : '';

  return creditCards.map((card, i) => {
    const limit       = card.credit_limit || 0;
    const invoiceAmt  = (summary.cardMonthlyInvoices?.[card.id] !== undefined)
      ? summary.cardMonthlyInvoices[card.id] : (card.current_invoice || 0);
    const committed   = (summary.cardSpending?.[card.id] !== undefined)
      ? summary.cardSpending[card.id] : (card.credit_used || invoiceAmt);
    const available   = limit - committed;
    const isExceeded  = limit > 0 && committed > limit;
    const pctUsed     = limit > 0 ? Math.min(100, Math.max(0, Math.round((committed / limit) * 100))) : 0;
    const statusColor = isExceeded || pctUsed > 85 ? '#ef4444' : pctUsed > 60 ? '#f59e0b' : '#10b981';

    const skin  = getPhysicalCardSkin(card);
    const last4 = card.card_last_digits ? String(card.card_last_digits).slice(-4) : String(1000 + ((card.id || 1) * 317) % 8999);

    return `
      <div class="slider-card-item phys-bank-card" data-card-idx="${i}" style="background:${H(skin.bg)}; border-color:${H(skin.border)}; color:#f8fafc;">
        <div class="phys-card-sheen"></div>
        <div class="phys-card-header">
          ${renderOfficialInstitutionLogo(card.bank, card.name)}
          <div class="phys-card-header-right">${renderCardNetworkBrand(skin.network)}</div>
        </div>

        <div class="phys-card-chip-row" style="margin:6px 0 4px;">
          <div style="display:flex;align-items:center;gap:10px;">
            ${renderEmvChipSvg(skin.chip)}
            <div class="phys-card-number">•••• ${H(last4)}</div>
          </div>
          <span class="phys-holder-meta">${escapeHtml(card.user_name ? card.user_name.split(' ')[0].toUpperCase() : 'TITULAR')}</span>
        </div>

        <div class="slider-card-name" style="margin-bottom:6px;font-size:13px;letter-spacing:0.04em;opacity:0.9;">${escapeHtml(card.name.toUpperCase())}</div>

        <div class="phys-card-footer-glass">
          <div class="phys-footer-nums">
            <div>
              <span class="phys-f-lbl">Fatura ${fmt.monthName(month).slice(0, 3)}</span>
              <strong class="phys-f-val money-num" style="color:#fecaca;">${fmt.currency(invoiceAmt)}</strong>
            </div>
            <div style="text-align:right;">
              <span class="phys-f-lbl">${isExceeded ? '⚠️ Excedido' : 'Limite Livre'}</span>
              <strong class="phys-f-val money-num" style="color:${available < 0 ? '#fca5a5' : '#6ee7b7'};">${fmt.currency(available)}</strong>
            </div>
          </div>
          <div class="phys-bar-bg">
            <div class="phys-bar-fill" style="width:${pctUsed}%;background:${statusColor};"></div>
          </div>
        </div>

        <button class="slider-btn" style="margin-top:8px;" data-action="mobile-quick-entry" data-type="expense" data-card-id="${Number(card.id) || 0}">
          + Registrar compra neste cartão
        </button>
      </div>
    `;
  }).join('') + dotsHtml;
}

function _mobileBankAccountsHtml(bankAccounts) {
  if (bankAccounts.length === 0) {
    return `<p style="font-size:12px;color:var(--text-muted);text-align:center;padding:10px 0;">Nenhuma conta bancária cadastrada.</p>`;
  }
  const icons = { wallet: '💵', savings: '🐖' };
  return bankAccounts.map(acc => {
    const bal = acc.balance || 0;
    return `
      <div class="lean-acc-row">
        <div class="lean-acc-left">
          <div class="lean-acc-icon">${icons[acc.type] || '🏦'}</div>
          <div>
            <div class="lean-acc-name">${escapeHtml(acc.name)}</div>
            <div class="lean-acc-owner">${escapeHtml(acc.user_name ? acc.user_name.split(' ')[0] : 'Família')}</div>
          </div>
        </div>
        <div class="lean-acc-val money-num" style="color:${bal < 0 ? '#ef4444' : '#10b981'};font-weight:800;">
          ${fmt.currency(bal)}
        </div>
      </div>`;
  }).join('');
}

function _mobileTxDay(tx) {
  if (tx.date) {
    const parts = String(tx.date).split(' ')[0].split('-');
    if (parts.length === 3) return parseInt(parts[2], 10) || 1;
  }
  return tx.due_day || 1;
}

/** Grupo em que o lançamento aparece na lista; `diffMonths` < 0 quando o mês exibido já passou. */
function _mobileTxGroup(tx, day, today, diffMonths) {
  const isPaid = tx.is_paid === 1 || tx.is_paid === true;
  if (isPaid || tx.type !== 'expense') return { name: 'Já Pagos & Entradas', icon: '✅', order: 5 };
  if (diffMonths < 0 || (diffMonths === 0 && day < today)) return { name: 'Atrasadas — Pagar Primeiro', icon: '🚨', order: 1 };
  if (diffMonths === 0 && day === today) return { name: 'Vencem Hoje', icon: '📌', order: 2 };
  if (diffMonths === 0 && day <= today + 6) return { name: 'Próximos 7 Dias', icon: '📅', order: 3 };
  return { name: 'Falta Pagar no Mês', icon: '⏳', order: 4 };
}

function _mobileTxListHtml(txs, month, year, monthShort) {
  if (txs.length === 0) {
    return `<div class="empty-tx-box">
      <span>📝</span>
      <p>Nenhuma conta ou gasto registrado em ${monthShort}.</p>
      <button class="btn btn-primary btn-sm" data-action="mobile-quick-entry" data-type="expense">+ Registrar Primeiro Gasto</button>
    </div>`;
  }

  const now        = new Date();
  const today      = now.getDate();
  const diffMonths = (year - now.getFullYear()) * 12 + (month - (now.getMonth() + 1));

  const relativeDay = (day) => {
    const near = diffMonths === 0 ? { '0': 'Hoje', '1': 'Amanhã', '-1': 'Ontem' }[day - today] : null;
    const weekDay = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][new Date(year, month - 1, day).getDay()];
    return near || `${weekDay}, dia ${day}`;
  };

  const enriched = txs.map(item => {
    const day = _mobileTxDay(item);
    return { item, day, group: _mobileTxGroup(item, day, today, diffMonths) };
  });
  enriched.sort((a, b) => {
    if (a.group.order !== b.group.order) return a.group.order - b.group.order;
    if (a.group.order === 5) return b.day - a.day; // Pagos: mais recentes primeiro
    return a.day - b.day; // A pagar: vencimento mais próximo primeiro
  });

  let lastGroupName = null;
  let html = '';

  for (const { item, day, group } of enriched.slice(0, 25)) {
    const isPaid    = item.is_paid === 1 || item.is_paid === true;
    const isExpense = item.type === 'expense';
    const catIcon   = item.category_icon || (isExpense ? '💸' : '💰');

    if (group.name !== lastGroupName) {
      html += `<div class="tx-group-header"><span>${group.icon} ${group.name}</span></div>`;
      lastGroupName = group.name;
    }

    const accBadge = item.account_name
      ? `<span class="mobile-tx-acc-pill">${escapeHtml(item.account_name.split(' ')[0])}</span>`
      : '';

    html += `
      <div class="lean-tx-item ${isPaid ? 'paid' : 'pending'}"
           data-item-id="${H(item.id)}"
           data-item-date="${H(item.date || '')}"
           data-is-paid="${isPaid ? '1' : '0'}"
           data-action="go-to-tx" data-recurring-id="${item.recurring_item_id ? (Number(item.recurring_item_id) || 0) : ''}" data-tx-id="${Number(item.id) || 0}" data-type="${H(item.type)}" data-month="${Number(month) || 0}" data-year="${Number(year) || 0}">

        <div class="lean-tx-swipe-reveal-pay">✓ Pagar</div>

        <div class="lean-tx-left">
          <div class="lean-tx-icon">${H(catIcon)}</div>
          <div style="min-width:0;">
            <div class="lean-tx-title">${escapeHtml(item.description || item.name || 'Lançamento')}${accBadge}</div>
            <div class="lean-tx-sub">
              <span>${relativeDay(day)}</span>
              <span>•</span>
              <span class="status-tag ${isPaid ? 'tag-paid' : 'tag-pending'}">${isPaid ? (isExpense ? '✓ Pago' : '✓ Recebido') : (isExpense ? '⏳ Falta pagar' : '⏳ A receber')}</span>
            </div>
          </div>
        </div>
        <div class="lean-tx-right">
          <div class="lean-tx-amount money-num" style="color:${isExpense ? '#ef4444' : '#10b981'};font-weight:800;">
            ${isExpense ? '-' : '+'}${fmt.currency(item.amount || 0)}
          </div>
          ${!isPaid && isExpense ? `
            <button class="lean-pay-btn" data-action="mobile-pay-tx" data-tx-id="${Number(item.id) || 0}" data-date="${H(item.date || '')}">
              ✓ Pagar
            </button>` : ''}
        </div>
      </div>
    `;
  }

  if (txs.length > 25) {
    html += `
      <button class="block-link" style="width:100%;padding:10px;text-align:center;font-size:12px;"
        data-action="navigate" data-page="recurring">
        Ver todos os ${txs.length} lançamentos do mês →
      </button>
    `;
  }

  return html;
}

// ── Eventos ────────────────────────────

function _bindMobileHeaderAndChips(container) {
  const onClick = (id, handler) => document.getElementById(id)?.addEventListener('click', handler);

  onClick('m-header-privacy-btn', () => {
    togglePrivacyMode();
    renderMobileAppDashboard(container);
  });
  onClick('m-header-theme-btn', () => {
    document.getElementById('app-theme-toggle')?.click();
    setTimeout(() => renderMobileAppDashboard(container), 50);
  });

  onClick('m-ab-expense', () => { vibrateDevice(20); openMobileQuickEntry('expense'); });
  onClick('m-ab-income',  () => { vibrateDevice(20); openMobileQuickEntry('income'); });
  onClick('m-ab-scanner', () => { vibrateDevice(20); openNFCeScannerModal(); });

  const changeMonth = (step) => {
    let m = State.currentMonth + step, y = State.currentYear;
    if (m < 1) { m = 12; y--; }
    if (m > 12) { m = 1; y++; }
    State.currentMonth = m; State.currentYear = y;
    renderMobileAppDashboard(container);
  };
  onClick('m-prev-month', () => changeMonth(-1));
  onClick('m-next-month', () => changeMonth(1));
}

/** Bolinhas do carrossel de cartões, sincronizadas com a rolagem (só existem com 2 cartões ou mais). */
function _bindMobileCardDots() {
  const slider = document.getElementById('m-cards-slider');
  const dots = document.querySelectorAll('#m-slider-dots .slider-dot');
  if (!slider || dots.length === 0) return;
  const cardWidth = (fallback) => slider.querySelector('.slider-card-item')?.offsetWidth || fallback;

  slider.addEventListener('scroll', () => {
    const activeIdx = Math.round(slider.scrollLeft / (cardWidth(1) + 10));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === activeIdx));
  }, { passive: true });

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      slider.scrollTo({ left: parseInt(dot.dataset.idx) * (cardWidth(260) + 10), behavior: 'smooth' });
    });
  });
}

/** Arrastar um item pendente para a direita abre o pagamento. */
function _bindMobileSwipeToPay(item) {
  let startX = 0, currentX = 0, isDragging = false;
  const THRESHOLD = 70;

  item.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    isDragging = false;
  }, { passive: true });

  item.addEventListener('touchmove', e => {
    currentX = e.touches[0].clientX;
    const diffX = currentX - startX;
    if (Math.abs(diffX) > 8) {
      isDragging = true;
      item.style.transform = `translateX(${Math.max(-120, Math.min(120, diffX))}px)`;
      item.style.transition = 'none';
    }
  }, { passive: true });

  item.addEventListener('touchend', () => {
    item.style.transition = 'transform 0.25s ease';
    item.style.transform  = 'translateX(0)';

    if (isDragging && currentX - startX > THRESHOLD) {
      vibrateDevice([30, 20, 30]);
      const itemId = parseInt(item.dataset.itemId);
      const itemDate = item.dataset.itemDate || null;
      item.style.opacity = '0.5';
      setTimeout(() => openPaymentModal(itemId, itemDate, () => renderMobileAppDashboard()), 180);
    }
    isDragging = false;
  }, { passive: true });
}

// ── Chamadas pela delegação de eventos em core/router.js ──

function openMobileQuickEntry(type = 'expense', accountId = null) {
  if (MobileShell.isMobile) {
    MobileQuickEntry.open(type, accountId);
  } else {
    openAvulsoModal(type, null, null, type, accountId ? { accountId } : null);
  }
}

function toggleMobileAccountsList() {
  const container = document.getElementById('m-lean-accounts');
  const chevron   = document.getElementById('m-accounts-chevron');
  if (!container) return;

  const expanded = !container.classList.toggle('collapsed');
  if (chevron) chevron.textContent = expanded ? '▾' : '▸';
  localStorage.setItem('mobile_accounts_expanded', String(expanded));
  vibrateDevice(expanded ? 15 : 10);
}
