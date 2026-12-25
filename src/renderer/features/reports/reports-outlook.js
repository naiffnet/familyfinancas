/**
 * src/renderer/features/reports/reports-outlook.js
 * Abas das Análises que olham para a frente: Próximos 30 dias e "E se…?" (simulador de imprevistos).
 */

async function renderReportsForecast(content) {
  const forecast = await window.api.reports.getPredictiveCashflow({ userId: State.user.id, days: 30 });
  const timeline = forecast.timeline || [];
  const hasNegative = forecast.hasNegativeRisk;
  const dayMonth = date => { const [, m, d] = date.split('-'); return `${d}/${m}`; };

  content.innerHTML = `
    ${reportIntro('Como o saldo das contas deve ficar nos próximos 30 dias, contando o que vai entrar e as contas a pagar.')}

    ${reportKpis([
      { label: '🏦 Quanto tem hoje', value: fmt.currency(forecast.initialBalance || 0), note: 'Bancos e dinheiro na mão', color: '#60a5fa', border: '#3b82f6' },
      { label: '📉 Dia mais apertado', value: fmt.currency(forecast.minProjectedBalance || 0), note: hasNegative ? `⚠️ Pode faltar em ${H(fmt.date(forecast.firstNegativeDate))}` : '🟢 Não deve faltar', color: hasNegative ? '#f87171' : '#34d399', border: hasNegative ? '#ef4444' : '#10b981' },
      { label: '🎯 Daqui a 30 dias', value: fmt.currency(forecast.finalProjectedBalance || 0), note: 'Quanto deve ter', color: forecast.finalProjectedBalance >= 0 ? '#10b981' : '#f87171', border: '#10b981' },
    ])}

    ${forecast.overdueExpense > 0 ? `<p class="rs-intro">⚠️ Já conta <strong class="money-num">${fmt.currency(forecast.overdueExpense)}</strong> de contas atrasadas, como se fossem pagas hoje.</p>` : ''}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">📅 Dia a dia (próximos 30 dias)</h3>
      <div style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px;">
        ${timeline.map(item => `
          <div style="flex: 0 0 112px; padding: 10px 8px; border-radius: 8px; background: ${item.isNegative ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.02)'}; border: 1px solid ${item.isNegative ? 'rgba(239,68,68,0.25)' : 'rgba(255,255,255,0.05)'}; text-align: center;">
            <div style="font-size: 12px; color: var(--text-muted); text-transform: uppercase;">${H(item.dayOfWeek)}</div>
            <div style="font-size: 12px; font-weight: 700; color: var(--text-primary); margin: 3px 0;">${H(dayMonth(item.date))}</div>
            <div style="font-size: 12px; font-weight: 800; color: ${item.isNegative ? '#f87171' : '#34d399'};">
              ${fmt.currency(item.projectedBalance)}
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">📈 Quanto deve ter em cada dia</h3>
      <div class="chart-card" style="height:300px"><canvas id="chart-forecast"></canvas></div>
    </div>`;

  if (State.charts.forecast) State.charts.forecast.destroy();
  State.charts.forecast = new Chart(document.getElementById('chart-forecast'), {
    type: 'line',
    data: {
      labels: timeline.map(t => dayMonth(t.date)),
      datasets: [{
        label: 'Quanto deve ter (R$)',
        data: timeline.map(t => t.projectedBalance),
        borderColor: hasNegative ? '#f87171' : '#8b5cf6',
        backgroundColor: hasNegative ? 'rgba(239,68,68,0.1)' : 'rgba(139,92,246,0.1)',
        fill: true,
        tension: 0.3,
        pointBackgroundColor: timeline.map(t => t.isNegative ? '#ef4444' : '#8b5cf6'),
        pointRadius: 4
      }]
    },
    options: { ...chartOptions('line'), maintainAspectRatio: false }
  });
}

// Controles do simulador; `arg` é o nome do parâmetro em simulateStressScenarios.
const STRESS_SLIDERS = [
  { id: 'slider-shock-income', arg: 'incomeShockPct', label: '📉 Se entrar menos dinheiro:', sign: '-', color: '#f87171', max: 60, marks: ['Normal', 'Aperto médio', 'Aperto forte'] },
  { id: 'slider-shock-fixed', arg: 'fixedExpenseShockPct', label: '📈 Se as contas subirem:', sign: '+', color: '#fbbf24', max: 50, marks: ['Normal', 'Sobem um pouco', 'Sobem muito'] },
  { id: 'slider-shock-var', arg: 'variableExpenseShockPct', label: '✂️ Se cortar gastos extras (lazer):', sign: '-', color: '#34d399', max: 70, marks: ['Sem cortar', 'Cortar um pouco', 'Cortar quase tudo'] },
];

async function renderReportsStressTest(content, shocks = { incomeShockPct: 0, fixedExpenseShockPct: 0, variableExpenseShockPct: 0 }) {
  const { base, simulated, stressStatus, stressDiagnosis } = await window.api.reports.simulateStressScenarios({ userId: State.user.id, ...shocks });
  const baseNet = base.income - base.essential - base.lifestyle;
  const statusRgb = { critical: '239,68,68', warning: '245,158,11' }[stressStatus] || '16,185,129';
  const netColor = value => value >= 0 ? '#34d399' : '#f87171';

  const row = (label, value, strongStyle = '', rowStyle = '') => `
    <div style="display: flex; justify-content: space-between;${rowStyle}">
      <span>${label}</span>
      <strong${strongStyle ? ` style="${strongStyle}"` : ''}>${fmt.currency(value)}</strong>
    </div>`;
  const totalRowStyle = ' padding-top: 8px; border-top: 1px solid var(--border);';

  content.innerHTML = `
    ${reportIntro('E se entrar menos dinheiro ou as contas subirem? Mexa nas barras e veja por quanto tempo o dinheiro dura.')}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 16px;">🎛️ Escolha o imprevisto</h3>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px;">
        ${STRESS_SLIDERS.map(s => `
          <div>
            <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 6px;">
              <span>${s.label}</span>
              <strong style="color: ${s.color};">${s.sign}${shocks[s.arg]}%</strong>
            </div>
            <input type="range" id="${s.id}" min="0" max="${s.max}" step="5" value="${shocks[s.arg]}" style="width: 100%; cursor: pointer;">
            <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-muted); margin-top: 2px;">
              ${s.marks.map(m => `<span>${m}</span>`).join(' ')}
            </div>
          </div>`).join('')}
      </div>
    </div>

    <div class="card" style="margin-bottom: 20px; background: rgba(${statusRgb},0.08); border: 1px solid rgba(${statusRgb},0.25);">
      <div style="font-size: 15px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px;">
        ${H(stressDiagnosis)}
      </div>
      <div style="font-size: 12.5px; color: var(--text-muted);">
        Dinheiro que você tem hoje: <strong style="color: var(--text-primary);">${fmt.currency(base.liquidReserve)}</strong>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
      <div class="card">
        <h4 style="font-size: 13px; font-weight: 700; color: var(--text-muted); margin-bottom: 12px; text-transform: uppercase;">📊 Como está hoje</h4>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px;">
          ${row('O que entra:', base.income, 'color: #34d399;')}
          ${row('Contas básicas:', base.essential)}
          ${row('Gastos extras:', base.lifestyle)}
          ${row('Sobra no mês:', baseNet, `color: ${netColor(baseNet)};`, totalRowStyle)}
        </div>
      </div>

      <div class="card" style="border: 2px solid ${simulated.netMonthly >= 0 ? '#10b981' : '#ef4444'};">
        <h4 style="font-size: 13px; font-weight: 700; color: var(--accent-light); margin-bottom: 12px; text-transform: uppercase;">🧪 Com o imprevisto</h4>
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px;">
          ${row('O que entraria:', simulated.income, 'color: #34d399;')}
          ${row('Contas básicas:', simulated.essential)}
          ${row('Gastos extras:', simulated.lifestyle)}
          ${row('Sobraria no mês:', simulated.netMonthly, `color: ${netColor(simulated.netMonthly)}; font-size: 15px;`, totalRowStyle)}
          ${simulated.netMonthly < 0 ? `
            <div style="padding: 8px 10px; border-radius: 6px; background: rgba(239,68,68,0.1); color: #f87171; font-weight: 700; font-size: 12px; text-align: center; margin-top: 6px;">
              ⏱️ O dinheiro dura ${H(simulated.emergencyRunwayMonths)} meses
            </div>
          ` : ''}
        </div>
      </div>
    </div>`;

  STRESS_SLIDERS.forEach(s => {
    document.getElementById(s.id).addEventListener('change', e => {
      // Mesmo objeto de propósito: mexer em dois controles seguidos soma os dois choques.
      shocks[s.arg] = Number(e.target.value);
      renderReportsStressTest(content, shocks);
    });
  });
}
