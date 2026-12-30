/**
 * src/renderer/features/planning/planning-calendar.js
 * Calendário Financeiro do Mês (inspirado no Cashew):
 * grade Dom–Sáb mostrando entradas, saídas e pendências dia a dia,
 * com painel detalhado ao clicar em qualquer dia.
 */

async function renderPlanningCalendarTab(container, accounts, categories) {
  const period = { userId: State.user.id, month: State.currentMonth, year: State.currentYear };
  container.innerHTML = '<div class="bs-loading">Montando calendário…</div>';

  const txsRaw = await window.api.reports.getCashflow(period).catch(() => []);
  const txs = (Array.isArray(txsRaw) ? txsRaw : []).filter(t => t.is_avulso !== 2 && t.type !== 'transfer');

  const year = State.currentYear;
  const month = State.currentMonth;
  const firstDow = new Date(year, month - 1, 1).getDay(); // 0=Dom..6=Sáb
  const daysInMonth = new Date(year, month, 0).getDate();
  const todayStr = fmt.dateDb(new Date());

  // Agrupa lançamentos por dia do mês
  const byDay = new Map();
  let maxExpenseDay = 0;
  for (const t of txs) {
    const dayStr = String(t.date || '').slice(0, 10);
    const dayNum = parseInt(dayStr.slice(8, 10), 10);
    if (!dayNum || dayNum < 1 || dayNum > daysInMonth) continue;
    if (!byDay.has(dayNum)) byDay.set(dayNum, { income: 0, expense: 0, pending: 0, list: [] });
    const bucket = byDay.get(dayNum);
    const net = (Number(t.amount) || 0) + (Number(t.penalty_amount) || 0) - (Number(t.discount_amount) || 0);
    if (t.type === 'income') bucket.income += net;
    else if (t.type === 'expense') bucket.expense += net;
    if (t.is_paid === 0) bucket.pending++;
    bucket.list.push(t);
  }
  for (const b of byDay.values()) {
    if (b.expense > maxExpenseDay) maxExpenseDay = b.expense;
  }

  const weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const cells = [];
  for (let i = 0; i < firstDow; i++) {
    cells.push('<div class="cf-cal-cell is-empty" aria-hidden="true"></div>');
  }

  const pad2 = n => String(n).padStart(2, '0');
  let selectedDay = null;
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${pad2(month)}-${pad2(d)}`;
    const isToday = iso === todayStr;
    if (isToday) selectedDay = d;
    const b = byDay.get(d);
    const heat = (b && maxExpenseDay > 0 && b.expense > 0)
      ? (b.expense / maxExpenseDay >= 0.65 ? 'heat-high' : b.expense / maxExpenseDay >= 0.25 ? 'heat-mid' : 'heat-low')
      : '';
    cells.push(`
      <button type="button" class="cf-cal-cell ${isToday ? 'is-today' : ''} ${b ? 'has-tx' : ''} ${heat}" data-day="${d}">
        <span class="cf-cal-day">${d}${b && b.pending > 0 ? '<i class="cf-cal-dot" title="Tem conta pendente"></i>' : ''}</span>
        ${b ? `
          <div class="cf-cal-vals">
            ${b.income > 0 ? `<span class="cf-cal-in">+${fmt.currency(b.income)}</span>` : ''}
            ${b.expense > 0 ? `<span class="cf-cal-out">-${fmt.currency(b.expense)}</span>` : ''}
          </div>` : ''}
      </button>`);
  }

  container.innerHTML = `
    <div class="cf-cal-wrap">
      <div class="cf-cal-legend">
        <span><i class="cf-leg-dot in"></i> Entradas</span>
        <span><i class="cf-leg-dot out"></i> Saídas</span>
        <span><i class="cf-leg-dot pend"></i> Conta pendente</span>
        <span class="cf-cal-hint">Clique em um dia para ver os detalhes</span>
      </div>
      <div class="cf-cal-grid">
        ${weekdays.map(w => `<div class="cf-cal-head">${w}</div>`).join('')}
        ${cells.join('')}
      </div>
      <div class="cf-cal-detail" id="cf-cal-detail"></div>
    </div>`;

  const detailEl = container.querySelector('#cf-cal-detail');
  const showDay = (day) => {
    container.querySelectorAll('.cf-cal-cell.is-selected').forEach(el => el.classList.remove('is-selected'));
    const btn = container.querySelector(`.cf-cal-cell[data-day="${day}"]`);
    if (btn) btn.classList.add('is-selected');
    const b = byDay.get(day);
    const label = `${pad2(day)}/${pad2(month)}/${year}`;
    if (!b || b.list.length === 0) {
      detailEl.innerHTML = `<div class="cf-cal-empty-day">Nenhum lançamento no dia <strong>${H(label)}</strong>.</div>`;
      return;
    }
    detailEl.innerHTML = `
      <div class="cf-cal-detail-head">
        <strong>Dia ${H(label)}</strong>
        <span>${b.list.length} ${b.list.length === 1 ? 'lançamento' : 'lançamentos'}</span>
      </div>
      <ul class="cf-cal-day-list">
        ${b.list.map(t => {
          const net = (Number(t.amount) || 0) + (Number(t.penalty_amount) || 0) - (Number(t.discount_amount) || 0);
          return `
            <li class="cf-cal-day-row">
              <div class="cf-cal-day-main">
                <span class="cf-cal-day-desc">${H(t.category_icon || (t.type === 'income' ? '💰' : '💸'))} ${H(t.description || 'Lançamento')}</span>
                <small>${H(t.account_name || 'Conta')} · ${t.is_paid ? '✅ Pago' : '⏳ Pendente'}</small>
              </div>
              <strong class="money-num ${t.type === 'income' ? 'cf-cal-in' : 'cf-cal-out'}">
                ${t.type === 'income' ? '+' : '-'}${fmt.currency(net)}
              </strong>
            </li>`;
        }).join('')}
      </ul>`;
  };

  container.querySelectorAll('.cf-cal-cell[data-day]').forEach(btn => {
    btn.onclick = () => showDay(Number(btn.dataset.day));
  });

  // Seleciona hoje (se for o mês atual) ou o primeiro dia com lançamento
  const firstWithTx = [...byDay.keys()].sort((a, b) => a - b)[0];
  if (selectedDay) showDay(selectedDay);
  else if (firstWithTx) showDay(firstWithTx);
  else detailEl.innerHTML = '<div class="cf-cal-empty-day">Sem lançamentos neste mês.</div>';
}
