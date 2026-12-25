/**
 * src/renderer/ui/charts/category-chart.js
 * Opções padrão do Chart.js e gráfico interativo de distribuição por categorias.
 */

function chartOptions(type) {
  const hasAxes = type === 'bar' || type === 'line';
  const base = {
    responsive: true, maintainAspectRatio: true,
    layout: {
      padding: { left: hasAxes ? 4 : 20, right: 15, top: 10, bottom: 5 }
    },
    plugins: {
      legend: { display: type === 'doughnut' || type === 'line', position: 'bottom', labels: { color: '#94a3b8', font: { size: 11 }, padding: 10, boxWidth: 12 } },
      tooltip: {
        callbacks: { label: (ctx) => ' ' + fmt.currency(ctx.raw) },
        backgroundColor: '#1e2535', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1,
        titleColor: '#f1f5f9', bodyColor: '#94a3b8',
      }
    }
  };
  if (hasAxes) {
    base.scales = {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } } },
      y: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: {
          color: '#64748b',
          font: { size: 11 },
          maxTicksLimit: 6,
          callback: (v) => {
            const reais = Math.round(Math.abs(v)).toLocaleString('pt-BR');
            return v < 0 ? `-R$ ${reais}` : `R$ ${reais}`;
          }
        }
      }
    };
  }
  return base;
}

/** Seletor com rótulo da barra de filtros; `options` é [[valor, texto], ...] e o primeiro vem marcado. */
function _chartFilterSelect(id, label, options) {
  return `
    <div class="form-group" style="margin: 0; flex: 1; min-width: 110px;">
      <label style="font-size: 12px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; display: block; font-weight:600;">${label}</label>
      <select id="${id}" style="padding: 4px 8px; font-size: 12px; width: 100%; height: 28px;">
        ${options.map(([value, text], i) => `<option value="${value}" ${i === 0 ? 'selected' : ''}>${text}</option>`).join('')}
      </select>
    </div>`;
}

/**
 * Monta no elemento `wrapperElementId` os filtros, o gráfico e a lista de categorias de `txs`.
 * `prefix` prefixa os ids e é a chave do gráfico em State.charts.
 */
