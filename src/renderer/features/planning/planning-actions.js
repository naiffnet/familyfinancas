/**
 * src/renderer/features/planning/planning-actions.js
 * Ações sobre a fatura do cartão: quitar, reabrir, renegociar em acordo e antecipar parcelas.
 */

/** <option> das contas que podem pagar uma fatura (todas menos cartões), com o saldo. */
function payerAccountOptions(accounts) {
  return optionsHtml(accounts.filter(a => a.type !== 'credit'), null, a => `${H(a.name)} (Saldo: ${fmt.currency(a.balance)})`);
}

/** Reabrir ou antecipar mexe em saldo e limite: atualiza todas as telas que os mostram. */
function refreshAfterInvoiceChange() {
  renderRecurring();
  renderDashboard();
  renderAccounts();
}

function openPayInvoiceModal(inv, accounts) {
  const b = BANKS[inv.bank] || BANKS.outro;

  Modal.open(`Quitar Fatura: ${inv.card_name} (Ref: ${String(inv.month).padStart(2,'0')}/${inv.year})`, `
    <div style="padding: 16px;">
      <div style="padding:12px;border-radius:var(--radius-sm);background:${b.color}15;border:1px solid ${b.color}44;margin-bottom:16px;text-align:center">
        <div style="font-size:12px;color:var(--text-muted)">Valor Bruto da Fatura</div>
        <div style="font-size:22px;font-weight:900;color:var(--text-primary);margin-top:2px">${fmt.currency(inv.amount)}</div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:2px">Titular: ${H(inv.user_name)} • Vencimento: ${H(fmt.date(inv.due_date))}</div>
      </div>

      <div class="form-group" style="margin-bottom: 14px;">
        <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Conta Corrente Pagadora (Saída do Dinheiro)</label>
        <select id="pay-inv-account" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--bg-raised);color:var(--text-primary)">
          ${payerAccountOptions(accounts)}
        </select>
      </div>

      <div class="form-group" style="margin-bottom: 14px;">
        <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Data do Efetivo Pagamento</label>
        <input type="date" id="pay-inv-date" value="${fmt.todayUtc()}" style="width: 100%; padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-raised); color: var(--text-primary); text-align: center; font-weight: 600;">
      </div>

      <div class="form-row" style="margin-bottom: 16px;">
        <div class="form-group">
          <label style="font-size:11px;color:var(--text-muted)">Juros / Multa por Atraso (R$)</label>
          <input type="number" step="0.01" min="0" id="pay-inv-penalty" placeholder="0,00">
        </div>
        <div class="form-group">
          <label style="font-size:11px;color:var(--text-muted)">Desconto Obtido (R$)</label>
          <input type="number" step="0.01" min="0" id="pay-inv-discount" placeholder="0,00">
        </div>
      </div>

      <p style="font-size:12px;color:var(--text-muted);margin-bottom:16px;text-align:center">
        🔒 <em>O valor total da fatura será debitado da conta corrente selecionada e todas as compras do cartão deste ciclo serão marcadas como quitadas em lote.</em>
      </p>

      <div style="display: flex; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="pay-inv-cancel">Cancelar</button>
        <button class="btn btn-primary" id="pay-inv-confirm" style="background: ${b.color}; border-color: ${b.color}; font-weight: 600;">
          Confirmar Quitação da Fatura
        </button>
      </div>
    </div>
  `);

  document.getElementById('pay-inv-cancel').onclick = Modal.close;
  document.getElementById('pay-inv-confirm').onclick = async () => {
    const paymentAccountId = parseInt(document.getElementById('pay-inv-account').value);
    const paymentDate = document.getElementById('pay-inv-date').value;
    const penaltyAmount = parseFloat(document.getElementById('pay-inv-penalty').value) || 0;
    const discountAmount = parseFloat(document.getElementById('pay-inv-discount').value) || 0;

    if (!paymentAccountId) { toast('Selecione uma conta corrente para pagamento', 'error'); return; }
    if (!paymentDate) { toast('Informe a data de pagamento', 'error'); return; }

    try {
      const res = await window.api.invoices.pay({
        invoiceId: inv.id,
        paymentAccountId,
        paymentDate,
        penaltyAmount,
        discountAmount,
        userId: State.user.id
      });

      if (res && res.error) {
        toast(res.error, 'error');
        return;
      }

      toast(`Fatura do cartão "${inv.card_name}" quitada com sucesso! Limite liberado.`);
      Modal.close();
      renderRecurring();
    } catch (err) {
      console.error(err);
      toast('Erro ao quitar fatura: ' + err.message, 'error');
    }
  };
}

