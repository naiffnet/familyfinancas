/**
 * src/renderer/features/planning/planning-actions.js
 * Ações sobre a fatura do cartão: pagar, desfazer, parcelar e adiantar parcelas.
 */

/** <option> das contas que podem pagar uma fatura (todas menos cartões), com o saldo. */
function payerAccountOptions(accounts) {
  return optionsHtml(accounts.filter(a => a.type !== 'credit'), null, a => `${H(a.name)} (tem ${fmt.currency(a.balance)})`);
}

/** Pagar, reabrir, parcelar ou adiantar mexe em saldo e limite: atualiza todas as telas que os mostram. */
function refreshAfterInvoiceChange() {
  renderRecurring();
  renderDashboard();
  renderAccounts();
}

function openPayInvoiceModal(inv, accounts) {
  const b = BANKS[inv.bank] || BANKS.outro;

  Modal.open(`Pagar fatura de ${fmt.monthName(inv.month).toLowerCase()}: ${inv.card_name}`, `
    <div style="padding: 16px;">
      <div style="padding:12px;border-radius:var(--radius-sm);background:${b.color}15;border:1px solid ${b.color}44;margin-bottom:16px;text-align:center">
        <div style="font-size:12px;color:var(--text-muted)">Valor da fatura</div>
        <div style="font-size:22px;font-weight:900;color:var(--text-primary);margin-top:2px">${fmt.currency(inv.amount)}</div>
        <div style="font-size:12px;color:var(--text-muted);margin-top:2px">De ${H(inv.user_name)} • Vence em ${H(fmt.date(inv.due_date))}</div>
      </div>

      <div class="form-group" style="margin-bottom: 14px;">
        <label>De qual conta saiu o dinheiro?</label>
        <select id="pay-inv-account" style="width:100%;padding:10px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--bg-raised);color:var(--text-primary)">
          ${payerAccountOptions(accounts)}
        </select>
      </div>

      <div class="form-group" style="margin-bottom: 14px;">
        <label>Que dia você pagou?</label>
        <input type="date" id="pay-inv-date" value="${fmt.todayUtc()}" style="width: 100%; padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-raised); color: var(--text-primary); text-align: center; font-weight: 600;">
      </div>

      ${moreOptionsHtml(`
        <div class="form-row">
          <div class="form-group">
            <label>Pagou juros ou multa? Quanto? (R$)</label>
            <input type="number" step="0.01" min="0" id="pay-inv-penalty" placeholder="0,00">
          </div>
          <div class="form-group">
            <label>Teve desconto? Quanto? (R$)</label>
            <input type="number" step="0.01" min="0" id="pay-inv-discount" placeholder="0,00">
          </div>
        </div>`)}

      <p style="font-size:12px;color:var(--text-muted);margin-bottom:16px;text-align:center">
        O app só anota: o pagamento é feito no seu banco. O valor sai da conta escolhida e as compras desta fatura ficam marcadas como pagas.
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="pay-inv-cancel">Cancelar</button>
        <button class="btn btn-primary" id="pay-inv-confirm" style="background: ${b.color}; border-color: ${b.color}; font-weight: 600;">
          Já paguei a fatura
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

    if (!paymentAccountId) { toast('Escolha de qual conta saiu o dinheiro', 'error'); return; }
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

      toast(`Fatura do ${inv.card_name} paga! O limite do cartão voltou.`);
      Modal.close();
      refreshAfterInvoiceChange();
    } catch (err) {
      console.error(err);
      toast('Não deu para pagar a fatura: ' + err.message, 'error');
    }
  };
}

function confirmReopenInvoice(inv) {
  const isReneg = inv.is_renegotiated === 1;

  Modal.open(isReneg ? 'Desfazer o parcelamento da fatura' : 'Desfazer o pagamento da fatura', `
    <div style="padding: 16px;">
      <p style="font-size:14px;color:var(--text-primary);margin-bottom:14px;line-height:1.5">
        A fatura do cartão <strong>${H(inv.card_name)}</strong> de <strong>${H(fmt.monthYear(inv.month, inv.year))}</strong> vai voltar a ficar para pagar. Quer continuar?
      </p>

      <div style="background:var(--bg-raised);border:1px solid var(--border);border-radius:var(--radius-sm);padding:14px;font-size:13px;color:var(--text-secondary);line-height:1.6;margin-bottom:20px">
        ${isReneg ? `
          <div style="color:#f59e0b;font-weight:700;margin-bottom:6px">O que vai acontecer:</div>
          • O parcelamento desta fatura é cancelado.<br>
          • As compras da fatura voltam a ficar <strong>para pagar</strong>.<br>
          • O app <strong>soma de novo</strong> as compras para achar o valor da fatura.<br>
          • Se você pagou uma entrada, o dinheiro volta para a conta.<br>
          • As parcelas que ainda não foram pagas são apagadas.
        ` : `
          <div style="color:var(--accent-light);font-weight:700;margin-bottom:6px">O que vai acontecer:</div>
          • O pagamento de <strong>${fmt.currency(inv.amount)}</strong> é cancelado.<br>
          • O dinheiro volta para a conta que pagou.<br>
          • A fatura e as compras voltam a ficar <strong>para pagar</strong>.
        `}
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
        <button type="button" class="btn btn-danger" id="btn-confirm-reopen-invoice" style="background:#ef4444;border-color:#ef4444;color:#fff;font-weight:700;padding:8px 16px;border-radius:8px">
          Sim, desfazer
        </button>
      </div>
    </div>
  `);

  const confirmBtn = document.getElementById('btn-confirm-reopen-invoice');
  confirmBtn.onclick = async () => {
    const showError = (message) => {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = 'Sim, desfazer';
      toast(message, 'error');
    };
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = 'Desfazendo…';
    try {
      const res = await window.api.invoices.reopen({
        invoiceId: inv.id,
        userId: State.user?.id || inv.user_id || 1
      });
      if (res && res.success) {
        Modal.close();
        toast('Pronto! A fatura voltou a ficar para pagar.');
        refreshAfterInvoiceChange();
      } else {
        showError(res?.error || 'Não deu para desfazer');
      }
    } catch (err) {
      showError('Não deu para desfazer: ' + err.message);
    }
  };
}

function openRenegotiateInvoiceModal(inv, accounts) {
  const invAmount = inv.amount;
  // Sugere a 1ª parcela no mês seguinte ao da fatura
  const defaultFirstMonth = inv.month === 12 ? fmt.monthDb(inv.year + 1, 1) : fmt.monthDb(inv.year, inv.month + 1);

  Modal.open(`🤝 Parcelar a fatura: ${inv.card_name}`, `
    <div style="padding: 16px;">
      <!-- Resumo da fatura -->
      <div style="padding:14px;border-radius:var(--radius-sm);background:#f59e0b15;border:1px solid #f59e0b44;border-left:5px solid #f59e0b;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <div style="font-size:12px;color:var(--text-muted)">Fatura de ${H(fmt.monthYear(inv.month, inv.year))}</div>
            <div style="font-size:22px;font-weight:900;color:#ef4444;margin-top:2px">${fmt.currency(invAmount)}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px">De ${H(inv.user_name)}</div>
          </div>
          <span style="font-size:32px">🤝</span>
        </div>
      </div>

      <div class="form-group">
        <label>Vai pagar uma parte agora? (entrada, R$)</label>
        <input type="number" step="0.01" min="0" max="${H(invAmount)}" id="reneg-down-payment" placeholder="0,00" value="0">
      </div>
      <div class="form-group" id="group-down-account" style="display: none;">
        <label>De qual conta sai a entrada</label>
        <select id="reneg-down-account">${payerAccountOptions(accounts)}</select>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>Em quantas vezes</label>
          <select id="reneg-count">
            ${[2,3,4,5,6,7,8,9,10,11,12,15,18,24,36].map(n => `<option value="${n}" ${n === 6 ? 'selected' : ''}>${n} vezes</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Valor de cada parcela (R$)</label>
          <input type="number" step="0.01" min="0" id="reneg-installment-amount" placeholder="0,00" style="font-weight:800">
        </div>
      </div>
      <p class="more-options-hint">Copie do banco o valor da parcela. O app começa sugerindo a conta sem juros.</p>
      <div class="form-group">
        <label>Mês da 1ª parcela</label>
        <input type="month" id="reneg-first-month" value="${defaultFirstMonth}">
      </div>

      <div id="reneg-simulation-box" aria-live="polite" style="padding:14px;border-radius:var(--radius-sm);background:var(--bg-raised);border:1px solid var(--border);margin-bottom:14px;font-size:14px;line-height:1.6"></div>

      ${moreOptionsHtml(`
        <div class="form-row">
          <div class="form-group">
            <label>Dia em que pagou a entrada</label>
            <input type="date" id="reneg-down-date" value="${fmt.todayUtc()}">
          </div>
          <div class="form-group">
            <label>Juros por mês (%)</label>
            <input type="number" step="0.01" min="0" id="reneg-interest-rate" placeholder="0,00" value="0">
          </div>
        </div>
        <div class="form-group">
          <label>Anotação</label>
          <input type="text" id="reneg-notes" placeholder="Ex: combinado pelo app do banco">
        </div>`)}

      <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:16px;text-align:center">
        Esta fatura fica resolvida e as parcelas entram nas próximas faturas do cartão.
      </p>

      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" id="reneg-cancel">Cancelar</button>
        <button class="btn" id="reneg-confirm" style="background: #f59e0b; border-color: #f59e0b; color: #000; font-weight: 700; padding: 10px 20px; border-radius: 8px">
          Salvar acordo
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
    const extra = grandTotal - invAmount;

    document.getElementById('reneg-simulation-box').innerHTML = totalInstallments <= 0
      ? 'Digite o valor da parcela para ver quanto vai pagar no total.'
      : `Você paga ${down > 0 ? `<b>${fmt.currency(down)}</b> de entrada e mais ` : ''}<b>${countSelect.value} vezes de ${fmt.currency(parseFloat(installmentInput.value))}</b>.<br>
         No total são <b>${fmt.currency(grandTotal)}</b>${extra >= 0.1 ? `, <b style="color:var(--danger)">${fmt.currency(extra)} a mais</b> que a fatura.` : extra <= -0.1 ? `, ${fmt.currency(-extra)} a menos que a fatura.` : ', o mesmo valor da fatura.'}`;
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
      toast('Escolha de qual conta sai a entrada', 'error');
      return;
    }
    if (!installmentsCount || installmentsCount < 2) {
      toast('Escolha em quantas vezes (2 ou mais)', 'error');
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

      toast(`Pronto! Fatura do ${inv.card_name} parcelada em ${installmentsCount} vezes.`);
      Modal.close();
      refreshAfterInvoiceChange();
    } catch (err) {
      console.error(err);
      toast('Não deu para parcelar: ' + err.message, 'error');
    }
  };
}

async function openAdvanceInstallmentsModal(cardAccountId, inv) {
  try {
    const items = await window.api.invoices.getAdvanceable(cardAccountId);
    if (!items || items.length === 0) {
      toast('Este cartão não tem parcelas dos próximos meses para adiantar.', 'info');
      return;
    }

    const cardName = inv?.card_name || 'Cartão de Crédito';
    const month = inv?.month || State.currentMonth;
    const year = inv?.year || State.currentYear;
    const labelStyle = 'font-size: 12px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; display: block;';
    const fieldStyle = 'font-size: 13px; width: 100%; padding: 8px 12px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); color: var(--text-primary);';

    Modal.open(`⚡ Adiantar parcelas: ${cardName}`, `
      <div style="padding: 16px;">
        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 16px; line-height: 1.5;">
          Pague antes as parcelas dos próximos meses, na fatura de <strong>${H(fmt.monthYear(month, year))}</strong>. O banco costuma dar desconto e o limite do cartão volta.
        </p>

        <div class="form-group" style="margin-bottom: 14px;">
          <label style="${labelStyle}">
            Qual compra?
          </label>
          <select id="adv-item-select" class="form-control" style="${fieldStyle}">
            ${items.map(it => `
              <option value="${H(it.id)}" data-amount="${H(it.amount)}" data-remaining="${H(it.remaining_installments)}" data-name="${H(it.name)}">
                ${H(it.name)}: faltam ${H(it.remaining_installments)} de ${fmt.currency(it.amount)}
              </option>
            `).join('')}
          </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
          <div class="form-group">
            <label style="${labelStyle}">
              Quantas parcelas?
            </label>
            <input type="number" id="adv-count-input" class="form-control" min="1" max="${H(items[0].remaining_installments)}" value="1" style="${fieldStyle}">
          </div>

          <div class="form-group">
            <label style="${labelStyle}">
              Desconto que o banco deu (R$)
            </label>
            <input type="number" step="0.01" min="0" id="adv-discount" class="form-control" placeholder="0,00" style="${fieldStyle}">
          </div>
        </div>

        <!-- Simulação do desconto -->
        <div id="adv-summary-card" style="padding: 14px 18px; border-radius: 8px; background: rgba(139, 92, 246, 0.08); border: 1px solid rgba(139, 92, 246, 0.25); margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: var(--text-secondary);">
            <span>Sem desconto:</span>
            <strong id="adv-nominal-val" style="color: var(--text-primary);">R$ 0,00</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #10b981;">
            <span>Desconto:</span>
            <strong id="adv-discount-val">- R$ 0,00</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 800; border-top: 1px solid rgba(139, 92, 246, 0.2); padding-top: 8px; color: #c084fc;">
            <span>Vai para a fatura:</span>
            <strong id="adv-final-val">R$ 0,00</strong>
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn btn-secondary" data-action="modal-close">Cancelar</button>
          <button type="button" class="btn btn-primary" id="btn-confirm-advance" style="background: linear-gradient(135deg, #8b5cf6, #6d28d9); border-color: #8b5cf6; color: #fff; font-weight: 700; padding: 8px 20px; border-radius: 8px;">
            Confirmar
          </button>
        </div>
      </div>
    `);

    const selectEl = document.getElementById('adv-item-select');
    const countEl = document.getElementById('adv-count-input');
    const discountEl = document.getElementById('adv-discount');
    const confirmBtn = document.getElementById('btn-confirm-advance');

    // O servidor recebe o desconto como taxa ao mês: acha a taxa que dá o desconto digitado em reais.
    const presentValue = (amount, count, rate) => {
      let total = 0;
      for (let k = 1; k <= count; k++) total += amount / Math.pow(1 + rate, k);
      return total;
    };
    const monthlyRateFor = (amount, count, discount) => {
      const target = amount * count - discount;
      if (discount <= 0) return 0;
      let low = 0;
      let high = 1;
      while (presentValue(amount, count, high) > target) high *= 2;
      for (let i = 0; i < 60; i++) {
        const mid = (low + high) / 2;
        if (presentValue(amount, count, mid) > target) low = mid; else high = mid;
      }
      return high;
    };
    let monthlyRate = 0;

    const updateSimulation = () => {
      const selectedOpt = selectEl.options[selectEl.selectedIndex];
      if (!selectedOpt) return;
      const itemAmount = parseFloat(selectedOpt.dataset.amount) || 0;
      const maxRem = parseInt(selectedOpt.dataset.remaining, 10) || 1;

      countEl.max = maxRem;
      let count = parseInt(countEl.value, 10) || 1;
      if (count > maxRem) { count = maxRem; countEl.value = maxRem; }
      if (count < 1) { count = 1; countEl.value = 1; }

      const nominal = count * itemAmount;
      const discount = Math.max(0, parseFloat(discountEl.value) || 0);
      const valid = discount < nominal;
      confirmBtn.disabled = !valid;
      if (valid) monthlyRate = monthlyRateFor(itemAmount, count, discount);

      document.getElementById('adv-nominal-val').textContent = fmt.currency(nominal);
      document.getElementById('adv-discount-val').textContent = valid ? `- ${fmt.currency(discount)}` : 'maior que as parcelas';
      document.getElementById('adv-final-val').textContent = valid ? fmt.currency(nominal - discount) : '—';
    };

    selectEl.onchange = () => {
      countEl.value = '1';
      updateSimulation();
    };
    countEl.oninput = updateSimulation;
    discountEl.oninput = updateSimulation;
    updateSimulation();

    confirmBtn.onclick = async () => {
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = 'Salvando…';

      const res = await window.api.invoices.advance({
        cardAccountId,
        recurringItemId: parseInt(selectEl.value, 10),
        countToAdvance: parseInt(countEl.value, 10) || 1,
        discountRateMonthly: monthlyRate * 100,
        currentMonth: month,
        currentYear: year,
        userId: State.user.id
      });

      if (res && res.success) {
        Modal.close();
        toast('Pronto! As parcelas foram para esta fatura.');
        refreshAfterInvoiceChange();
      } else {
        toast(res?.error || 'Não deu para adiantar as parcelas', 'error');
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = 'Confirmar';
      }
    };
  } catch (err) {
    toast(`Não deu para abrir as parcelas: ${err.message}`, 'error');
  }
}
