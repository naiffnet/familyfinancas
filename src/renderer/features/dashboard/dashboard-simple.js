/**
 * src/renderer/features/dashboard/dashboard-simple.js
 * Tela inicial "Meu Mês" (PC/web) — versão simples para famílias sem formação financeira.
 *
 * Princípios (pesquisa de mercado: Organizze, Mobills, apps "safe to spend", Monzo):
 *  1. Uma pergunta respondida no topo: "quanto ainda dá para gastar este mês?" (contas já descontadas).
 *  2. Status em palavras do dia a dia (Tranquilo / Atenção / Apertado), sem nota abstrata nem jargão (50-30-20).
 *  3. "Para fazer agora": só o que exige ação (contas atrasadas e vencendo), com pagamento em 1 clique.
 *  4. Contas e cartões em uma faixa compacta; detalhes ficam nas telas próprias.
 *  5. Poucos números, cada um com uma frase explicando o que significa.
 */

const SIMPLE_STATUS = {
  safe:       { label: 'Tranquilo', icon: '🟢', cls: 'ok' },
  warning:    { label: 'Atenção',   icon: '🟡', cls: 'warn' },
  danger:     { label: 'Apertado',  icon: '🔴', cls: 'bad' },
  onboarding: { label: 'Começando', icon: '👋', cls: 'neutral' },
};

function renderSimpleHomeDashboard(contentDiv, opts) {
  const {
    members, activeMemberFilter, summary, monthly, txs, potentialDuplicates,
    unpaidBills, openInvoices, activeMemberName, coach,
  } = opts;

  contentDiv.innerHTML = `
    ${members.length > 1 ? _simpleMemberChips(members, activeMemberFilter) : ''}
    ${activeMemberName ? `
      <div class="sd-member-banner">
        <span>Mostrando só os lançamentos de <strong>${escapeHtml(activeMemberName)}</strong></span>
        <button type="button" class="sd-link" data-action="reset-member-filter">Ver a família toda</button>
      </div>` : ''}

    ${coach.hasAnyActivity ? '' : _simpleOnboarding()}

    <div class="sd-grid-top">
      ${_simpleHero(coach)}
      ${_simpleTodo({ summary, unpaidBills, openInvoices, potentialDuplicates })}
    </div>

    ${_simpleAccountsStrip(summary)}

    <div class="sd-grid-bottom">
      ${_simpleWhereMoneyWent(txs)}
      ${_simpleMonthCompare(monthly)}
    </div>

    <div id="dash-alerts-expanded-container" style="display:none;margin-bottom:16px;"></div>
  `;
}

function _simpleMemberChips(members, active) {
  return `
    <div class="sd-members" role="group" aria-label="Ver por pessoa">
      <button type="button" class="dash-filter-chip ${active === 'all' ? 'active' : ''}" data-member-filter="all">🏠 Família toda</button>
      ${members.map(m => `
        <button type="button" class="dash-filter-chip ${String(active) === String(m.id) ? 'active' : ''}" data-member-filter="${H(m.id)}">
          <span class="sd-dot" style="background:${H(m.color)}"></span>${escapeHtml(String(m.name).split(' ')[0])}
        </button>`).join('')}
    </div>`;
}

function _simpleOnboarding() {
  return `
    <div class="sd-card sd-onboarding">
      <div class="sd-card-title">Comece por aqui — leva 2 minutos</div>
      <p class="sd-muted">Conte ao app onde está seu dinheiro e quanto você recebe. Ele faz as contas sozinho.</p>
      <div class="sd-onb-steps">
        <button type="button" class="sd-onb-step" data-action="navigate" data-page="accounts"><b>1</b> Cadastrar banco ou cartão</button>
        <button type="button" class="sd-onb-step" data-action="quick-entry" data-type="income"><b>2</b> Informar o salário</button>
        <button type="button" class="sd-onb-step" data-action="quick-entry" data-type="expense"><b>3</b> Lançar o primeiro gasto</button>
      </div>
    </div>`;
}

