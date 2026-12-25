/**
 * src/renderer/features/reports/reports-family.js
 * Abas das Análises sobre a casa: Tudo o que temos, Assinaturas e Quem paga o quê.
 */

async function renderReportsPatrimony(content) {
  const [data, alloc] = await Promise.all([
    window.api.reports.getPatrimony({ userId: State.user.id }),
    window.api.reports.getPatrimonyAllocation({ userId: State.user.id })
  ]);

  const dist = alloc?.distribution || [];
  const netWorth = alloc?.netWorth || 0;

  content.innerHTML = `
    ${reportIntro('O que a família tem (contas, investimentos, bens) menos o que deve (faturas e dívidas).')}

    ${reportKpis([
      { label: '💰 O que sobra depois das dívidas', value: fmt.currency(netWorth), note: 'Se pagasse tudo hoje', color: netWorth >= 0 ? '#10b981' : '#f87171', border: '#10b981' },
      { label: '🏦 Dinheiro e bens', value: fmt.currency(alloc?.totalAssets || 0), note: 'Contas, aplicações e bens', color: '#60a5fa', border: '#3b82f6' },
      { label: '💳 O que a família deve', value: fmt.currency(alloc?.totalLiabilities || 0), note: 'O que falta pagar', color: '#f87171', border: '#ef4444' },
    ])}

    <div class="card" style="margin-bottom: 20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 14px; flex-wrap:wrap; gap:8px;">
        <h3 style="font-size: 14.5px; font-weight: 700; margin: 0; display:flex; align-items:center; gap:8px;">
          <span>🛡️</span> Onde o dinheiro está guardado
        </h3>
        <span style="font-size: 12px; color: var(--text-muted);">
          ${alloc?.diversificationDiagnosis ? `💡 <em>${H(alloc.diversificationDiagnosis)}</em>` : ''}
        </span>
      </div>

      ${dist.length === 0 ? '<div style="color:var(--text-muted);font-size:12.5px;padding:16px;text-align:center">Nenhuma conta com dinheiro ainda.</div>' : `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
          ${dist.map(d => `
            <div style="background: var(--bg-surface); padding: 12px 14px; border-radius: var(--radius-sm); border: 1px solid var(--border); border-left: 3px solid ${H(d.color)};">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 6px;">
                <span style="font-size: 12.5px; font-weight: 700; color: var(--text-primary);">${H(d.icon)} ${H(d.name)}</span>
                <span style="font-size: 12px; font-weight: 800; color: ${H(d.color)};">${H(Math.round(d.percentage))}%</span>
              </div>
              <div style="font-size: 16px; font-weight: 800; color: var(--text-primary);">${fmt.currency(d.amount)}</div>
              <div style="height: 5px; background: rgba(255,255,255,0.06); border-radius: 3px; overflow: hidden; margin-top: 8px;">
                <div style="height: 100%; width: ${H(d.percentage)}%; background: ${H(d.color)}; border-radius: 3px;"></div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 12px;">📈 Como o que temos mudou (12 meses)</h3>
      <div class="chart-card" style="height:300px"><canvas id="chart-patrimony"></canvas></div>
    </div>`;

  if (State.charts.patrimony) State.charts.patrimony.destroy();
  State.charts.patrimony = new Chart(document.getElementById('chart-patrimony'), {
    type: 'line',
    data: {
      labels: (data || []).map(d => d.month),
      datasets: [{
        label: 'O que sobra depois das dívidas',
        data: (data || []).map(d => d.net),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointRadius: 4
      }]
    },
    options: { ...chartOptions('bar'), maintainAspectRatio: false }
  });
}

async function renderReportsSubscriptions(content) {
  const radar = await window.api.recurring.getSubscriptionRadar(State.user.id);
  const subs = radar?.subscriptions || [];

  content.innerHTML = `
    ${reportIntro('Serviços que cobram todo mês (streaming, academia, plano de saúde) e quanto custam no ano.')}

    ${reportKpis([
      { label: '📱 Assinaturas por mês', value: fmt.currency(radar?.totalMonthly || 0), note: `${subs.length} assinatura(s) ativas`, color: '#c084fc', border: '#c084fc' },
      { label: '📅 Quanto custam no ano', value: `${fmt.currency(radar?.totalAnnual || 0)}<span style="font-size: 13px;">/ano</span>`, note: 'Somando 12 meses', color: '#fbbf24', border: '#fbbf24' },
    ])}

    <div class="card" style="margin-bottom: 20px;">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px;">📋 Seus serviços</h3>
      ${subs.length === 0 ? '<div style="color:var(--text-muted);font-size:12.5px;padding:16px;text-align:center">Nenhuma assinatura cadastrada em Contas & Gastos.</div>' : `
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px;">
          ${subs.map(sub => `
            <div style="padding: 12px 14px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 22px;">${H(sub.category_icon || '📱')}</span>
                <div>
                  <div style="font-weight: 700; font-size: 13px; color: var(--text-primary);">${H(sub.name)}</div>
                  <div style="font-size: 12px; color: var(--text-muted);">Dia ${H(sub.due_day || '—')} • ${fmt.currency(sub.annual_cost)}/ano</div>
                  ${sub.price_change_alert ? `<div style="font-size: 12px; color: #f87171; font-weight: 600; margin-top: 2px;">⚠️ ${H(sub.price_change_alert)}</div>` : ''}
                </div>
              </div>
              <div style="font-weight: 800; font-size: 14px; color: var(--text-primary);">
                ${fmt.currency(sub.monthly_amount)}/mês
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>`;
}

// Aparência do acerto de cada pessoa (tolerância de 1 centavo)
function _fairShareStatus(balance) {
  if (balance > 0.01) return { text: `Tem a receber: ${fmt.currency(balance)}`, bg: 'rgba(16,185,129,0.1)', color: '#34d399', border: 'rgba(16,185,129,0.25)' };
  if (balance < -0.01) return { text: `Precisa passar: ${fmt.currency(Math.abs(balance))}`, bg: 'rgba(239,68,68,0.1)', color: '#f87171', border: 'rgba(239,68,68,0.25)' };
  return { text: 'Tudo certo', bg: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)', border: 'var(--border)' };
}

function _fairShareMemberCard(m) {
  const status = _fairShareStatus(m.balance);
  const color = H(m.avatarColor || '#3b82f6');
  return `
    <div class="card" style="border-top: 3px solid ${color}; position: relative;">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
        <div style="width: 38px; height: 38px; border-radius: 50%; background: ${color}; color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px;">
          ${H((m.name || m.username || '?').charAt(0).toUpperCase())}
        </div>
        <div>
          <div style="font-weight: 700; font-size: 14px; color: var(--text-primary);">${H(m.name)}</div>
          <div style="font-size: 12px; color: var(--text-muted);">De cada R$ 100 da casa, traz <strong>R$ ${Math.round(m.incomeSharePct)}</strong></div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Recebe no mês:</span>
          <strong style="color: #10b981;">${fmt.currency(m.income)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Contas no nome da pessoa:</span>
          <strong>${fmt.currency(m.paidExpenses)}</strong>
        </div>
        <div style="display: flex; justify-content: space-between;">
          <span style="color: var(--text-muted);">Parte justa de cada um:</span>
          <strong style="color: #3b82f6;">${fmt.currency(m.targetFairShare)}</strong>
        </div>
      </div>

      <div style="padding: 10px; border-radius: 6px; text-align: center; font-size: 12.5px; font-weight: 700; background: ${status.bg}; color: ${status.color}; border: 1px solid ${status.border};">
        ${status.text}
      </div>
    </div>`;
}

/** O modo escolhido fica em State.fairShareMode para valer ao trocar de mês ou de aba. */
async function renderReportsFairShare(content) {
  const mode = State.fairShareMode || 'proportional';
  const fairData = await window.api.reports.getFamilyFairShare({ ...reportPeriodArgs(), mode });
  const settlements = fairData.settlements || [];
  const modeBtn = (id, value, label) => `
    <button id="${id}" class="btn btn-sm ${mode === value ? 'btn-primary' : 'btn-secondary'}" style="font-size: 12px;">
      ${label}
    </button>`;

  content.innerHTML = `
    ${reportIntro('Uma divisão justa das contas da casa: quem ganha mais paga mais, ou partes iguais.')}

    <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 20px;">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; background: rgba(255,255,255,0.03); padding: 4px; border-radius: 8px; border: 1px solid var(--border);">
        ${modeBtn('btn-fair-prop', 'proportional', 'Quem ganha mais paga mais')}
        ${modeBtn('btn-fair-equal', 'equal', 'Partes iguais')}
      </div>
      <div style="font-size: 12.5px; color: var(--text-muted);">
        Entra na casa: <strong style="color:#10b981;">${fmt.currency(fairData.totalIncome || 0)}</strong> • Contas da casa: <strong style="color:#f87171;">${fmt.currency(fairData.totalExpenses || 0)}</strong>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px;">
      ${(fairData.members || []).map(_fairShareMemberCard).join('')}
    </div>

    <div class="card">
      <h3 style="font-size: 14px; font-weight: 700; margin-bottom: 14px; display: flex; align-items: center; gap: 8px;">
        <span>💸</span> Acerto de contas
      </h3>
      ${settlements.length === 0 ? `
        <div style="padding: 20px; text-align: center; color: var(--text-muted); font-size: 13px;">
          🎉 Tudo certo entre vocês neste mês.
        </div>
      ` : `
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${settlements.map(s => `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-radius: 8px; background: rgba(59,130,246,0.06); border: 1px solid rgba(59,130,246,0.2);">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 20px;">🔄</span>
                <div>
                  <div style="font-weight: 700; font-size: 13.5px; color: var(--text-primary);">
                    <strong>${H(s.fromName)}</strong> passa para <strong>${H(s.toName)}</strong>
                  </div>
                  <div style="font-size: 12px; color: var(--text-muted);">Para dividir as contas do mês de forma justa</div>
                </div>
              </div>
              <div style="font-size: 16px; font-weight: 800; color: #60a5fa;">
                ${fmt.currency(s.amount)}
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>`;

  const switchTo = value => () => { State.fairShareMode = value; renderReportsFairShare(content); };
  document.getElementById('btn-fair-prop').addEventListener('click', switchTo('proportional'));
  document.getElementById('btn-fair-equal').addEventListener('click', switchTo('equal'));
}
