/**
 * src/renderer/features/dashboard/dashboard-simple.js
 * Tela inicial "Meu Mês" (computador e celular) — simples, para famílias sem formação financeira.
 *
 * Princípios (pesquisa de mercado: Organizze, Mobills, apps "safe to spend", Monzo):
 *  1. Uma pergunta respondida no topo: "quanto ainda dá para gastar este mês?" (contas já descontadas).
 *  2. Status em palavras do dia a dia (Tranquilo / Atenção / Apertado), sem nota abstrata nem jargão (50-30-20).
 *  3. "Para fazer agora": só o que exige ação (contas atrasadas e vencendo), com pagamento em 1 clique.
 *  4. Do geral ao detalhe com um toque: tipo de gasto abre os gastos dele; conta ou cartão abre o extrato.
 *  5. Poucos números, cada um com uma frase explicando o que significa.
 *  6. "Próximo passo": uma sugestão por vez, com o motivo. O app sugere; quem decide é a pessoa.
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
    unpaidBills, openInvoices, activeMemberName, coach, budgets, house,
  } = opts;
  const spending = _spendingByCategory(txs);

  contentDiv.innerHTML = `
    ${members.length > 1 ? _simpleMemberChips(members, activeMemberFilter) : ''}
    ${activeMemberName ? `
      <div class="sd-member-banner">
        <span>Mostrando só os lançamentos de <strong>${escapeHtml(activeMemberName)}</strong></span>
        <button type="button" class="sd-link" data-action="reset-member-filter">Ver a família toda</button>
      </div>` : ''}

    ${coach.hasAnyActivity ? '' : _simpleOnboarding()}

    <div class="sd-grid-top">
      ${State.user.profile_type > 2 ? _simpleChildHero(coach, summary.accounts) : _simpleHero(coach, spending[0])}
      ${_simpleTodo({ summary, unpaidBills, openInvoices, potentialDuplicates })}
    </div>

    <div id="dash-alerts-expanded-container" style="display:none;margin-bottom:16px;"></div>

    ${_simpleHouse(house)}

    ${_simpleNextStep({ coach, budgets, topCategory: spending[0], bills: [...unpaidBills, ...openInvoices] })}

    <div class="sd-grid-bottom">
      ${_simpleWhereMoneyWent(spending)}
      ${_simpleMonthCompare(monthly)}
    </div>

    ${_simpleAccountsStrip(summary)}
  `;
}

/** Chamada para "Nossa Casa": o que falta conferir (adulto) ou o combinado do mês (filho). */
function _simpleHouse(house) {
  const waiting = house?.pending?.length;
  if (!house || house.error || (!house.enabled && !waiting)) return '';
  const left = Math.max(0, house.target - house.approved);
  const [title, text, button] = waiting
    ? [`${waiting === 1 ? '1 ajuda dos filhos' : `${waiting} ajudas dos filhos`} para conferir`, 'Veja se foi mesmo para a casa. É rápido e mostra que você confia.', 'Conferir']
    : ['Sua ajuda para a casa', !house.target ? 'Marque aqui o que você deu ou pagou para a casa.'
      : left ? `Você já ajudou com ${fmt.currency(house.approved)} de ${fmt.currency(house.target)} este mês.` : '👏 Combinado cumprido este mês!', 'Abrir Nossa Casa'];
  return `
    <section class="sd-card sd-next" aria-label="Nossa Casa">
      <span class="sd-next-icon" aria-hidden="true">🏡</span>
      <div class="sd-next-text"><div class="sd-card-title">${title}</div><p>${text}</p></div>
      <button type="button" class="sd-btn sd-btn-ghost" data-action="navigate" data-page="house">${button}</button>
    </section>`;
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
      <p class="sd-muted">Conte ao app onde está seu dinheiro e quanto você recebe. Ele faz as contas para você.</p>
      <div class="sd-onb-steps">
        <button type="button" class="sd-onb-step" data-action="navigate" data-page="accounts"><b>1</b> Cadastrar banco ou cartão</button>
        <button type="button" class="sd-onb-step" data-action="quick-entry" data-type="income"><b>2</b> Informar o salário</button>
        <button type="button" class="sd-onb-step" data-action="quick-entry" data-type="expense"><b>3</b> Anotar o primeiro gasto</button>
      </div>
    </div>`;
}

/** Recebe o diagnóstico de FinancialCoach.analyze(). */
function _simpleHero({ projectedEndBalance: free, expectedIncome, paidExpense, pendingExpense, isCurrentMonth, safePerDay, daysRemaining, overdueTotal, health }, topCategory) {
  const status = SIMPLE_STATUS[health.level];
  const monthName = fmt.monthYear(State.currentMonth, State.currentYear).split(/\s|\//)[0].toLowerCase();
  const positive = free >= 0;
  const isPast = daysRemaining === 0;
  const question = isPast
    ? `${positive ? 'Sobrou' : 'Faltou'} em ${monthName}`
    : positive ? `Ainda dá para gastar em ${monthName}` : `Falta dinheiro para fechar ${monthName}`;
  const base = Math.max(1, expectedIncome, paidExpense + pendingExpense);
  const pctPaid = Math.min(100, (paidExpense / base) * 100);
  const pctPending = Math.min(100 - pctPaid, (pendingExpense / base) * 100);
  const pctFree = Math.max(0, 100 - pctPaid - pctPending);

  const subline = positive
    ? (isCurrentMonth && safePerDay > 0
        ? `Cerca de <strong class="money-num">${fmt.currency(safePerDay)}</strong> por dia até o fim do mês.`
        : 'Já descontamos as contas que ainda faltam pagar.')
    : 'As contas do mês somam mais do que o dinheiro que entra.';
  const biggest = topCategory
    ? ` O maior gasto ${isPast ? 'foi' : 'até agora é'} <strong>${escapeHtml(topCategory.name)}</strong>: <strong class="money-num">${fmt.currency(topCategory.amount)}</strong>.`
    : '';

  return `
    <section class="sd-card sd-hero sd-hero-${status.cls}" aria-label="Resumo do mês">
      <div class="sd-hero-top">
        <span class="sd-status sd-status-${status.cls}">${status.icon} ${status.label}</span>
      </div>

      <div class="sd-hero-question">${escapeHtml(question)}</div>
      <div class="sd-hero-value money-num ${positive ? '' : 'neg'}">${fmt.currency(Math.abs(free))}</div>
      <div class="sd-hero-sub">${subline}${biggest}</div>
      ${overdueTotal > 0 && !isPast ? `
        <div class="sd-hero-note">
          <span>${positive ? 'Este valor ainda não desconta' : 'Além disso, há'} <strong class="money-num">${fmt.currency(overdueTotal)}</strong> de contas atrasadas de outros meses. Pague essas primeiro.</span>
          <button type="button" class="sd-link" data-open-overdue>Ver contas atrasadas</button>
        </div>` : ''}

      <div class="sd-meter" role="img" aria-label="Divisão do dinheiro do mês">
        <span class="sd-meter-paid" style="width:${pctPaid.toFixed(1)}%"></span>
        <span class="sd-meter-pending" style="width:${pctPending.toFixed(1)}%"></span>
        <span class="sd-meter-free" style="width:${pctFree.toFixed(1)}%"></span>
      </div>
      <div class="sd-meter-legend">
        <span>Entra no mês <b class="money-num">${fmt.currency(expectedIncome)}</b></span>
        <span><i class="sd-dot sd-bg-paid"></i>Já paguei <b class="money-num">${fmt.currency(paidExpense)}</b></span>
        <span><i class="sd-dot sd-bg-pending"></i>Falta pagar <b class="money-num">${fmt.currency(pendingExpense)}</b></span>
        ${positive ? `<span><i class="sd-dot sd-bg-in"></i>Sobra <b class="money-num">${fmt.currency(free)}</b></span>` : ''}
      </div>

      ${_simpleActions()}
    </section>`;
}

/** Gastei, Recebi e Ler cupom. */
function _simpleActions() {
  return `
      <div class="sd-actions">
        <button type="button" class="sd-btn sd-btn-out" data-action="quick-entry" data-type="expense"><span aria-hidden="true">−</span> Gastei</button>
        <button type="button" class="sd-btn sd-btn-in" data-action="quick-entry" data-type="income"><span aria-hidden="true">+</span> Recebi</button>
        <button type="button" class="sd-btn sd-btn-ghost" data-action="open-scanner" title="Ler o QR Code do cupom fiscal">📷 Ler cupom</button>
      </div>`;
}

/** Destaque dos filhos: quanto têm e quanto já gastaram, sem previsão nem alarme de adulto. */
function _simpleChildHero({ paidIncome, paidExpense, pendingExpense }, accounts) {
  const money = accounts.filter(a => a.type !== 'credit');
  const balance = money.reduce((sum, a) => sum + (Number(a.balance) || 0), 0);
  const careful = pendingExpense > balance || paidExpense > paidIncome;
  const status = money.length && !careful ? SIMPLE_STATUS.safe : SIMPLE_STATUS.warning;
  return `
    <section class="sd-card sd-hero sd-hero-${status.cls}" aria-label="Seu dinheiro">
      <div class="sd-hero-top"><span class="sd-status sd-status-${status.cls}">${status.icon} ${status.label}</span></div>
      <div class="sd-hero-question">${money.length ? 'Você tem' : 'Você já gastou este mês'}</div>
      <div class="sd-hero-value money-num">${fmt.currency(money.length ? balance : paidExpense)}</div>
      <div class="sd-hero-sub">
        ${money.length ? `Já gastou <strong class="money-num">${fmt.currency(paidExpense)}</strong> este mês.` : 'Peça a um responsável para cadastrar sua carteira e ver quanto você tem.'}
        ${pendingExpense > 0 ? ` Ainda falta pagar <strong class="money-num">${fmt.currency(pendingExpense)}</strong>.` : ''}
        ${paidExpense > paidIncome ? '<br>Você gastou mais do que recebeu este mês. Que tal esperar um pouco antes da próxima compra?' : ''}
      </div>
      ${_simpleActions()}
    </section>`;
}

function _simpleTodo({ summary, unpaidBills, openInvoices, potentialDuplicates }) {
  const todayStr = fmt.dateDb(new Date());
  const in7 = new Date(); in7.setDate(in7.getDate() + 7);
  const in7Str = fmt.dateDb(in7);

  const invoiceItems = openInvoices.map(inv => ({
    _invoice: inv.id,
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
        <button type="button" class="sd-pay btn-dash-pay-invoice" data-invoice-id="${H(b._invoice)}">Pagar fatura</button>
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

  const overdueBox = overdue.length ? `
      <div class="sd-overdue">
        <span>⚠️ Você tem ${overdue.length} conta${overdue.length > 1 ? 's' : ''} de outros meses sem pagar: <b class="money-num">${fmt.currency(overdueTotal)}</b>. Pague primeiro, para não crescer com juros.</span>
        <button type="button" class="sd-pay" data-open-overdue>Ver e pagar</button>
      </div>` : '';

  return `
    <section class="sd-card sd-todo" aria-label="Para fazer agora">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Para fazer agora</div>
          <div class="sd-muted">${urgent.length ? 'Contas atrasadas ou vencendo nos próximos 7 dias' : bills.length ? 'Próximas contas do mês' : ''}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="recurring">Ver todas</button>
      </div>
      ${overdueBox}
      ${shown.length
        ? `<ul class="sd-todo-list">${shown.map(row).join('')}</ul>`
        : `<div class="sd-empty">✅ <strong>Tudo em dia!</strong><br>Nenhuma conta para pagar neste mês.</div>`}
      ${rest > 0 ? `<button type="button" class="sd-link sd-more" data-action="navigate" data-page="recurring">+ ${rest} outra${rest > 1 ? 's' : ''} conta${rest > 1 ? 's' : ''} no mês</button>` : ''}
      ${dupCount ? `<div class="sd-todo-extras"><button type="button" class="sd-todo-extra" id="pill-dedup">🔍 ${dupCount === 1 ? '1 lançamento parece repetido' : `${dupCount} lançamentos parecem repetidos`} · conferir</button></div>` : ''}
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
      <button type="button" class="sd-acc" data-acc-id="${H(acc.id)}" title="${isCard ? 'Ver as compras deste cartão' : 'Ver o extrato desta conta'}" ${State.permissions?.allow_accounts === 0 ? 'disabled' : ''}>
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
          <div class="sd-muted">Somando as contas: <b class="money-num">${fmt.currency(totalMoney)}</b>${cards.length ? ` · ${cards.length} ${cards.length > 1 ? 'cartões' : 'cartão'}` : ''}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="accounts">Ver bancos</button>
      </div>
      <div class="sd-acc-row">${[...money, ...cards].map(item).join('')}</div>
    </section>`;
}

/** Soma os gastos (ou entradas) do mês por tipo, do maior para o menor. */
function _spendingByCategory(txs, type = 'expense') {
  const totals = {};
  for (const t of txs) {
    const amount = Number(t.amount) || 0;
    if (t.type !== type || amount <= 0) continue;
    const name = t.category_name || 'Outros';
    totals[name] = totals[name] || { name, icon: t.category_icon || '💸', color: t.category_color || '#10b981', amount: 0, items: [] };
    totals[name].amount += amount;
    totals[name].items.push(t);
  }
  return Object.values(totals).sort((a, b) => b.amount - a.amount);
}

/** Uma sugestão curta com o motivo e o botão para a tela certa. A regra fica em FinancialCoach.suggest(). */
function _simpleNextStep({ coach, budgets, topCategory, bills }) {
  const today = fmt.dateDb(new Date());
  const late = bills.filter(b => {
    const due = String(b.due_date || b.date || '').split(' ')[0];
    return due && due < today;
  });
  const step = FinancialCoach.suggest({
    coach, budgets, topCategory,
    late: { count: late.length, total: late.reduce((sum, b) => sum + (Number(b.amount) || 0), 0) },
    isChild: State.user.profile_type > 2,
    canOpen: page => State.permissions?.['allow_' + page] !== 0,
  });
  if (!step) return '';

  const target = step.category ? `data-spending-category="${H(step.category)}"`
    : `data-action="navigate" data-page="${step.page}"`;
  return `
    <section class="sd-card sd-next" aria-label="Próximo passo">
      <span class="sd-next-icon" aria-hidden="true">${step.icon}</span>
      <div class="sd-next-text">
        <div class="sd-card-title">Próximo passo</div>
        <p>${escapeHtml(step.text)}</p>
      </div>
      ${step.button ? `<button type="button" class="sd-btn sd-btn-ghost" ${target}>${step.button}</button>` : ''}
    </section>`;
}

function _simpleWhereMoneyWent(spending) {
  const VISIBLE = 5;
  const total = spending.reduce((sum, cat) => sum + cat.amount, 0);
  const share = cat => Math.round((cat.amount / total) * 100);

  return `
    <section class="sd-card" aria-label="Para onde foi o dinheiro">
      <div class="sd-card-head">
        <div>
          <div class="sd-card-title">Para onde foi o dinheiro</div>
          <div class="sd-muted">${spending.length
            ? `De cada R$ 100 gastos, R$ ${share(spending[0])} são de <b>${escapeHtml(spending[0].name)}</b>. Toque em um tipo para ver os gastos.`
            : 'Os maiores gastos do mês aparecem aqui'}</div>
        </div>
        <button type="button" class="sd-link" data-action="navigate" data-page="budget">Limites</button>
      </div>
      ${spending.length ? `<ul class="sd-cats">${spending.map((cat, i) => `
          <li ${i >= VISIBLE ? 'hidden' : ''}>
            <button type="button" class="sd-cat" data-spending-category="${H(cat.name)}">
              <span class="sd-cat-icon" style="background:${H(cat.color)}22">${H(cat.icon)}</span>
              <span class="sd-cat-body">
                <span class="sd-cat-line"><span class="sd-cat-name">${escapeHtml(cat.name)}</span><b class="money-num">${fmt.currency(cat.amount)}</b></span>
                <span class="sd-bar"><span style="width:${share(cat)}%;background:${H(cat.color)}"></span></span>
              </span>
              <span class="sd-cat-go" aria-hidden="true">›</span>
            </button>
          </li>`).join('')}</ul>
        ${spending.length > VISIBLE ? `<button type="button" class="sd-link sd-more" id="sd-more-cats">Ver mais ${spending.length - VISIBLE}</button>` : ''}`
        : '<div class="sd-empty">Nenhum gasto lançado neste mês ainda.</div>'}
    </section>`;
}

/** Os gastos de um tipo no mês, com a mesma soma da barra do Início e, se houver, o limite combinado. */
function openCategorySpendingModal(name, txs, budgets, type = 'expense') {
  const cat = _spendingByCategory(txs, type).find(c => c.name === name);
  const budget = budgets.find(b => b.category_name === name && Number(b.amount) > 0);
  const items = (cat?.items || []).sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0));
  const canOpenItem = State.permissions?.allow_recurring !== 0;

  let limitText = '';
  if (budget) {
    const left = Number(budget.amount) - (Number(budget.spent) || 0);
    limitText = `Limite combinado: <b class="money-num">${fmt.currency(budget.amount)}</b>. Contando o que já foi pago, ${left >= 0 ? 'ainda restam' : 'passou'} <b class="money-num">${fmt.currency(Math.abs(left))}</b>.`;
  }

  Modal.open(`${name} em ${fmt.monthYear(State.currentMonth, State.currentYear)}`, `
    <div class="cat-spend">
      <div class="cat-spend-total">${items.length} ${type === 'income' ? (items.length === 1 ? 'entrada' : 'entradas') : (items.length === 1 ? 'gasto' : 'gastos')}, somando <b class="money-num">${fmt.currency(cat?.amount || 0)}</b></div>
      ${limitText ? `<p class="cat-spend-limit">${limitText}</p>` : ''}
      ${items.length ? `<ul>${items.map(t => `
        <li><button type="button" class="cat-spend-item" data-tx-id="${H(t.id)}" data-rec-id="${H(t.recurring_item_id || '')}" ${canOpenItem ? '' : 'disabled'}>
          <span class="cat-spend-text">
            <strong>${escapeHtml(t.description || name)}</strong>
            <small>${[fmt.date(t.date), t.account_name, t.user_name && String(t.user_name).split(' ')[0]].filter(Boolean).map(H).join(' · ')}</small>
          </span>
          <span class="cat-spend-side"><b class="money-num">${fmt.currency(t.amount)}</b><small>${type === 'income' ? (t.is_paid ? 'Recebido' : 'A receber') : (t.is_paid ? 'Pago' : 'Falta pagar')}</small></span>
        </button></li>`).join('')}</ul>` : '<p>Nada deste tipo no mês.</p>'}
    </div>`);

  document.querySelectorAll('.cat-spend-item').forEach(btn => {
    btn.onclick = () => {
      Modal.close();
      goToTransaction({ recurringId: btn.dataset.recId, txId: btn.dataset.txId, type });
    };
  });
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
