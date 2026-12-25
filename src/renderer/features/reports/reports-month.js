/**
 * src/renderer/features/reports/reports-month.js
 * Abas das Análises sobre o mês escolhido: Entradas e saídas, Gastos por tipo,
 * Resultado do mês e Juros e multas.
 */

async function renderReportsCashflow(content) {
  const txs = await window.api.reports.getCashflow(reportPeriodArgs());
  const sumOf = type => txs.filter(t => t.type === type)
    .reduce((s, t) => s + (t.amount || 0) + (t.penalty_amount || 0) - (t.discount_amount || 0), 0);
  const inc = sumOf('income');
  const exp = sumOf('expense');
  const pending = txs.some(t => !t.is_paid);
  const total = (label, value, color) => `
    <div class="card" style="text-align:center"><div style="color:var(--text-muted);font-size:12px;margin-bottom:6px">${label}</div><div style="font-size:20px;font-weight:800;color:${color}">${fmt.currency(value)}</div></div>`;

  content.innerHTML = `
    ${reportIntro('Tudo o que entra e sai no mês, já contando o que falta pagar.')}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px">
      ${total(pending ? 'Entra no mês' : 'Entrou', inc, 'var(--accent-light)')}
      ${total(pending ? 'Sai no mês' : 'Saiu', exp, '#f87171')}
      ${total(pending ? 'Vai sobrar depois de pagar tudo' : 'Sobrou', inc - exp, inc - exp >= 0 ? 'var(--accent-light)' : '#f87171')}
    </div>
    <div class="card"><div class="table-wrapper"><table class="table-cards">
      <thead><tr><th>Dia</th><th>O que foi</th><th>Tipo</th><th>Conta</th><th>Entrou ou saiu</th><th class="text-right">Valor</th></tr></thead>
      <tbody>${txs.length === 0 ? '<tr><td colspan="6" class="no-data">Nada anotado neste mês</td></tr>' :
        txs.map(t => {
          const isIncome = t.type === 'income';
          const net = (t.amount || 0) + (t.is_paid ? ((t.penalty_amount || 0) - (t.discount_amount || 0)) : 0);
          const hasAdjustment = t.is_paid && (t.penalty_amount > 0 || t.discount_amount > 0);
          return `<tr>
            <td style="color:var(--text-muted)">${H(fmt.date(t.date))}</td>
            <td class="tc-main">
              ${H(t.description || '—')}
              <div class="tc-sub">${H(fmt.date(t.date))} · ${H(t.category_name || 'Sem tipo')} · ${H(t.account_name || '—')}</div>
              ${hasAdjustment ? `<div style="font-size:12px;color:var(--text-muted)">Valor da conta: ${fmt.currency(t.amount)}${t.penalty_amount > 0 ? ` (+${fmt.currency(t.penalty_amount)} juros)` : ''}${t.discount_amount > 0 ? ` (-${fmt.currency(t.discount_amount)} desconto)` : ''}</div>` : ''}
            </td>
            <td>${H(t.category_icon || '')} ${H(t.category_name || '—')}</td>
            <td>${H(t.account_name || '—')}</td>
            <td><span class="badge ${isIncome ? 'badge-green' : 'badge-red'}">${isIncome ? 'Entrada' : 'Saída'}</span></td>
            <td class="tc-val text-right" style="font-weight:700;color:${isIncome ? 'var(--accent-light)' : '#f87171'}">${isIncome ? '+' : '-'}${fmt.currency(net)}</td>
          </tr>`;
        }).join('')}
      </tbody></table></div></div>`;
}

async function renderReportsCategories(content) {
  const txs = await window.api.reports.getCashflow(reportPeriodArgs());
  content.innerHTML = `
    ${reportIntro('Em que tipo de coisa o dinheiro foi gasto (mercado, casa, lazer…).')}
    <div class="card" id="categories-report-interactive-wrapper"></div>`;
  setupCategoryInteractiveChart('categories-report-interactive-wrapper', 'repCat', txs);
}

