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
  const total = (label, value, color) => `
    <div class="card" style="flex:1;text-align:center"><div style="color:var(--text-muted);font-size:12px;margin-bottom:6px">${label}</div><div style="font-size:20px;font-weight:800;color:${color}">${fmt.currency(value)}</div></div>`;

  content.innerHTML = `
    ${reportIntro('Tudo o que entrou e saiu no mês, um lançamento por linha.')}
    <div style="display:flex;gap:16px;margin-bottom:20px">
      ${total('Entrou', inc, 'var(--accent-light)')}
      ${total('Saiu', exp, '#f87171')}
      ${total('Sobrou', inc - exp, inc - exp >= 0 ? 'var(--accent-light)' : '#f87171')}
    </div>
    <div class="card"><div class="table-wrapper"><table>
      <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Conta</th><th>Tipo</th><th class="text-right">Valor</th></tr></thead>
      <tbody>${txs.length === 0 ? '<tr><td colspan="6" class="no-data">Sem lançamentos</td></tr>' :
        txs.map(t => {
          const isIncome = t.type === 'income';
          const net = (t.amount || 0) + (t.is_paid ? ((t.penalty_amount || 0) - (t.discount_amount || 0)) : 0);
          const hasAdjustment = t.is_paid && (t.penalty_amount > 0 || t.discount_amount > 0);
          return `<tr>
            <td style="color:var(--text-muted)">${H(fmt.date(t.date))}</td>
            <td>
              ${H(t.description || '—')}
              ${hasAdjustment ? `<div style="font-size:10.5px;color:var(--text-muted)">Base: ${fmt.currency(t.amount)}${t.penalty_amount > 0 ? ` (+${fmt.currency(t.penalty_amount)} juros)` : ''}${t.discount_amount > 0 ? ` (-${fmt.currency(t.discount_amount)} desc)` : ''}</div>` : ''}
            </td>
            <td>${H(t.category_icon || '')} ${H(t.category_name || '—')}</td>
            <td>${H(t.account_name || '—')}</td>
            <td><span class="badge ${isIncome ? 'badge-green' : 'badge-red'}">${isIncome ? 'Entrada' : 'Saída'}</span></td>
            <td class="text-right" style="font-weight:600;color:${isIncome ? 'var(--accent-light)' : '#f87171'}">${isIncome ? '+' : '-'}${fmt.currency(net)}</td>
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
  const pctOfIncome = value => dre.grossIncome > 0 ? ((value / dre.grossIncome) * 100).toFixed(1) : 0;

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
      { label: '💵 Tudo o que entrou', value: fmt.currency(dre.grossIncome || 0), note: 'Salários e proventos líquidos', color: '#34d399', border: '#10b981' },
      { label: '🛡️ Sobra depois do essencial', value: fmt.currency(dre.contributionMargin1 || 0), note: 'Depois de casa, mercado, saúde e escola', color: '#60a5fa', border: '#3b82f6' },
      { label: '🎯 Quanto sobrou no mês', value: fmt.currency(dre.netResult || 0), note: `Guardado: <strong>${H(dre.savingsRatePct)}%</strong>`, color: resultColor, border: resultBorder },
    ])}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between;">
        <span>📑 O mês passo a passo</span>
        <span style="font-size: 12px; color: var(--text-muted); font-weight: normal;">Competência: ${H(dre.period)}</span>
      </h3>

      <div class="table-wrapper">
        <table style="width: 100%; border-collapse: collapse;">
          <tbody>
            <tr style="background: rgba(16,185,129,0.06); font-weight: 800; border-bottom: 1px solid var(--border);">
              <td style="padding: 12px 16px;">(+) Tudo o que entrou</td>
              <td class="text-right" style="padding: 12px 16px; color: #34d399; font-size: 15px;">${fmt.currency(dre.grossIncome)}</td>
              <td class="text-right" style="padding: 12px 16px; color: var(--text-muted); width: 90px;">100.0%</td>
            </tr>
            ${itemRow('(−) Gastos essenciais (casa, mercado, saúde, escola)', `-${fmt.currency(dre.totalEssential)}`, '#f87171', `${H(dre.essentialPct)}%`)}
            ${subtotalRow('(=) Sobra depois do essencial', dre.contributionMargin1, '#60a5fa', 'rgba(59,130,246,0.06)')}
            ${itemRow('(−) Outros gastos (lazer, assinaturas, compras)', `-${fmt.currency(dre.totalLifestyle)}`, '#f87171', `${H(dre.lifestylePct)}%`)}
            ${subtotalRow('(=) Sobra antes de juros e descontos', dre.operatingResult, 'var(--text-primary)', 'rgba(255,255,255,0.02)')}
            ${itemRow('(±) Descontos ganhos menos juros pagos', adjust >= 0 ? `+${fmt.currency(adjust)}` : `-${fmt.currency(Math.abs(adjust))}`, adjust >= 0 ? '#34d399' : '#f87171', '—')}
            <tr style="background: ${dre.isSurplus ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'}; font-weight: 900; border-top: 2px solid ${resultBorder};">
              <td style="padding: 14px 16px; font-size: 14.5px;">(=) Quanto sobrou (ou faltou) no mês</td>
              <td class="text-right" style="padding: 14px 16px; color: ${resultColor}; font-size: 17px;">${fmt.currency(dre.netResult)}</td>
              <td class="text-right" style="padding: 14px 16px; color: var(--text-primary); font-weight: 800;">${H(dre.savingsRatePct)}%</td>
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
        <span style="font-size: 11px; color: var(--text-muted); font-weight: normal;">${subtitle}</span>
      </h3>
      ${rows.length === 0 ? '<div style="color:var(--text-muted);font-size:12px;text-align:center;padding:16px">Nenhum juro registrado no período.</div>' : `
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${rows.map((r, idx) => {
            const pct = totalPenalty > 0 ? (((r.total_penalty || 0) / totalPenalty) * 100).toFixed(1) : 0;
            return `
              <div>
                <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
                  <span>${nameOf(r, idx)} <span style="color:var(--text-muted);font-size:11px">(${H(r.count || 0)}x)</span></span>
                  <span style="font-weight: 700; color: #f87171;">${fmt.currency(r.total_penalty || 0)}${showPct ? ` <span style="font-size:11px;color:var(--text-muted)">(${pct}%)</span>` : ''}</span>
                </div>
                <div style="height: 6px; background: rgba(255,255,255,0.06); border-radius: 4px; overflow: hidden;">
                  <div style="height: 100%; width: ${pct}%; background: ${colorOf(r)}; border-radius: 4px;"></div>
                </div>
              </div>`;
          }).join('')}
        </div>`}
    </div>`;

  const delayLabel = days => {
    if (days > 0) return `<span style="color:#f87171;font-weight:700">+${H(days)}d atraso</span>`;
    if (days < 0) return `<span style="color:var(--accent-light);font-weight:700">${Math.abs(days)}d antecip.</span>`;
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
        <td style="font-weight:600">${H(t.description || '—')}</td>
        <td>${H(t.category_icon || '')} ${H(t.category_name || '—')}</td>
        <td>${H(t.account_name || '—')}</td>
        <td class="text-right" style="color:var(--text-muted)">${fmt.currency(t.amount)}</td>
        <td class="text-right" style="font-weight:700;color:${isPenalty ? '#f87171' : (isDiscount ? 'var(--accent-light)' : 'var(--text-muted)')}">
          ${isPenalty ? `+${fmt.currency(t.penalty_amount)}` : (isDiscount ? `-${fmt.currency(t.discount_amount)}` : 'R$ 0,00')}
        </td>
        <td class="text-right" style="font-size:12px;color:${isPenalty ? '#fbbf24' : 'var(--text-muted)'}">
          ${isPenalty && t.daily_interest_pct ? `${t.daily_interest_pct.toFixed(3)}% a.d.` : '—'}
        </td>
        <td class="text-right" style="font-weight:800;color:var(--text-primary)">${fmt.currency(t.net_paid)}</td>
      </tr>`;
  };

  content.innerHTML = `
    ${reportIntro('Quanto você pagou a mais por atrasar contas, e quanto economizou com descontos.')}

    ${reportKpis([
      { label: '⚠️ Pago a mais por atraso', value: fmt.currency(totalPenalty), note: `${penaltyCount} pagamento(s) com acréscimo`, color: '#f87171', border: '#ef4444' },
      { label: '🏷️ Economizado com descontos', value: fmt.currency(totalDiscount), note: `${discountCount} pagamento(s) com desconto`, color: 'var(--accent-light)', border: '#10b981' },
      { label: '📅 Atraso médio', value: `${avgDaysLate.toFixed(1)} <span style="font-size: 13px; font-weight: 600;">dias</span>`, note: 'Dias de atraso, em média', color: '#fbbf24', border: '#f59e0b' },
      { label: '📈 Juros por dia de atraso', value: `${avgDailyRate.toFixed(3)}% <span style="font-size: 13px; font-weight: 600;">a.d.</span>`, note: 'Média por dia de atraso', color: '#38bdf8', border: '#06b6d4' },
    ])}

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 20px;">
      ${breakdown('📂 Juros por Categoria', `${byCat.length} categorias`, byCat, {
        nameOf: c => `${H(c.category_icon || '📁')} <strong>${H(c.category_name)}</strong>`,
        colorOf: c => H(c.category_color || '#ef4444'),
        showPct: true,
      })}
      ${breakdown('🏢 Juros por empresa', 'Top credores', (audit.bySupplier || []).slice(0, 6), {
        nameOf: (s, idx) => `<strong style="color:var(--text-primary)">${idx + 1}. ${H(s.supplier)}</strong>`,
        colorOf: () => '#f59e0b',
      })}
      ${breakdown('🏦 Juros por conta', 'Origem dos pagamentos', audit.byAccount || [], {
        nameOf: a => `💳 <strong>${H(a.account_name)}</strong>`,
        colorOf: a => H(a.account_color || '#3b82f6'),
      })}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">📋 Contas pagas com juros ou desconto</h3>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Vencimento</th>
              <th>Pagamento</th>
              <th>Atraso / Ant.</th>
              <th>Descrição</th>
              <th>Categoria</th>
              <th>Conta</th>
              <th class="text-right">Valor Base</th>
              <th class="text-right">Ajuste (Juros/Desc.)</th>
              <th class="text-right">Taxa Diária</th>
              <th class="text-right">Total Pago</th>
            </tr>
          </thead>
          <tbody>
            ${txs.length === 0 ? '<tr><td colspan="10" class="no-data" style="padding:24px;text-align:center">Nenhum pagamento com juros ou desconto registrado neste período. 🎉</td></tr>' : txs.map(auditRow).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}