function confirmReopenInvoice(inv) {
  const isReneg = inv.is_renegotiated === 1;

  Modal.open(isReneg ? `Desfazer Acordo / Reabrir Fatura` : `Desfazer Pagamento da Fatura`, `
    <div style="padding: 16px;">
      <p style="font-size:14px;color:var(--text-primary);margin-bottom:14px;line-height:1.5">
        Tem certeza de que deseja <strong>reabrir a fatura do cartão "${H(inv.card_name)}"</strong> referente ao mês <strong>${H(String(inv.month).padStart(2, '0'))}/${H(inv.year)}</strong>?
      </p>

      <div style="background:var(--bg-raised);border:1px solid var(--border);border-radius:var(--radius-sm);padding:14px;font-size:13px;color:var(--text-secondary);line-height:1.6;margin-bottom:20px">
        ${isReneg ? `
          <div style="color:#f59e0b;font-weight:700;margin-bottom:6px">⚠️ O que acontecerá ao desfazer o acordo:</div>
          • O status de <strong>Renegociada / Parcelada</strong> desta fatura será cancelado.<br>
          • As compras e lançamentos deste ciclo voltarão para o status <strong>Em Aberto</strong>.<br>
          • O valor total da fatura será <strong>recalculado automaticamente</strong> com base nos lançamentos reais existentes.<br>
          • Se houve entrada paga por conta corrente, o valor será estornado na conta.<br>
          • As parcelas futuras deste acordo específico que não foram pagas serão removidas.
        ` : `
          <div style="color:var(--accent-light);font-weight:700;margin-bottom:6px">⚠️ O que acontecerá ao desfazer a quitação:</div>
          • O pagamento registrado de <strong>R$ ${fmt.currency(inv.amount)}</strong> será cancelado.<br>
          • O saldo da conta utilizada para pagamento será estornado.<br>
          • A fatura e suas compras voltarão para o status <strong>Em Aberto</strong> para você ajustar ou quitar novamente.
        `}
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
        <button type="button" class="btn btn-danger" id="btn-confirm-reopen-invoice" style="background:#ef4444;border-color:#ef4444;color:#fff;font-weight:700;padding:8px 16px;border-radius:8px">
          Sim, Reabrir Fatura
        </button>
      </div>
    </div>
  `);

  const confirmBtn = document.getElementById('btn-confirm-reopen-invoice');
  confirmBtn.onclick = async () => {
    const showError = (message) => {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = 'Sim, Reabrir Fatura';
      toast(message, 'error');
    };
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = 'Reabrindo...';
    try {
      const res = await window.api.invoices.reopen({
        invoiceId: inv.id,
        userId: State.user?.id || inv.user_id || 1
      });
      if (res && res.success) {
        Modal.close();
        toast(res.message || 'Fatura reaberta com sucesso!');
        refreshAfterInvoiceChange();
      } else {
        showError(res ? res.error : 'Erro ao reabrir fatura');
      }
    } catch (err) {
      showError('Erro ao reabrir fatura: ' + err.message);
    }
  };
}