async function renderReportsDre(content) {
  const dre = await window.api.reports.getPersonalDRE(reportPeriodArgs());
  const resultColor = dre.isSurplus ? '#34d399' : '#f87171';
  const resultBorder = dre.isSurplus ? '#10b981' : '#ef4444';
  const adjust = dre.financialResult.net;
  const pctOfIncome = value => dre.grossIncome > 0 ? Math.round((value / dre.grossIncome) * 100) : 0;

  // Linha recuada do que é descontado/somado, e linha de subtotal "(=)".
  const itemRow = (label, value, color, pct) => `
    <tr style="border-bottom: 1px solid rgba(255,255,255,0.03);">
      <td style="padding: 10px 16px 10px 32px; color: var(--text-muted);">${label}</td>
      <td class="text-right" style="padding: 10px 16px; color: ${color}; font-weight: 600;">${value}</td>
      <td class="text-right" style="padding: 10px 16px; color: var(--text-muted);">${pct}</td>
    </tr>`;
  const subtotalRow = (label, value, color, background) => `
    <tr style="background: ${background}; font-weight: 700; border-bottom: 1px solid var(--border);">
      <td style="padding: 10px 16px;">${label}</td>
      <td class="text-right" style="padding: 10px 16px; color: ${color}; font-size: 14px;">${fmt.currency(value)}</td>
      <td class="text-right" style="padding: 10px 16px; color: var(--text-muted);">${pctOfIncome(value)}%</td>
    </tr>`;

  content.innerHTML = `
    ${reportIntro('O mês em etapas: o que entrou, quanto foi para o essencial, quanto foi para o resto e quanto sobrou.')}

    ${reportKpis([
      { label: '💵 Tudo o que entrou', value: fmt.currency(dre.grossIncome || 0), note: 'Salários e outras entradas', color: '#34d399', border: '#10b981' },
      { label: '🛡️ Sobra depois do essencial', value: fmt.currency(dre.contributionMargin1 || 0), note: 'Depois de casa, mercado, saúde e escola', color: '#60a5fa', border: '#3b82f6' },
      { label: '🎯 Quanto sobrou no mês', value: fmt.currency(dre.netResult || 0), note: `${H(Math.round(dre.savingsRatePct))} de cada R$ 100 que entraram`, color: resultColor, border: resultBorder },
    ])}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
        <span>📑 O mês passo a passo</span>
        <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">${H(fmt.monthYear(State.currentMonth, State.currentYear))}</span>
      </h3>

      <div class="table-wrapper">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            <tr style="background: rgba(16,185,129,0.06); font-weight: 800; border-bottom: 1px solid var(--border);">
              <td style="padding: 12px 16px;">(+) Tudo o que entrou</td>
              <td class="text-right" style="padding: 12px 16px; color: #34d399; font-size: 15px;">${fmt.currency(dre.grossIncome)}</td>
              <td class="text-right" style="padding: 12px 16px; color: var(--text-muted); width: 90px;">100%</td>
            </tr>
            ${itemRow('(−) Gastos essenciais (casa, mercado, saúde, escola)', `-${fmt.currency(dre.totalEssential)}`, '#f87171', `${H(Math.round(dre.essentialPct))}%`)}
            ${subtotalRow('(=) Sobra depois do essencial', dre.contributionMargin1, '#60a5fa', 'rgba(59,130,246,0.06)')}
            ${itemRow('(−) Outros gastos (lazer, assinaturas, compras)', `-${fmt.currency(dre.totalLifestyle)}`, '#f87171', `${H(Math.round(dre.lifestylePct))}%`)}
            ${subtotalRow('(=) Sobra antes de juros e descontos', dre.operatingResult, 'var(--text-primary)', 'rgba(255,255,255,0.02)')}
            ${itemRow('(±) Descontos menos juros', adjust >= 0 ? `+${fmt.currency(adjust)}` : `-${fmt.currency(Math.abs(adjust))}`, adjust >= 0 ? '#34d399' : '#f87171', '—')}
            <tr style="background: ${dre.isSurplus ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'}; font-weight: 900; border-top: 2px solid ${resultBorder};">
              <td style="padding: 14px 16px; font-size: 14.5px;">(=) Quanto sobrou (ou faltou) no mês</td>
              <td class="text-right" style="padding: 14px 16px; color: ${resultColor}; font-size: 17px;">${fmt.currency(dre.netResult)}</td>
              <td class="text-right" style="padding: 14px 16px; color: var(--text-primary); font-weight: 800;">${H(Math.round(dre.savingsRatePct))}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>`;
}