function setupCategoryInteractiveChart(wrapperElementId, prefix, txs) {
  const wrapper = document.getElementById(wrapperElementId);
  if (!wrapper) return;

  wrapper.innerHTML = `
    <div class="chart-filters-container" style="margin-bottom: 16px; padding: 12px; background: rgba(255,255,255,0.01); border: 1px solid var(--border); border-radius: var(--radius-sm);">
      <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        ${_chartFilterSelect(`${prefix}-metric-type`, 'Mostrar', [['amount', '💰 Valor'], ['count', '🔄 Quantas vezes']])}
        ${_chartFilterSelect(`${prefix}-payment-status`, 'Pagamento', [['all', '👁️ Todas'], ['paid', '✅ Pagas'], ['pending', '⏳ Falta pagar']])}
        ${_chartFilterSelect(`${prefix}-tx-type`, 'O quê', [['expense', 'Gastos'], ['income', 'Entradas']])}
        ${_chartFilterSelect(`${prefix}-chart-type`, 'Desenho', [['doughnut', '🍩 Rosca'], ['horizontalBar', '📊 Barras'], ['polarArea', '❄️ Leque']])}
      </div>
      <div style="border-top: 1px solid var(--border); padding-top: 8px;">
        <label style="font-size: 12px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px; display: block; font-weight:600;">Tipos de gasto</label>
        <div id="${prefix}-categories-checkboxes" style="display: flex; gap: 8px; flex-wrap: wrap; max-height: 55px; overflow-y: auto; padding-right: 4px;"></div>
      </div>
    </div>

    <div class="interactive-chart-layout">
      <div id="${prefix}-chart-container" style="position: relative; width: 100%; height: 220px; display: flex; align-items: center; justify-content: center; overflow: hidden;">
        <canvas id="${prefix}-canvas" style="max-height: 220px; max-width: 100%;"></canvas>
      </div>
      <div id="${prefix}-list" style="max-height: 220px; overflow-y: auto; padding-right: 4px;"></div>
    </div>
  `;

  const metricSelect    = document.getElementById(`${prefix}-metric-type`);
  const paymentSelect   = document.getElementById(`${prefix}-payment-status`);
  const txTypeSelect    = document.getElementById(`${prefix}-tx-type`);
  const chartTypeSelect = document.getElementById(`${prefix}-chart-type`);
  const cbContainer     = document.getElementById(`${prefix}-categories-checkboxes`);
  const listEl          = document.getElementById(`${prefix}-list`);
  const canvas          = document.getElementById(`${prefix}-canvas`);

  const categoryOf = t => ({
    name: t.category_name || 'Outros',
    icon: t.category_icon || '📋',
    color: t.category_color || '#94a3b8',
  });

  function renderCheckboxesAndDraw() {
    const uniqueCats = [];
    txs.filter(t => t.type === txTypeSelect.value).map(categoryOf).forEach(cat => {
      if (!uniqueCats.find(c => c.name === cat.name)) uniqueCats.push(cat);
    });

    const prevChecked = cbContainer.dataset.checkedCats ? JSON.parse(cbContainer.dataset.checkedCats) : null;

    cbContainer.innerHTML = uniqueCats.map(c => `
      <label style="display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--text-secondary); cursor: pointer; user-select: none; background: rgba(255,255,255,0.03); padding: 2px 6px; border: 1px solid var(--border); border-radius: 4px;">
        <input type="checkbox" class="${prefix}-cat-check" value="${H(c.name)}" ${!prevChecked || prevChecked.includes(c.name) ? 'checked' : ''} style="margin: 0; cursor: pointer;">
        <span>${H(c.icon)} ${H(c.name)}</span>
      </label>
    `).join('');
    cbContainer.querySelectorAll('input').forEach(cb => { cb.onchange = updateChart; });

    updateChart();
  }

  function updateChart() {
    const metric = metricSelect.value; // 'amount' ou 'count', mesmos nomes dos campos do acumulado
    const payment = paymentSelect.value;
    const checkedCats = Array.from(cbContainer.querySelectorAll('input:checked')).map(cb => cb.value);
    cbContainer.dataset.checkedCats = JSON.stringify(checkedCats);

    const catMap = {};
    for (const t of txs) {
      if (t.type !== txTypeSelect.value) continue;
      if (payment === 'paid' && !t.is_paid) continue;
      if (payment === 'pending' && t.is_paid) continue;
      const cat = categoryOf(t);
      if (!checkedCats.includes(cat.name)) continue;

      if (!catMap[cat.name]) catMap[cat.name] = { ...cat, amount: 0, count: 0 };
      catMap[cat.name].amount += (t.amount || 0) + (t.is_paid ? ((t.penalty_amount || 0) - (t.discount_amount || 0)) : 0);
      catMap[cat.name].count += 1;
    }

    const catList = Object.values(catMap).sort((a, b) => b[metric] - a[metric]);
    const total = catList.reduce((acc, c) => acc + c[metric], 0);

    listEl.innerHTML = catList.length === 0
      ? `<div class="no-data" style="font-size: 12px;">Nada para mostrar com essas escolhas.</div>`
      : catList.map(c => `
          <button type="button" class="chart-cat-row" data-category="${H(c.name)}" title="Ver os lançamentos">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              <div style="width: 8px; height: 8px; border-radius: 50%; background: ${H(c.color)}; flex-shrink: 0;"></div>
              <span style="font-weight: 600; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${H(c.icon)} ${H(c.name)}</span>
            </div>
            <div style="text-align: right; flex-shrink: 0;">
              <span style="font-weight: 700; color: var(--text-primary);">${metric === 'amount' ? fmt.currency(c.amount) : c.count + (c.count === 1 ? ' vez' : ' vezes')}</span>
              <span style="color: var(--text-muted); font-size: 12px; margin-left: 4px;">(${total > 0 ? Math.round((c[metric] / total) * 100) : '0'}%)</span>
            </div>
          </button>
        `).join('');
    listEl.querySelectorAll('.chart-cat-row').forEach(row => {
      row.onclick = () => openCategorySpendingModal(row.dataset.category, txs, [], txTypeSelect.value);
    });

    if (State.charts[prefix]) {
      State.charts[prefix].destroy();
      delete State.charts[prefix];
    }

    const isBar = chartTypeSelect.value === 'horizontalBar';
    const type = isBar ? 'bar' : chartTypeSelect.value;
    const options = chartOptions(type);
    if (isBar) {
      options.indexAxis = 'y';
      options.plugins.legend = { display: false };
      if (metric === 'count') {
        options.scales.x.ticks.callback = options.scales.y.ticks.callback = (v) => `${v}`;
      }
    }

    const colors = catList.map(c => c.color);
    State.charts[prefix] = new Chart(canvas, {
      type,
      data: {
        labels: catList.map(c => `${c.icon} ${c.name}`),
        datasets: [{
          data: catList.map(c => c[metric]),
          backgroundColor: colors,
          borderWidth: type === 'doughnut' ? 2 : 1,
          borderColor: type === 'doughnut' ? 'var(--bg-card)' : colors,
          borderRadius: isBar ? 4 : 0
        }]
      },
      options
    });
  }

  // Sem categorias não há o que redesenhar
  const redraw = () => { if (cbContainer.children.length > 0) updateChart(); };
  txTypeSelect.onchange = renderCheckboxesAndDraw;
  paymentSelect.onchange = redraw;
  metricSelect.onchange = redraw;
  chartTypeSelect.onchange = redraw;

  renderCheckboxesAndDraw();
}