function openRenegotiateInvoiceModal(inv, accounts) {
  const invAmount = inv.amount;
  // Sugere a 1ª parcela no mês seguinte ao da fatura
  const defaultFirstMonth = inv.month === 12 ? fmt.monthDb(inv.year + 1, 1) : fmt.monthDb(inv.year, inv.month + 1);

  Modal.open(`🤝 Renegociar / Parcelar Fatura: ${inv.card_name}`, `
    <div style="padding: 16px;">
      <!-- Resumo da fatura -->
      <div style="padding:14px;border-radius:var(--radius-sm);background:#f59e0b15;border:1px solid #f59e0b44;border-left:5px solid #f59e0b;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <div style="font-size:12px;color:var(--text-muted)">Fatura em Aberto (Ref: ${H(String(inv.month).padStart(2,'0'))}/${H(inv.year)})</div>
            <div style="font-size:22px;font-weight:900;color:#ef4444;margin-top:2px">${fmt.currency(invAmount)}</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px">Cartão: ${H(inv.card_name)} • Titular: ${H(inv.user_name)}</div>
          </div>
          <span style="font-size:32px">🤝</span>
        </div>
      </div>

      <!-- Entrada -->
      <div class="form-row" style="margin-bottom: 14px;">
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Valor da Entrada à Vista (R$)</label>
          <input type="number" step="0.01" min="0" max="${H(invAmount)}" id="reneg-down-payment" placeholder="0,00" value="0" style="font-weight:700">
        </div>
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Data do Pagamento da Entrada</label>
          <input type="date" id="reneg-down-date" value="${fmt.todayUtc()}">
        </div>
      </div>

      <div class="form-group" id="group-down-account" style="margin-bottom: 14px; display: none;">
        <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Conta Corrente Pagadora da Entrada</label>
        <select id="reneg-down-account" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--bg-raised);color:var(--text-primary)">
          ${payerAccountOptions(accounts)}
        </select>
      </div>

      <!-- Parcelas -->
      <div class="form-row" style="margin-bottom: 14px;">
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Número de Parcelas do Acordo</label>
          <select id="reneg-count" style="font-weight:700">
            ${[2,3,4,5,6,7,8,9,10,11,12,15,18,24,36].map(n => `<option value="${n}" ${n === 6 ? 'selected' : ''}>${n} vezes (${n}x)</option>`).join('')}
          </select>
        </div>
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Mês da 1ª Parcela</label>
          <input type="month" id="reneg-first-month" value="${defaultFirstMonth}">
        </div>
      </div>

      <div class="form-row" style="margin-bottom: 14px;">
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Valor de Cada Parcela (R$)</label>
          <input type="number" step="0.01" min="0" id="reneg-installment-amount" placeholder="0,00" style="font-weight:900;font-size:16px;color:#f59e0b">
        </div>
        <div class="form-group" style="flex:1">
          <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Taxa de Juros Mensal (% a.m.)</label>
          <input type="number" step="0.01" min="0" id="reneg-interest-rate" placeholder="0,00" value="0">
        </div>
      </div>

      <!-- Simulação -->
      <div id="reneg-simulation-box" style="padding:14px;border-radius:var(--radius-sm);background:rgba(255,255,255,0.03);border:1px dashed var(--border);margin-bottom:16px">
        <div style="font-size:11px;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px">📊 Resumo do Acordo</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:10px;font-size:12px">
          <div>
            <div style="color:var(--text-muted)">Saldo Financiado:</div>
            <div id="sim-financed" style="font-weight:700;color:var(--text-primary)">R$ 0,00</div>
          </div>
          <div>
            <div style="color:var(--text-muted)">Total das Parcelas:</div>
            <div id="sim-total-installments" style="font-weight:700;color:var(--text-primary)">R$ 0,00</div>
          </div>
          <div>
            <div style="color:var(--text-muted)">Juros do Acordo:</div>
            <div id="sim-interest" style="font-weight:700;color:#ef4444">R$ 0,00</div>
          </div>
          <div>
            <div style="color:var(--text-muted)">Total do Acordo:</div>
            <div id="sim-grand-total" style="font-weight:900;color:#f59e0b">R$ 0,00</div>
          </div>
        </div>
      </div>

      <div class="form-group" style="margin-bottom: 16px;">
        <label style="font-size:12px;font-weight:600;color:var(--text-muted)">Observação / Detalhes do Acordo (Opcional)</label>
        <input type="text" id="reneg-notes" placeholder="Ex: Acordo realizado pelo app do banco...">
      </div>

      <p style="font-size:12px;color:var(--text-muted);margin-bottom:16px;text-align:center">
        🔒 <em>A fatura antiga será marcada como quitada pelo acordo, a entrada (se informada) sairá da conta corrente e o parcelamento ficará no cartão comprometendo o limite mês a mês.</em>
      </p>

      <div style="display: flex; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="reneg-cancel">Cancelar</button>
        <button class="btn" id="reneg-confirm" style="background: #f59e0b; border-color: #f59e0b; color: #000; font-weight: 700; padding: 10px 20px; border-radius: 8px">
          🤝 Confirmar e Lançar Parcelamento
        </button>
      </div>
    </div>
  `);

  const downInput = document.getElementById('reneg-down-payment');
  const countSelect = document.getElementById('reneg-count');
  const installmentInput = document.getElementById('reneg-installment-amount');
  const interestInput = document.getElementById('reneg-interest-rate');

  const updateSummary = () => {
    const down = parseFloat(downInput.value) || 0;
    const totalInstallments = (parseFloat(installmentInput.value) || 0) * (parseInt(countSelect.value, 10) || 6);
    const grandTotal = down + totalInstallments;

    document.getElementById('sim-financed').textContent = fmt.currency(Math.max(0, invAmount - down));
    document.getElementById('sim-total-installments').textContent = fmt.currency(totalInstallments);
    document.getElementById('sim-interest').textContent = fmt.currency(Math.max(0, grandTotal - invAmount));
    document.getElementById('sim-grand-total').textContent = fmt.currency(grandTotal);
  };
  const recalcInstallment = () => {
    const down = parseFloat(downInput.value) || 0;
    const count = parseInt(countSelect.value, 10) || 6;
    const financed = Math.max(0, invAmount - down);
    const rate = (parseFloat(interestInput.value) || 0) / 100;
    // Tabela Price: PMT = PV * ( i * (1+i)^n ) / ((1+i)^n - 1)
    const growth = Math.pow(1 + rate, count);
    const installment = rate > 0 ? financed * (rate * growth) / (growth - 1) : financed / count;

    document.getElementById('group-down-account').style.display = down > 0 ? 'block' : 'none';
    installmentInput.value = installment > 0 ? installment.toFixed(2) : '';
    updateSummary();
  };

  downInput.oninput = recalcInstallment;
  countSelect.onchange = recalcInstallment;
  interestInput.oninput = recalcInstallment;
  // Parcela digitada à mão (valor do banco) não é recalculada
  installmentInput.oninput = updateSummary;
  recalcInstallment();

  document.getElementById('reneg-cancel').onclick = Modal.close;
  document.getElementById('reneg-confirm').onclick = async () => {
    const downPayment = parseFloat(downInput.value) || 0;
    const downPaymentDate = document.getElementById('reneg-down-date').value;
    const downPaymentAccountId = downPayment > 0 ? parseInt(document.getElementById('reneg-down-account').value, 10) : null;
    const installmentsCount = parseInt(countSelect.value, 10);
    const installmentAmount = parseFloat(installmentInput.value) || 0;
    const firstInstallmentMonth = document.getElementById('reneg-first-month').value;
    const notes = (document.getElementById('reneg-notes').value || '').trim();

    if (downPayment > 0 && !downPaymentAccountId) {
      toast('Selecione a conta corrente de onde saiu o pagamento da entrada', 'error');
      return;
    }
    if (!installmentsCount || installmentsCount < 2) {
      toast('Informe um número válido de parcelas (mínimo 2x)', 'error');
      return;
    }
    if (installmentAmount <= 0) {
      toast('Informe o valor de cada parcela', 'error');
      return;
    }
    if (!firstInstallmentMonth) {
      toast('Informe o mês da 1ª parcela', 'error');
      return;
    }

    try {
      const res = await window.api.invoices.renegotiate({
        invoiceId: inv.id,
        downPayment,
        downPaymentAccountId,
        downPaymentDate,
        installmentsCount,
        installmentAmount,
        firstInstallmentMonth,
        notes,
        userId: State.user.id
      });

      if (res && res.error) {
        toast(res.error, 'error');
        return;
      }

      toast(`Acordo da fatura "${inv.card_name}" registrado com sucesso em ${installmentsCount}x!`);
      Modal.close();
      renderRecurring();
    } catch (err) {
      console.error(err);
      toast('Erro ao registrar acordo: ' + err.message, 'error');
    }
  };
}