async function renderReportsInterest(content) {
  const audit = await window.api.reports.getInterestAudit(reportPeriodArgs()) || {};
  const { totalPenalty = 0, totalDiscount = 0, penaltyCount = 0, discountCount = 0, avgDaysLate = 0, avgDailyRate = 0 } = audit.summary || {};
  const byCat = audit.byCategory || [];
  const txs = audit.transactions || [];

  // Quadro "de onde vieram os juros": nome, quantas vezes, valor e barra proporcional ao total.
  const breakdown = (title, subtitle, rows, { nameOf, colorOf, showPct = false }) => `
    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
        <span>${title}</span>
        <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">${subtitle}</span>
      </h3>
      ${rows.length === 0 ? '<div style="color:var(--text-muted);font-size:12px;text-align:center;padding:16px">Nenhum juro registrado no período.</div>' : `
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${rows.map((r, idx) => {
            const pct = totalPenalty > 0 ? Math.round(((r.total_penalty || 0) / totalPenalty) * 100) : 0;
            return `
              <div>
                <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
                  <span>${nameOf(r, idx)} <span style="color:var(--text-muted);font-size:12px">(${H(r.count || 0)}x)</span></span>
                  <span style="font-weight: 700; color: #f87171;">${fmt.currency(r.total_penalty || 0)}${showPct ? ` <span style="font-size:12px;color:var(--text-muted)">(${pct}%)</span>` : ''}</span>
                </div>
                <div style="height: 6px; background: rgba(255,255,255,0.06); border-radius: 4px; overflow: hidden;">
                  <div style="height: 100%; width: ${pct}%; background: ${colorOf(r)}; border-radius: 4px;"></div>
                </div>
              </div>`;
          }).join('')}
        </div>`}
    </div>`;

  const delayLabel = days => {
    if (days > 0) return `<span style="color:#f87171;font-weight:700">${H(days)} dia(s) de atraso</span>`;
    if (days < 0) return `<span style="color:var(--accent-light);font-weight:700">${Math.abs(days)} dia(s) adiantado</span>`;
    return '<span style="color:var(--text-muted)">no dia</span>';
  };

  const auditRow = t => {
    const isPenalty = (t.penalty_amount || 0) > 0;
    const isDiscount = (t.discount_amount || 0) > 0;
    return `
      <tr>
        <td style="color:var(--text-muted)">${H(fmt.date(t.due_date || t.date))}</td>
        <td style="font-weight:600;color:var(--text-primary)">${H(fmt.date(t.payment_date || t.date))}</td>
        <td>${delayLabel(t.days_late || 0)}</td>
        <td class="tc-main" style="font-weight:600">${H(t.description || '—')}
          <div class="tc-sub">Vencia ${H(fmt.date(t.due_date || t.date))} · pago ${H(fmt.date(t.payment_date || t.date))}<br>${isPenalty ? `Juros: ${fmt.currency(t.penalty_amount)}` : `Desconto: ${fmt.currency(t.discount_amount)}`} · ${delayLabel(t.days_late || 0)}</div>
        </td>
        <td>${H(t.category_icon || '')} ${H(t.category_name || '—')}</td>
        <td>${H(t.account_name || '—')}</td>
        <td class="text-right" style="color:var(--text-muted)">${fmt.currency(t.amount)}</td>
        <td class="text-right" style="font-weight:700;color:${isPenalty ? '#f87171' : (isDiscount ? 'var(--accent-light)' : 'var(--text-muted)')}">
          ${isPenalty ? `+${fmt.currency(t.penalty_amount)}` : (isDiscount ? `-${fmt.currency(t.discount_amount)}` : 'R$ 0,00')}
        </td>
        <td class="text-right" style="font-size:12px;color:${isPenalty ? '#fbbf24' : 'var(--text-muted)'}">
          ${isPenalty && t.daily_interest_pct ? `${t.daily_interest_pct.toFixed(3)}% por dia` : '—'}
        </td>
        <td class="tc-val text-right" style="font-weight:800;color:var(--text-primary)">${fmt.currency(t.net_paid)}</td>
      </tr>`;
  };

  if (totalPenalty <= 0 && totalDiscount <= 0 && txs.length === 0) {
    content.innerHTML = `
      ${reportIntro('Quanto você pagou a mais por atrasar contas, e quanto economizou com descontos.')}
      <div class="card no-data">Você não pagou juros neste mês 🎉</div>`;
    return;
  }

  content.innerHTML = `
    ${reportIntro('Quanto você pagou a mais por atrasar contas, e quanto economizou com descontos.')}

    ${reportKpis([
      { label: '⚠️ Pago a mais por atraso', value: fmt.currency(totalPenalty), note: `Em ${penaltyCount} pagamento(s)`, color: '#f87171', border: '#ef4444' },
      { label: '🏷️ Economizado com descontos', value: fmt.currency(totalDiscount), note: `Em ${discountCount} pagamento(s)`, color: 'var(--accent-light)', border: '#10b981' },
      { label: '📅 Atraso médio', value: `${Math.round(avgDaysLate)} <span style="font-size: 13px; font-weight: 600;">dias</span>`, note: 'Dias de atraso, em média', color: '#fbbf24', border: '#f59e0b' },
      { label: '📈 Juros por dia de atraso', value: `${avgDailyRate.toFixed(2).replace('.', ',')}%`, note: 'Média por dia de atraso', color: '#38bdf8', border: '#06b6d4' },
    ])}

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 20px;">
      ${breakdown('📂 Juros por tipo de gasto', '', byCat, {
        nameOf: c => `${H(c.category_icon || '📁')} <strong>${H(c.category_name)}</strong>`,
        colorOf: c => H(c.category_color || '#ef4444'),
        showPct: true,
      })}
      ${breakdown('🏢 Juros por empresa', 'Onde pagou mais juros', (audit.bySupplier || []).slice(0, 6), {
        nameOf: (s, idx) => `<strong style="color:var(--text-primary)">${idx + 1}. ${H(s.supplier)}</strong>`,
        colorOf: () => '#f59e0b',
      })}
      ${breakdown('🏦 Juros por conta', 'De qual conta saiu', audit.byAccount || [], {
        nameOf: a => `💳 <strong>${H(a.account_name)}</strong>`,
        colorOf: a => H(a.account_color || '#3b82f6'),
      })}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">📋 Contas pagas com juros ou desconto</h3>
      <div class="table-wrapper">
        <table class="table-cards">
          <thead>
            <tr>
              <th>Vencia em</th>
              <th>Pago em</th>
              <th>Atraso</th>
              <th>Conta paga</th>
              <th>Tipo</th>
              <th>Saiu de</th>
              <th class="text-right">Valor da conta</th>
              <th class="text-right">Juros ou desconto</th>
              <th class="text-right">Juros por dia</th>
              <th class="text-right">Total pago</th>
            </tr>
          </thead>
          <tbody>
            ${txs.length === 0 ? '<tr><td colspan="10" class="no-data" style="padding:24px;text-align:center">Nenhum pagamento com juros ou desconto neste mês. 🎉</td></tr>' : txs.map(auditRow).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}
