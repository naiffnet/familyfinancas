/**
 * src/renderer/features/accounts/accounts-simple.js
 * Trechos usados por mais de uma parte de "Bancos & Cartões": resumo no topo, títulos das seções
 * e peças comuns aos dois formulários de conta (cadastro e aba "Editar" da janela da conta).
 */

function renderAccountsSummarySimple(bankAccounts, voucherAccounts, creditAccounts, viewMode = 'smart') {
  const sum = (list, field) => list.reduce((s, a) => s + (Number(a[field]) || 0), 0);
  const monthName = fmt.monthName(State.currentMonth).toLowerCase();
  const invoices = sum(creditAccounts, 'month_invoice');

  if (viewMode === 'monthly') {
    const allCash = [...bankAccounts, ...voucherAccounts];
    const monthIn = sum(allCash, 'forecasted_income');
    const monthOut = sum(allCash, 'month_expenses');
    const monthNet = monthIn - monthOut - invoices;
    return `
      <section class="as-summary" aria-label="Resumo mensal das contas">
        <div class="as-sum-item ok">
          <span>Entrou em ${monthName}</span>
          <b class="money-num">${fmt.currency(monthIn)}</b>
          <small>Receitas nas contas e carteiras no mês</small>
        </div>
        <div class="as-sum-item warn">
          <span>Saiu em ${monthName}</span>
          <b class="money-num">${fmt.currency(monthOut)}</b>
          <small>Pagamentos em contas/carteiras${invoices > 0 ? ` · + ${fmt.currency(invoices)} em faturas` : ''}</small>
        </div>
        <div class="as-sum-item ${monthNet >= 0 ? 'ok' : 'bad'}">
          <span>Resultado só de ${monthName}</span>
          <b class="money-num">${monthNet >= 0 ? '+' : ''}${fmt.currency(monthNet)}</b>
          <small>Sem considerar saldos acumulados de meses anteriores</small>
        </div>
      </section>`;
  }

  const inAccounts = sum(bankAccounts, 'balance');
  const inVouchers = sum(voucherAccounts, 'balance');
  const free = inAccounts - invoices;

  return `
    <section class="as-summary" aria-label="Resumo das contas">
      <div class="as-sum-item">
        <span>Dinheiro nas contas</span>
        <b class="money-num">${fmt.currency(inAccounts)}</b>
        <small>${bankAccounts.length} conta${bankAccounts.length === 1 ? '' : 's'}${inVouchers > 0 ? ` · + ${fmt.currency(inVouchers)} em benefícios` : ''}</small>
      </div>
      ${creditAccounts.length ? `
      <div class="as-sum-item warn">
        <span>Faturas de ${monthName}</span>
        <b class="money-num">${fmt.currency(invoices)}</b>
        <small>${creditAccounts.length} cartão${creditAccounts.length === 1 ? '' : 'ões'}</small>
      </div>
      <div class="as-sum-item ${free >= 0 ? 'ok' : 'bad'}">
        <span>Sobra depois de pagar as faturas</span>
        <b class="money-num">${fmt.currency(free)}</b>
        <small>${free >= 0 ? 'Dá para pagar os cartões com o que tem nas contas.' : 'O dinheiro nas contas não cobre as faturas.'}</small>
      </div>` : ''}
    </section>`;
}

function accountsSectionTitle(icon, title, hint, count) {
  return `
    <h3 class="as-section-title">
      <span aria-hidden="true">${icon}</span> ${title}
      <span class="as-count">${count}</span>
      <span class="as-section-hint">${hint}</span>
    </h3>`;
}

/** <option> de cada entrada de um catálogo fixo { valor: item }, como BANKS e ACCOUNT_TYPES. */
function catalogOptionsHtml(catalog, selected, labelOf = label => label) {
  return Object.entries(catalog).map(([value, item]) =>
    `<option value="${value}" ${selected === value ? 'selected' : ''}>${labelOf(item)}</option>`
  ).join('');
}

const bankOptionLabel = bank => `${bank.emoji} ${bank.name}`;

/** Mostra só o bloco de campos do tipo escolhido. `prefix`: 'acc' (cadastro) ou 'hub' (janela da conta). */
function showAccountTypeFields(prefix, type) {
  const block = type === 'credit' ? 'credit' : type === 'voucher' ? 'benefit' : 'debit';
  for (const name of ['credit', 'benefit', 'debit']) {
    document.getElementById(`${prefix}-${name}-fields`).hidden = name !== block;
  }
}
