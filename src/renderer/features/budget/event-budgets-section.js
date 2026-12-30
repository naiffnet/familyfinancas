/**
 * src/renderer/features/budget/event-budgets-section.js
 * Orçamentos por Projeto / Evento (Viagem, Reforma, Natal, Material Escolar)
 * com barra de progresso, marcador de ritmo e quanto ainda pode gastar por dia.
 */

const EVENT_BUDGET_ICONS = ['✈️', '🏠', '🎄', '🎓', '🚗', '🎉', '👶', '🛠️', '🏖️', '🎁'];

function _eventBudgetCardHtml(eb, canEdit) {
  const pct = Math.min(100, Math.max(0, Number(eb.pct) || 0));
  const idealPct = Math.min(100, Math.max(0, Number(eb.idealPct) || 0));
  const over = eb.remaining < 0;
  const warn = !over && (eb.pct >= 80 || (idealPct > 0 && eb.pct > idealPct + 12));
  const cls = over ? 'bad' : warn ? 'warn' : 'ok';
  const statusLabel = over ? 'Passou do teto' : warn ? 'Atenção ao ritmo' : 'Dentro do plano';

  const fmtDate = (iso) => String(iso || '').split('-').reverse().join('/');
  const pacingText = eb.daysLeft > 0
    ? (over
      ? `Passou ${fmt.currency(-eb.remaining)} · restam ${eb.daysLeft} ${eb.daysLeft === 1 ? 'dia' : 'dias'}`
      : `Pode gastar <strong>${fmt.currency(eb.dailyAllowance)}/dia</strong> nos próximos ${eb.daysLeft} ${eb.daysLeft === 1 ? 'dia' : 'dias'}`)
    : 'Período encerrado';

  const recentEntries = (eb.entries || []).slice(0, 4);

  return `
    <article class="bs-card cf-event-card ${cls}">
      <header class="bs-card-head">
        <span class="bs-card-icon" aria-hidden="true">${H(eb.icon || '✈️')}</span>
        <div class="bs-card-name">
          ${H(eb.name)}
          <small class="cf-event-dates">${H(fmtDate(eb.start_date))} → ${H(fmtDate(eb.end_date))}</small>
        </div>
        <span class="bs-chip ${cls}">${statusLabel}</span>
      </header>

      <div class="bs-card-main">
        ${!over
          ? `<b class="money-num">${fmt.currency(eb.remaining)}</b><span>restantes de ${fmt.currency(eb.target_amount)}</span>`
          : `<b class="money-num is-bad">${fmt.currency(-eb.remaining)}</b><span>acima do teto de ${fmt.currency(eb.target_amount)}</span>`}
      </div>

      <div class="bs-bar cf-bar-paced" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}">
        <span class="${cls}" style="width:${pct.toFixed(1)}%"></span>
        ${idealPct > 0 && idealPct < 100 ? `<i class="cf-pace-marker" style="left:${idealPct.toFixed(1)}%" title="Ritmo esperado hoje (${Math.round(idealPct)}%)"></i>` : ''}
      </div>

      <div class="cf-pace-row">
        <span>Gastou <strong class="money-num">${fmt.currency(eb.spent)}</strong> (${eb.pct.toFixed(0)}%)</span>
        <span>${pacingText}</span>
      </div>

      ${recentEntries.length ? `
        <ul class="cf-event-entries">
          ${recentEntries.map(e => `
            <li>
              <span>${H(e.description)} <small>${H(fmtDate(e.entry_date))}</small></span>
              <strong class="money-num">${fmt.currency(e.amount)}</strong>
            </li>`).join('')}
        </ul>` : ''}

      <footer class="bs-card-foot">
        <button type="button" class="btn btn-primary btn-sm cf-ev-add" data-id="${H(eb.id)}">+ Anotar gasto</button>
        ${canEdit ? `<button type="button" class="btn btn-ghost btn-sm cf-ev-del" data-id="${H(eb.id)}" title="Excluir projeto">🗑 Excluir</button>` : ''}
      </footer>
    </article>`;
}

