/**
 * src/renderer/features/goals/loans-section.js
 * Módulo "Emprestado / A Receber" (Lent & Borrowed — inspirado no Cashew):
 * controla dinheiro emprestado para parentes/amigos e valores pegos emprestados
 * sem misturar com receitas/despesas do orçamento mensal.
 */

function _loanCardHtml(loan) {
  const isLent = loan.direction === 'lent';
  const isSettled = loan.status === 'settled';
  const fmtDate = (iso) => iso ? String(iso).split('-').reverse().join('/') : '—';
  const pct = loan.amount > 0 ? Math.min(100, Math.round((loan.settled_amount / loan.amount) * 100)) : 0;

  return `
    <article class="cf-loan-card ${isLent ? 'is-lent' : 'is-borrowed'}${isSettled ? ' is-settled' : ''}">
      <header class="cf-loan-head">
        <div>
          <span class="cf-loan-badge ${isLent ? 'lent' : 'borrowed'}">
            ${isLent ? '↗ Emprestei (a receber)' : '↙ Peguei emprestado (a devolver)'}
          </span>
          <h4 class="cf-loan-person">${H(loan.person_name)}</h4>
        </div>
        <span class="cf-loan-status ${isSettled ? 'done' : 'open'}">
          ${isSettled ? '✅ Quitado' : '⏳ Em aberto'}
        </span>
      </header>

      ${loan.description ? `<p class="cf-loan-desc">${H(loan.description)}</p>` : ''}

      <div class="cf-loan-nums">
        <div>
          <span class="cf-loan-lbl">${isSettled ? 'Valor total' : 'Falta acertar'}</span>
          <strong class="money-num cf-loan-val ${isLent ? 'is-pos' : 'is-neg'}">
            ${fmt.currency(isSettled ? loan.amount : loan.remaining)}
          </strong>
        </div>
        <div style="text-align:right;">
          <span class="cf-loan-lbl">${loan.due_date ? 'Combinado para' : 'Data'}</span>
          <strong class="cf-loan-date">${H(fmtDate(loan.due_date || loan.loan_date))}</strong>
        </div>
      </div>

      ${loan.settled_amount > 0 && !isSettled ? `
        <div class="gs-bar"><span style="width:${pct}%"></span></div>
        <div class="cf-loan-partial">Já acertado: ${fmt.currency(loan.settled_amount)} de ${fmt.currency(loan.amount)} (${pct}%)</div>` : ''}

      <footer class="cf-loan-actions">
        ${!isSettled ? `<button type="button" class="btn btn-primary btn-sm cf-loan-settle" data-id="${H(loan.id)}">✓ ${isLent ? 'Registrar devolução' : 'Registrar pagamento'}</button>` : `<span class="cf-loan-settled-at">Quitado em ${H(fmtDate(loan.settled_date))}</span>`}
        <button type="button" class="btn btn-ghost btn-sm cf-loan-del" data-id="${H(loan.id)}" title="Excluir registro">🗑</button>
      </footer>
    </article>`;
}

async function renderLoansSection(container, onHeaderBadgeUpdate) {
  const data = await window.api.loans.getAll(State.user.id).catch(() => ({
    items: [], totalLentOpen: 0, totalBorrowedOpen: 0, openCount: 0
  }));
  const items = Array.isArray(data?.items) ? data.items : [];
  if (typeof onHeaderBadgeUpdate === 'function') onHeaderBadgeUpdate(data?.openCount || 0);

  const openItems = items.filter(i => i.status === 'open');
  const settledItems = items.filter(i => i.status === 'settled');

  if (items.length === 0) {
    container.innerHTML = `
      <div class="gs-empty">
        <div class="gs-empty-icon" aria-hidden="true">🤝</div>
        <div class="gs-empty-title">Nenhum empréstimo entre pessoas registrado</div>
        <p>Anote aqui quando emprestar dinheiro (ou o cartão) para alguém da família ou amigo, ou quando pegar emprestado — sem bagunçar o seu orçamento do mês.</p>
        <button type="button" class="btn btn-primary" id="cf-loan-empty-cta">+ Registrar empréstimo</button>
      </div>`;
    const cta = container.querySelector('#cf-loan-empty-cta');
    if (cta) cta.onclick = () => openLoanModal(() => renderLoansSection(container, onHeaderBadgeUpdate));
    return;
  }

  container.innerHTML = `
    <section class="gs-summary" aria-label="Resumo de empréstimos">
      <div class="gs-sum-item ok"><span>Emprestei (a receber)</span><b class="money-num">${fmt.currency(data.totalLentOpen || 0)}</b></div>
      <div class="gs-sum-item ${data.totalBorrowedOpen > 0 ? 'bad' : ''}"><span>Peguei emprestado (a devolver)</span><b class="money-num">${fmt.currency(data.totalBorrowedOpen || 0)}</b></div>
      <div class="gs-sum-item"><span>Em aberto</span><b>${openItems.length} ${openItems.length === 1 ? 'registro' : 'registros'}</b></div>
    </section>

    ${openItems.length ? `<div class="cf-loans-grid">${openItems.map(_loanCardHtml).join('')}</div>` : '<p class="cf-loans-all-settled">🎉 Tudo acertado! Nenhum valor em aberto.</p>'}

    ${settledItems.length ? `
      <details class="cf-loans-history">
        <summary>✅ Histórico quitado (${settledItems.length})</summary>
        <div class="cf-loans-grid" style="margin-top:12px;">${settledItems.map(_loanCardHtml).join('')}</div>
      </details>` : ''}
  `;

  container.querySelectorAll('.cf-loan-settle').forEach(btn => {
    btn.onclick = () => {
      const loan = items.find(x => x.id === Number(btn.dataset.id));
      if (loan) openSettleLoanModal(loan, () => renderLoansSection(container, onHeaderBadgeUpdate));
    };
  });

  container.querySelectorAll('.cf-loan-del').forEach(btn => {
    btn.onclick = async () => {
      const loan = items.find(x => x.id === Number(btn.dataset.id));
      if (!loan) return;
      if (!(await Modal.confirm(`Excluir o registro com "${loan.person_name}"?`))) return;
      await window.api.loans.delete(loan.id);
      toast('Registro excluído');
      renderLoansSection(container, onHeaderBadgeUpdate);
    };
  });
}