/** Recebe o diagnóstico de FinancialCoach.analyze(). */
function _simpleHero({ projectedEndBalance: free, expectedIncome, paidExpense, pendingExpense, isCurrentMonth, safePerDay, daysRemaining, health }) {
  const status = SIMPLE_STATUS[health.level];
  const monthName = fmt.monthYear(State.currentMonth, State.currentYear).split(/\s|\//)[0].toLowerCase();
  const positive = free >= 0;
  const base = Math.max(1, expectedIncome, paidExpense + pendingExpense);
  const pctPaid = Math.min(100, (paidExpense / base) * 100);
  const pctPending = Math.min(100 - pctPaid, (pendingExpense / base) * 100);
  const pctFree = Math.max(0, 100 - pctPaid - pctPending);

  const subline = positive
    ? (isCurrentMonth && safePerDay > 0
        ? `Isso dá cerca de <strong class="money-num">${fmt.currency(safePerDay)}</strong> por dia nos próximos ${H(daysRemaining)} dias.`
        : 'Já descontamos as contas que ainda faltam pagar.')
    : `As contas do mês passam do que entrou. Evite gastos que não são essenciais até equilibrar.`;

  return `
    <section class="sd-card sd-hero sd-hero-${status.cls}" aria-label="Resumo do mês">
      <div class="sd-hero-top">
        <span class="sd-status sd-status-${status.cls}">${status.icon} ${status.label}</span>
        <span class="sd-hero-hint">${escapeHtml(health.headline)}</span>
      </div>

      <div class="sd-hero-question">${positive ? `Ainda dá para gastar em ${escapeHtml(monthName)}` : `Falta dinheiro para fechar ${escapeHtml(monthName)}`}</div>
      <div class="sd-hero-value money-num ${positive ? '' : 'neg'}">${fmt.currency(Math.abs(free))}</div>
      <div class="sd-hero-sub">${subline}</div>

      <div class="sd-meter" role="img" aria-label="Divisão do dinheiro do mês">
        <span class="sd-meter-paid" style="width:${pctPaid.toFixed(1)}%"></span>
        <span class="sd-meter-pending" style="width:${pctPending.toFixed(1)}%"></span>
        <span class="sd-meter-free" style="width:${pctFree.toFixed(1)}%"></span>
      </div>
      <div class="sd-meter-legend">
        <span><i class="sd-dot sd-bg-in"></i>Entrou <b class="money-num">${fmt.currency(expectedIncome)}</b></span>
        <span><i class="sd-dot sd-bg-paid"></i>Já paguei <b class="money-num">${fmt.currency(paidExpense)}</b></span>
        <span><i class="sd-dot sd-bg-pending"></i>Falta pagar <b class="money-num">${fmt.currency(pendingExpense)}</b></span>
      </div>

      <div class="sd-actions">
        <button type="button" class="sd-btn sd-btn-out" data-action="quick-entry" data-type="expense"><span aria-hidden="true">−</span> Gastei</button>
        <button type="button" class="sd-btn sd-btn-in" data-action="quick-entry" data-type="income"><span aria-hidden="true">+</span> Recebi</button>
        <button type="button" class="sd-btn sd-btn-ghost" data-action="open-scanner" title="Ler o QR Code do cupom fiscal">📷 Ler cupom</button>
      </div>
    </section>`;
}

function _simpleTodo({ summary, unpaidBills, openInvoices, potentialDuplicates }) {
  const todayStr = fmt.dateDb(new Date());
  const in7 = new Date(); in7.setDate(in7.getDate() + 7);
  const in7Str = fmt.dateDb(in7);

  const invoiceItems = openInvoices.map(inv => ({
    _invoice: true,
    description: `Fatura do ${inv.card_name || 'cartão'}`,
    amount: Number(inv.amount) || 0,
    date: inv.due_date,
  }));
  const bills = [...unpaidBills, ...invoiceItems]
    .map(b => ({ ...b, _d: String(b.date || '').split(' ')[0] }))
    .sort((a, b) => a._d.localeCompare(b._d));
  const urgent = bills.filter(b => b._d && b._d <= in7Str);
  const shown = (urgent.length ? urgent : bills).slice(0, 5);
  const rest = bills.length - shown.length;

  const overdue = summary.overduePreviousItems;
  const overdueTotal = overdue.reduce((acc, t) => acc + (t.type === 'expense' ? Number(t.amount) || 0 : 0), 0);
  const dupCount = potentialDuplicates.length;

  const row = (b) => {
    const late = b._d && b._d < todayStr;
    const isToday = b._d === todayStr;
    const when = late ? `Atrasada desde ${H(fmt.date(b._d))}` : isToday ? 'Vence hoje' : `Vence ${H(fmt.date(b._d))}`;
    if (b._invoice) {
      return `
      <li class="sd-todo-item ${late ? 'late' : isToday ? 'today' : ''}">
        <span class="sd-todo-icon" aria-hidden="true">💳</span>
        <span class="sd-todo-text">
          <span class="sd-todo-name">${escapeHtml(b.description)}</span>
          <span class="sd-todo-when">${when}</span>
        </span>
        <span class="sd-todo-amt money-num">${fmt.currency(b.amount)}</span>
        <button type="button" class="sd-pay" data-action="navigate" data-page="recurring" title="Abre Contas & Gastos, em Faturas dos cartões">Pagar</button>
      </li>`;
    }
    return `
      <li class="sd-todo-item priority-item-clickable ${late ? 'late' : isToday ? 'today' : ''}" data-rec-id="${H(b.recurring_item_id || '')}" data-tx-id="${H(b.id || '')}" data-type="expense">
        <span class="sd-todo-icon" aria-hidden="true">${H(b.category_icon || '📋')}</span>
        <span class="sd-todo-text">
          <span class="sd-todo-name">${escapeHtml(b.description || 'Conta')}</span>
          <span class="sd-todo-when">${when}</span>
        </span>
        <span class="sd-todo-amt money-num">${fmt.currency(b.amount)}</span>
        ${hasPixCode(b) ? `<button type="button" class="sd-pay sd-pay-pix btn-dash-pix" data-id="${H(b.id)}" title="Pagar com PIX">PIX</button>` : ''}
        <button type="button" class="sd-pay btn-dash-pay-now" data-tx-id="${H(b.id)}" data-tx-date="${H(b._d)}">Paguei</button>
      </li>`;
  };

  const extras = [];
  if (overdue.length) {
    extras.push(`<button type="button" class="sd-todo-extra warn" id="pill-overdue">⚠️ ${overdue.length} conta${overdue.length > 1 ? 's' : ''} de meses anteriores em aberto · <b class="money-num">${fmt.currency(overdueTotal)}</b></button>`);
  }
  if (dupCount) {
    extras.push(`<button type="button" class="sd-todo-extra" id="pill-dedup">🛡️ ${dupCount} lançamento${dupCount > 1 ? 's' : ''} parece${dupCount > 1 ? 'm' : ''} repetido${dupCount > 1 ? 's' : ''} · revisar</button>`);
  }

  return `
    <section class="sd-card sd-todo" aria-label="Para fazer agora">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Para fazer agora</div>
          <div class="sd-muted">${urgent.length ? 'Contas atrasadas ou vencendo nos próximos 7 dias' : bills.length ? 'Próximas contas do mês' : ''}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="recurring">Ver todas</button>
      </div>
      ${shown.length
        ? `<ul class="sd-todo-list">${shown.map(row).join('')}</ul>`
        : `<div class="sd-empty">✅ <strong>Tudo em dia!</strong><br>Nenhuma conta aberta neste mês.</div>`}
      ${rest > 0 ? `<button type="button" class="sd-link sd-more" data-action="navigate" data-page="recurring">+ ${rest} outra${rest > 1 ? 's' : ''} conta${rest > 1 ? 's' : ''} no mês</button>` : ''}
      ${extras.length ? `<div class="sd-todo-extras">${extras.join('')}</div>` : ''}
    </section>`;
}

function _simpleAccountsStrip(summary) {
  const accounts = summary.accounts.filter(a => a.type !== 'investment');
  if (!accounts.length) return '';
  const money = accounts.filter(a => a.type !== 'credit');
  const cards = accounts.filter(a => a.type === 'credit');
  const totalMoney = money.reduce((acc, a) => acc + (Number(a.balance) || 0), 0);

  const item = (acc) => {
    const b = BANKS[acc.bank] || BANKS.outro;
    const isCard = acc.type === 'credit';
    const owner = acc.user_name ? String(acc.user_name).split(' ')[0] : '';
    let value; let label; let neg = false;
    if (isCard) {
      const spent = Number(summary.cardSpending?.[acc.id]) || 0;
      const inv = summary.cardMonthlyInvoices?.[acc.id] !== undefined ? Number(summary.cardMonthlyInvoices[acc.id]) : spent;
      value = inv; label = `Fatura${acc.due_day ? ` · vence dia ${H(acc.due_day)}` : ''}`;
    } else {
      value = Number(acc.balance) || 0; label = 'Saldo hoje'; neg = value < 0;
    }
    return `
      <button type="button" class="sd-acc wallet-card-clickable" data-is-credit="${isCard ? 1 : 0}" data-acc-id="${H(acc.id)}" data-bank-color="${H(b.color)}" data-acc-name="${escapeHtml(acc.name)}">
        <span class="sd-acc-logo" style="background:${H(b.color)}">${H(b.abbr)}</span>
        <span class="sd-acc-text">
          <span class="sd-acc-name">${escapeHtml(acc.name)}${owner ? ` <small>· ${escapeHtml(owner)}</small>` : ''}</span>
          <span class="sd-acc-label">${label}</span>
        </span>
        <span class="sd-acc-val money-num ${isCard ? 'is-invoice' : neg ? 'neg' : ''}">${fmt.currency(value)}</span>
      </button>`;
  };

  return `
    <section class="sd-card sd-accounts" aria-label="Onde está o dinheiro">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Onde está o dinheiro</div>
          <div class="sd-muted">Somando as contas: <b class="money-num">${fmt.currency(totalMoney)}</b>${cards.length ? ` · ${cards.length} cartão${cards.length > 1 ? 'ões' : ''}` : ''}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="accounts">Gerenciar</button>
      </div>
      <div class="sd-acc-row">${[...money, ...cards].map(item).join('')}</div>
    </section>`;
}

function _simpleWhereMoneyWent(txs) {
  const totals = {};
  let total = 0;
  for (const t of txs) {
    if (t.type !== 'expense') continue;
    const amt = Number(t.amount) || 0;
    if (amt <= 0) continue;
    total += amt;
    const key = t.category_name || 'Outros';
    if (!totals[key]) totals[key] = { name: key, icon: t.category_icon || '💸', color: t.category_color || '#10b981', amount: 0 };
    totals[key].amount += amt;
  }
  const top = Object.values(totals).sort((a, b) => b.amount - a.amount).slice(0, 5);
  const biggest = top[0];

  return `
    <section class="sd-card" aria-label="Para onde foi o dinheiro">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Para onde foi o dinheiro</div>
          <div class="sd-muted">${biggest ? `O que mais pesou foi <b>${escapeHtml(biggest.name)}</b> (${total > 0 ? Math.round((biggest.amount / total) * 100) : 0}% dos gastos)` : 'Os maiores gastos do mês aparecem aqui'}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="budget">Limites</button>
      </div>
      ${top.length ? `<ul class="sd-cats">${top.map(cat => {
        const share = total > 0 ? Math.round((cat.amount / total) * 100) : 0;
        return `
          <li class="sd-cat">
            <span class="sd-cat-icon" style="background:${H(cat.color)}22">${H(cat.icon)}</span>
            <span class="sd-cat-body">
              <span class="sd-cat-line"><span class="sd-cat-name">${escapeHtml(cat.name)}</span><b class="money-num">${fmt.currency(cat.amount)}</b></span>
              <span class="sd-bar"><span style="width:${share}%;background:${H(cat.color)}"></span></span>
            </span>
          </li>`;
      }).join('')}</ul>` : '<div class="sd-empty">Nenhum gasto lançado neste mês ainda.</div>'}
    </section>`;
}

function _simpleMonthCompare(monthly) {
  const list = Array.isArray(monthly) ? monthly : [];
  const now = new Date();
  const offset = (now.getFullYear() * 12 + now.getMonth()) - (State.currentYear * 12 + State.currentMonth - 1);
  const idx = list.length - 1 - offset;
  const cur = idx >= 0 && idx < list.length ? list[idx] : null;
  const prev = idx - 1 >= 0 && idx - 1 < list.length ? list[idx - 1] : null;
  const max = Math.max(1, ...list.map(m => Math.max(Number(m.expense) || 0, Number(m.income) || 0)));

  let sentence = 'Aqui você vê se está gastando mais ou menos que nos meses anteriores.';
  if (cur && prev && (Number(prev.expense) || 0) > 0) {
    const diff = (Number(cur.expense) || 0) - (Number(prev.expense) || 0);
    const pct = Math.round(Math.abs(diff) / Number(prev.expense) * 100);
    sentence = diff <= 0
      ? `Até agora você gastou <b class="money-num">${fmt.currency(Math.abs(diff))}</b> a menos que no mês passado (${pct}% menos). 👏`
      : `Até agora você gastou <b class="money-num">${fmt.currency(diff)}</b> a mais que no mês passado (${pct}% mais).`;
  }

  return `
    <section class="sd-card" aria-label="Comparação com meses anteriores">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Comparado aos últimos meses</div>
          <div class="sd-muted">${sentence}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="reports">Análises</button>
      </div>
      ${list.length ? `
        <div class="sd-spark" role="img" aria-label="Entradas e gastos dos últimos ${list.length} meses">
          ${list.map((m, i) => `
            <div class="sd-spark-col ${i === idx ? 'current' : ''}" title="${H(m.month)}: entrou ${H(fmt.currency(m.income))}, saiu ${H(fmt.currency(m.expense))}">
              <div class="sd-spark-bars">
                <span class="in" style="height:${Math.round(((Number(m.income) || 0) / max) * 100)}%"></span>
                <span class="out" style="height:${Math.round(((Number(m.expense) || 0) / max) * 100)}%"></span>
              </div>
              <span class="sd-spark-lbl">${H(String(m.month).split(/[ .\/]/)[0])}</span>
            </div>`).join('')}
        </div>
        <div class="sd-meter-legend"><span><i class="sd-dot sd-bg-in"></i>Entrou</span><span><i class="sd-dot sd-bg-out"></i>Saiu</span></div>` : ''}
    </section>`;
}