async function renderEventBudgetsSection(container, isAdmin) {
  const listRaw = await window.api.eventBudgets.getAll(State.user.id).catch(() => []);
  const list = Array.isArray(listRaw) ? listRaw : [];

  if (list.length === 0) {
    container.innerHTML = `
      <div class="bs-empty">
        <div class="bs-empty-icon" aria-hidden="true">✈️</div>
        <div class="bs-empty-title">Nenhum projeto ou evento criado</div>
        <p>Ideal para gastos com começo e fim — como <strong>viagem de férias, reforma, Natal ou material escolar</strong>. O app acompanha o teto e calcula quanto ainda pode gastar por dia.</p>
        <button type="button" class="btn btn-primary" id="cf-ev-empty-cta">+ Criar primeiro projeto</button>
      </div>`;
    const cta = container.querySelector('#cf-ev-empty-cta');
    if (cta) cta.onclick = () => openEventBudgetModal(() => renderEventBudgetsSection(container, isAdmin));
    return;
  }

  container.innerHTML = `<div class="bs-grid">${list.map(eb => _eventBudgetCardHtml(eb, isAdmin || eb.user_id === State.user.id)).join('')}</div>`;

  container.querySelectorAll('.cf-ev-add').forEach(btn => {
    btn.onclick = () => {
      const eb = list.find(x => x.id === Number(btn.dataset.id));
      if (eb) openEventEntryModal(eb, () => renderEventBudgetsSection(container, isAdmin));
    };
  });

  container.querySelectorAll('.cf-ev-del').forEach(btn => {
    btn.onclick = async () => {
      const eb = list.find(x => x.id === Number(btn.dataset.id));
      if (!eb) return;
      if (!(await Modal.confirm(`Excluir o projeto "${eb.name}" e seus gastos anotados?`))) return;
      await window.api.eventBudgets.delete(eb.id);
      toast('Projeto excluído');
      renderEventBudgetsSection(container, isAdmin);
    };
  });
}

function openEventBudgetModal(onSaved) {
  let icon = '✈️';
  const today = fmt.dateDb(new Date());
  const nextMonth = new Date();
  nextMonth.setDate(nextMonth.getDate() + 30);
  const defaultEnd = fmt.dateDb(nextMonth);

  Modal.open('Novo orçamento de projeto / evento', `
    <div class="form-group">
      <label for="ev-name">Nome do projeto ou evento</label>
      <input type="text" id="ev-name" placeholder="Ex: Viagem de Férias, Reforma, Natal">
    </div>
    <div class="form-group">
      <label for="ev-target">Teto total para gastar (R$)</label>
      <input type="number" id="ev-target" step="0.01" min="0" inputmode="decimal" placeholder="Ex: 4000,00">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="ev-start">Data de início</label>
        <input type="date" id="ev-start" value="${H(today)}">
      </div>
      <div class="form-group">
        <label for="ev-end">Data final</label>
        <input type="date" id="ev-end" value="${H(defaultEnd)}">
      </div>
    </div>
    <div class="form-group">
      <label>Ícone</label>
      <div class="icon-picker" id="ev-icon-picker">
        ${EVENT_BUDGET_ICONS.map(i => `<button type="button" class="icon-btn ${icon === i ? 'selected' : ''}" data-icon="${i}">${i}</button>`).join('')}
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:8px">
      <button type="button" class="btn btn-secondary" id="ev-cancel">Cancelar</button>
      <button type="button" class="btn btn-primary" id="ev-save">Criar projeto</button>
    </div>
  `);

  bindPicker('ev-icon-picker', v => { icon = v; });
  document.getElementById('ev-cancel').onclick = Modal.close;
  document.getElementById('ev-save').onclick = async () => {
    const name = document.getElementById('ev-name').value.trim();
    const target_amount = parseFloat(document.getElementById('ev-target').value);
    const start_date = document.getElementById('ev-start').value;
    const end_date = document.getElementById('ev-end').value;
    if (!name || !(target_amount > 0) || !start_date || !end_date) {
      toast('Preencha nome, teto e datas do projeto', 'error');
      return;
    }
    const res = await window.api.eventBudgets.create({
      user_id: State.user.id, name, icon, target_amount, start_date, end_date
    });
    if (res && res.error) { toast(res.error, 'error'); return; }
    toast('Projeto criado!');
    Modal.close();
    if (onSaved) onSaved();
  };
}

function openEventEntryModal(eb, onSaved) {
  const today = fmt.dateDb(new Date());
  Modal.open(`Anotar gasto em ${eb.icon || '✈️'} ${eb.name}`, `
    <div class="form-group">
      <label for="eve-desc">O que foi pago?</label>
      <input type="text" id="eve-desc" placeholder="Ex: Passagens, Hotel, Material…" autofocus>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="eve-amount">Valor (R$)</label>
        <input type="number" id="eve-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00">
      </div>
      <div class="form-group">
        <label for="eve-date">Data</label>
        <input type="date" id="eve-date" value="${H(today)}">
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:8px">
      <button type="button" class="btn btn-secondary" id="eve-cancel">Cancelar</button>
      <button type="button" class="btn btn-primary" id="eve-save">Salvar gasto</button>
    </div>
  `);

  document.getElementById('eve-cancel').onclick = Modal.close;
  document.getElementById('eve-save').onclick = async () => {
    const description = document.getElementById('eve-desc').value.trim();
    const amount = parseFloat(document.getElementById('eve-amount').value);
    const entry_date = document.getElementById('eve-date').value;
    if (!description || !(amount > 0)) { toast('Informe descrição e valor', 'error'); return; }
    const res = await window.api.eventBudgets.addEntry({
      event_budget_id: eb.id, description, amount, entry_date
    });
    if (res && res.error) { toast(res.error, 'error'); return; }
    toast('Gasto anotado no projeto!');
    Modal.close();
    if (onSaved) onSaved();
  };
}