async function openAdvanceInstallmentsModal(cardAccountId, inv) {
  try {
    const items = await window.api.invoices.getAdvanceable(cardAccountId);
    if (!items || items.length === 0) {
      toast('Este cartão não possui compras parceladas futuras com parcelas a antecipar.', 'info');
      return;
    }

    const cardName = inv?.card_name || 'Cartão de Crédito';
    const month = inv?.month || State.currentMonth;
    const year = inv?.year || State.currentYear;
    const labelStyle = 'font-size: 12px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; display: block;';
    const fieldStyle = 'font-size: 13px; width: 100%; padding: 8px 12px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); color: var(--text-primary);';

    Modal.open(`⚡ Antecipação de Parcelas — ${cardName}`, `
      <div style="padding: 16px;">
        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.5;">
          Antecipe parcelas futuras de compras no cartão <strong>${H(cardName)}</strong> para a fatura atual (<strong>${H(String(month).padStart(2, '0'))}/${H(year)}</strong>), liberando seu limite e garantindo descontos a valor presente.
        </p>

        <div class="form-group" style="margin-bottom: 14px;">
          <label style="${labelStyle}">
            📦 Selecione a Compra Parcelada:
          </label>
          <select id="adv-item-select" class="form-control" style="${fieldStyle}">
            ${items.map(it => `
              <option value="${H(it.id)}" data-amount="${H(it.amount)}" data-remaining="${H(it.remaining_installments)}" data-name="${H(it.name)}">
                ${H(it.name)} — Restam ${H(it.remaining_installments)}x de R$ ${fmt.currency(it.amount)}
              </option>
            `).join('')}
          </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
          <div class="form-group">
            <label style="${labelStyle}">
              🔢 Parcelas a Antecipar:
            </label>
            <input type="number" id="adv-count-input" class="form-control" min="1" max="${H(items[0].remaining_installments)}" value="1" style="${fieldStyle}">
          </div>

          <div class="form-group">
            <label style="${labelStyle}">
              🏷️ Desconto Mensal (% a.m.):
            </label>
            <input type="number" step="0.05" id="adv-discount-rate" class="form-control" value="0.85" placeholder="0.85" style="${fieldStyle}">
          </div>
        </div>

        <!-- Simulação do desconto -->
        <div id="adv-summary-card" style="padding: 14px 18px; border-radius: 8px; background: rgba(139, 92, 246, 0.08); border: 1px solid rgba(139, 92, 246, 0.25); margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: var(--text-secondary);">
            <span>Valor Nominal Total:</span>
            <strong id="adv-nominal-val" style="color: var(--text-primary);">R$ 0,00</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #10b981;">
            <span>Desconto a Valor Presente:</span>
            <strong id="adv-discount-val">- R$ 0,00</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 800; border-top: 1px solid rgba(139, 92, 246, 0.2); padding-top: 8px; color: #c084fc;">
            <span>Valor Líquido na Fatura:</span>
            <strong id="adv-final-val">R$ 0,00</strong>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
          <button type="button" class="btn btn-primary" id="btn-confirm-advance" style="background: linear-gradient(135deg, #8b5cf6, #6d28d9); border-color: #8b5cf6; color: #fff; font-weight: 700; padding: 8px 20px; border-radius: 8px;">
            ⚡ Confirmar Antecipação
          </button>
        </div>
      </div>
    `);

    const selectEl = document.getElementById('adv-item-select');
    const countEl = document.getElementById('adv-count-input');
    const rateEl = document.getElementById('adv-discount-rate');
    const confirmBtn = document.getElementById('btn-confirm-advance');

    const updateSimulation = () => {
      const selectedOpt = selectEl.options[selectEl.selectedIndex];
      if (!selectedOpt) return;
      const itemAmount = parseFloat(selectedOpt.dataset.amount) || 0;
      const maxRem = parseInt(selectedOpt.dataset.remaining, 10) || 1;

      countEl.max = maxRem;
      let count = parseInt(countEl.value, 10) || 1;
      if (count > maxRem) { count = maxRem; countEl.value = maxRem; }
      if (count < 1) { count = 1; countEl.value = 1; }

      const rate = Math.max(0, parseFloat(rateEl.value) || 0) / 100;
      const nominal = count * itemAmount;
      let presentValue = 0;
      for (let k = 1; k <= count; k++) presentValue += itemAmount / Math.pow(1 + rate, k);

      document.getElementById('adv-nominal-val').textContent = fmt.currency(nominal);
      document.getElementById('adv-discount-val').textContent = `- ${fmt.currency(nominal - presentValue)}`;
      document.getElementById('adv-final-val').textContent = fmt.currency(presentValue);
    };

    selectEl.onchange = () => {
      countEl.value = '1';
      updateSimulation();
    };
    countEl.oninput = updateSimulation;
    rateEl.oninput = updateSimulation;
    updateSimulation();

    confirmBtn.onclick = async () => {
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = 'Processando...';

      const res = await window.api.invoices.advance({
        cardAccountId,
        recurringItemId: parseInt(selectEl.value, 10),
        countToAdvance: parseInt(countEl.value, 10) || 1,
        discountRateMonthly: parseFloat(rateEl.value) || 0,
        currentMonth: month,
        currentYear: year,
        userId: State.user.id
      });

      if (res && res.success) {
        Modal.close();
        toast(res.message || 'Parcelas antecipadas com sucesso!');
        refreshAfterInvoiceChange();
      } else {
        toast(res?.error || 'Erro ao antecipar parcelas', 'error');
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '⚡ Confirmar Antecipação';
      }
    };
  } catch (err) {
    toast(`Erro ao carregar parcelas: ${err.message}`, 'error');
  }
}