function openLoanModal(onSaved) {
  const today = fmt.dateDb(new Date());
  Modal.open('Registrar empréstimo entre pessoas', `
    <div class="form-group">
      <label for="loan-direction">Tipo</label>
      <select id="loan-direction">
        <option value="lent">↗ Emprestei para alguém (tenho a receber)</option>
        <option value="borrowed">↙ Peguei emprestado (preciso devolver)</option>
      </select>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="loan-person">Quem?</label>
        <input type="text" id="loan-person" placeholder="Ex: João, Irmã, Amigo…" autofocus>
      </div>
      <div class="form-group">
        <label for="loan-amount">Valor (R$)</label>
        <input type="number" id="loan-amount" step="0.01" min="0" inputmode="decimal" placeholder="0,00">
      </div>
    </div>
    <div class="form-group">
      <label for="loan-desc">Motivo / anotação <small>(opcional)</small></label>
      <input type="text" id="loan-desc" placeholder="Ex: Passou no meu cartão, conserto do carro…">
    </div>
    <div class="form-row">
      <div class="form-group">
        <label for="loan-date">Data</label>
        <input type="date" id="loan-date" value="${H(today)}">
      </div>
      <div class="form-group">
        <label for="loan-due">Combinado para <small>(opcional)</small></label>
        <input type="date" id="loan-due">
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:8px">
      <button type="button" class="btn btn-secondary" id="loan-cancel">Cancelar</button>
      <button type="button" class="btn btn-primary" id="loan-save">Salvar</button>
    </div>
  `);

  document.getElementById('loan-cancel').onclick = Modal.close;
  document.getElementById('loan-save').onclick = async () => {
    const direction = document.getElementById('loan-direction').value;
    const person_name = document.getElementById('loan-person').value.trim();
    const amount = parseFloat(document.getElementById('loan-amount').value);
    const description = document.getElementById('loan-desc').value.trim();
    const loan_date = document.getElementById('loan-date').value;
    const due_date = document.getElementById('loan-due').value || null;
    if (!person_name || !(amount > 0)) { toast('Informe o nome da pessoa e o valor', 'error'); return; }
    const res = await window.api.loans.create({
      user_id: State.user.id, direction, person_name, description, amount, loan_date, due_date
    });
    if (res && res.error) { toast(res.error, 'error'); return; }
    toast('Empréstimo registrado!');
    Modal.close();
    if (onSaved) onSaved();
  };
}

function openSettleLoanModal(loan, onSaved) {
  const isLent = loan.direction === 'lent';
  const today = fmt.dateDb(new Date());
  Modal.open(isLent ? `Receber de ${loan.person_name}` : `Pagar para ${loan.person_name}`, `
    <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">
      Faltam <strong class="money-num">${fmt.currency(loan.remaining)}</strong>. Você pode quitar tudo ou registrar uma devolução parcial.
    </p>
    <div class="form-row">
      <div class="form-group">
        <label for="settle-amount">Valor acertado (R$)</label>
        <input type="number" id="settle-amount" step="0.01" min="0" inputmode="decimal" value="${H(loan.remaining.toFixed(2))}" autofocus>
      </div>
      <div class="form-group">
        <label for="settle-date">Data</label>
        <input type="date" id="settle-date" value="${H(today)}">
      </div>
    </div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:8px">
      <button type="button" class="btn btn-secondary" id="settle-cancel">Cancelar</button>
      <button type="button" class="btn btn-primary" id="settle-save">Confirmar</button>
    </div>
  `);

  document.getElementById('settle-cancel').onclick = Modal.close;
  document.getElementById('settle-save').onclick = async () => {
    const amount = parseFloat(document.getElementById('settle-amount').value);
    const settled_date = document.getElementById('settle-date').value;
    if (!(amount > 0)) { toast('Informe um valor positivo', 'error'); return; }
    const res = await window.api.loans.settle({ id: loan.id, amount, settled_date });
    if (res && res.error) { toast(res.error, 'error'); return; }
    toast(res.status === 'settled' ? 'Quitado com sucesso! 🎉' : 'Valor parcial registrado!');
    Modal.close();
    if (onSaved) onSaved();
  };
}
