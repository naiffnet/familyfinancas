/**
 * src/renderer/features/accounts/accounts-page.js
 * Tela "Bancos & Cartões": contas, cartões de crédito e benefícios desenhados como cartões físicos.
 */

const _ownerFirstName = acc => acc.user_name ? acc.user_name.split(' ')[0].toUpperCase() : 'TITULAR';

/** Moldura comum aos três tipos de cartão; cada tipo entra só com o que tem de diferente. */
function _accountCardHtml(acc, { headerRight, chip, number, holderMeta, footer, openLabel, noun = '' }) {
  const canEdit = canEditOwned(acc);
  const skin = getPhysicalCardSkin(acc);
  const id = H(acc.id);
  return `
    <div class="account-card account-card-interactive phys-bank-card phys-bank-card-full" data-id="${id}" style="background:${H(skin.bg)}; border-color:${H(skin.border)};">
      <div class="phys-card-sheen"></div>
      <div class="phys-card-header">
        ${renderOfficialInstitutionLogo(acc.bank, acc.name)}
        ${headerRight}
      </div>
      <div class="phys-card-chip-row">
        <div style="display:flex;align-items:center;gap:10px;">
          ${chip}
          <div class="phys-card-number">${number}</div>
        </div>
        ${!canEdit && acc.type !== 'voucher' ? '<span title="Você só pode ver" style="font-size:12px;">🔒</span>' : ''}
      </div>
      <div class="phys-card-holder-row">
        <span class="phys-holder-name">${H(acc.name.toUpperCase())}</span>
        <span class="phys-holder-meta">${holderMeta}</span>
      </div>
      <div class="phys-card-footer-glass">${footer}</div>
      <div class="phys-card-actions">
        <button class="phys-act-btn phys-act-primary acc-open-hub" data-id="${id}">📊 ${openLabel}</button>
        ${canEdit
          ? `<button class="phys-act-btn acc-edit" data-id="${id}" title="Editar${noun}">✏️</button>
             <button class="phys-act-btn phys-act-danger acc-delete" data-id="${id}" title="Excluir${noun}">🗑</button>`
          : '<button class="phys-act-btn acc-edit" disabled style="opacity:0.5;cursor:not-allowed;">🔒</button>'}
      </div>
    </div>`;
}

function _getAccountsViewMode() {
  try {
    return localStorage.getItem('ff_accounts_view_mode') === 'monthly' ? 'monthly' : 'smart';
  } catch (_) {
    return 'smart';
  }
}

function _setAccountsViewMode(mode) {
  try {
    localStorage.setItem('ff_accounts_view_mode', mode === 'monthly' ? 'monthly' : 'smart');
  } catch (_) {}
}

function _monthlyCardFooterHtml(acc, monthLabel) {
  const inc = Number(acc.forecasted_income) || 0;
  const exp = Number(acc.month_expenses) || 0;
  const net = inc - exp;
  const realBalance = Number(acc.balance) || 0;
  return `
    <div class="phys-footer-nums">
      <div>
        <span class="phys-f-lbl">Entrou em ${monthLabel}</span>
        <strong class="phys-f-val-lg money-num" style="color:#6ee7b7;">${fmt.currency(inc)}</strong>
      </div>
      <div style="text-align:right;">
        <span class="phys-f-lbl">Saiu em ${monthLabel}</span>
        <strong class="phys-f-val money-num" style="color:#fca5a5;">${fmt.currency(exp)}</strong>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.78);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
      <span>Saldo só do mês: <strong class="money-num" style="color:${net >= 0 ? '#6ee7b7' : '#fca5a5'};">${net >= 0 ? '+' : ''}${fmt.currency(net)}</strong></span>
      ${acc.type !== 'wallet' ? `<span title="Saldo acumulado desde a abertura">Acumulado: <strong class="money-num" style="color:#fff;">${fmt.currency(realBalance)}</strong></span>` : ''}
    </div>`;
}

function _bankCardHtml(acc, viewMode = 'smart') {
  const realBalance = Number(acc.balance) || 0;
  const overdraft = Number(acc.overdraft_limit) || 0;
  const inc = Number(acc.forecasted_income) || 0;
  const exp = Number(acc.month_expenses) || 0;
  const monthNet = inc - exp;
  const monthLabel = fmt.monthName(State.currentMonth).toLowerCase();

  let footer = '';
  if (viewMode === 'monthly') {
    footer = _monthlyCardFooterHtml(acc, monthLabel);
  } else if (acc.type === 'wallet') {
    // Carteira (Dinheiro): destaca o gasto do mês selecionado (evita assustar com saldo histórico negativo)
    footer = `
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Gasto em ${monthLabel}</span>
          <strong class="phys-f-val-lg money-num" style="color:${exp > 0 ? '#fca5a5' : '#6ee7b7'};">${fmt.currency(exp)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl">Entrou no mês</span>
          <strong class="phys-f-val money-num" style="color:#6ee7b7;">${fmt.currency(inc)}</strong>
        </div>
      </div>
      ${realBalance > 0 ? `
      <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.78);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
        <span>Saldo em carteira: <strong class="money-num" style="color:#6ee7b7;">${fmt.currency(realBalance)}</strong></span>
      </div>` : ''}`;
  } else if (acc.type === 'savings' || acc.type === 'investment') {
    // Poupança e Investimento: patrimônio acumulado + aporte/resgate do mês
    const mainLabel = acc.type === 'investment' ? 'Patrimônio acumulado' : 'Total guardado';
    const secLabel = acc.type === 'investment' ? 'Aporte / Resgate no mês' : 'Aporte no mês';
    footer = `
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">${mainLabel}</span>
          <strong class="phys-f-val-lg money-num" style="color:${realBalance >= 0 ? '#6ee7b7' : '#fca5a5'};">${fmt.currency(realBalance)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl" title="Entradas menos saídas nesta conta em ${monthLabel}">${secLabel}</span>
          <strong class="phys-f-val money-num" style="color:${monthNet >= 0 ? '#a7f3d0' : '#fca5a5'};">${monthNet >= 0 ? '+' : ''}${fmt.currency(monthNet)}</strong>
        </div>
      </div>`;
  } else {
    // Conta Corrente: saldo real do banco + projeção de fim de mês
    footer = `
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Saldo hoje</span>
          <strong class="phys-f-val-lg money-num" style="color:${realBalance >= 0 ? '#6ee7b7' : '#fca5a5'};">${fmt.currency(realBalance)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl" title="Saldo de hoje + o que ainda vai entrar − o que ainda falta pagar nesta conta">No fim do mês</span>
          <strong class="phys-f-val money-num" style="color:${acc.projected_balance >= 0 ? '#a7f3d0' : '#fca5a5'};">${fmt.currency(acc.projected_balance)}</strong>
        </div>
      </div>
      ${(inc > 0 || overdraft > 0) ? `
      <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.75);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
        <span>Entradas do mês: <strong style="color:#fff;">${fmt.currency(inc)}</strong></span>
        ${overdraft > 0 ? `<span title="Saldo somado ao limite do cheque especial">Com cheque especial: <strong style="color:#6ee7b7;">${fmt.currency(realBalance + overdraft)}</strong></span>` : ''}
      </div>` : ''}`;
  }

  return _accountCardHtml(acc, {
    headerRight: `<span class="phys-debit-badge">${(ACCOUNT_TYPES[acc.type] || 'CONTA').toUpperCase()}</span>`,
    chip: acc.type === 'wallet' ? '<span style="font-size:26px;">💵</span>' : renderEmvChipSvg(getPhysicalCardSkin(acc).chip),
    number: acc.agency ? `AG ${H(acc.agency)}${acc.account_number ? ' • ' + H(acc.account_number) : ''}` : H(_ownerFirstName(acc)),
    holderMeta: H(_ownerFirstName(acc)),
    footer,
    openLabel: 'Ver extrato',
    noun: ' conta',
  });
}

function _creditCardHtml(acc) {
  const skin = getPhysicalCardSkin(acc);
  const last4 = acc.card_last_digits ? String(acc.card_last_digits).slice(-4) : String(1000 + (acc.id * 317) % 8999);
  const spent = acc.credit_used;
  const limit = Number(acc.credit_limit) || 0;
  const available = limit - spent;
  const isExceeded = available < 0;
  const pct = limit > 0 ? Math.min(100, Math.max(0, Math.round((spent / limit) * 100))) : 0;
  const barCol = isExceeded || pct > 85 ? '#f87171' : pct > 65 ? '#fbbf24' : '#34d399';

  return _accountCardHtml(acc, {
    headerRight: `<div class="phys-card-header-right">${renderNfcWaveSvg()} ${renderCardNetworkBrand(skin.network)}</div>`,
    chip: renderEmvChipSvg(skin.chip),
    number: `•••• •••• ${H(last4)}`,
    holderMeta: `${H(_ownerFirstName(acc))} • FECHA ${H(acc.closing_day || '—')} / VENCE ${H(acc.due_day || '—')}`,
    footer: `
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Fatura de ${fmt.monthName(State.currentMonth).toLowerCase()}</span>
          <strong class="phys-f-val money-num" style="color:#fecaca;">${fmt.currency(acc.month_invoice)}</strong>
        </div>
        <div style="text-align:center;">
          <span class="phys-f-lbl" title="Compras e parcelas que ainda vão cair nas faturas">Já usado</span>
          <strong class="phys-f-val money-num" style="color:#fde68a;">${fmt.currency(spent)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl">${isExceeded ? 'Passou do limite' : 'Ainda pode usar'}</span>
          <strong class="phys-f-val money-num" style="color:${isExceeded ? '#fca5a5' : '#6ee7b7'};">${fmt.currency(available)}</strong>
        </div>
      </div>
      <div class="phys-bar-bg">
        <div class="phys-bar-fill" style="width:${pct}%;background:${barCol};"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.72);">
        <span>Limite total: <strong style="color:#fff;">${fmt.currency(limit)}</strong></span>
        <span>${pct}% do limite usado</span>
      </div>`,
    openLabel: 'Ver fatura e compras',
    noun: ' cartão',
  });
}

function _voucherCardHtml(acc, viewMode = 'smart') {
  const last4 = acc.card_last_digits ? String(acc.card_last_digits).slice(-4) : '0000';
  const monthLabel = fmt.monthName(State.currentMonth).toLowerCase();
  const exp = Number(acc.month_expenses) || 0;
  const footer = viewMode === 'monthly'
    ? _monthlyCardFooterHtml(acc, monthLabel)
    : `
      <div class="phys-footer-nums">
        <div>
          <span class="phys-f-lbl">Saldo disponível</span>
          <strong class="phys-f-val-lg money-num" style="color:#6ee7b7;">${fmt.currency(acc.balance || 0)}</strong>
        </div>
        <div style="text-align:right;">
          <span class="phys-f-lbl">Gasto em ${monthLabel}</span>
          <strong class="phys-f-val money-num" style="color:${exp > 0 ? '#fde68a' : '#fff'};">${fmt.currency(exp)}</strong>
        </div>
      </div>
      ${acc.benefit_monthly_credit ? `
      <div style="display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,0.75);border-top:1px solid rgba(255,255,255,0.1);padding-top:5px;">
        <span>Recarga mensal: <strong class="money-num" style="color:#fff;">${fmt.currency(acc.benefit_monthly_credit)}</strong></span>
      </div>` : ''}`;
  return _accountCardHtml(acc, {
    headerRight: `<span class="phys-debit-badge">${H(BENEFIT_TYPES[acc.benefit_type] || 'BENEFÍCIO')}</span>`,
    chip: renderEmvChipSvg('silver'),
    number: `•••• ${H(last4)}`,
    holderMeta: `RECARGA DIA ${H(acc.benefit_credit_day || 1)}`,
    footer,
    openLabel: 'Ver extrato',
  });
}

async function renderAccounts() {
  const page = document.getElementById('page-accounts');
  const period = { userId: State.user.id, month: State.currentMonth, year: State.currentYear };
  const [accounts] = await Promise.all([
    window.api.accounts.getAll(period),
    // Resultado não usado: a chamada fica porque é ela que gera as contas fixas do mês no banco.
    window.api.dashboard.getSummary(period)
  ]);

  const bankAccounts = accounts.filter(a => a.type !== 'credit' && a.type !== 'voucher');
  const voucherAccounts = accounts.filter(a => a.type === 'voucher');
  const creditAccounts = accounts.filter(a => a.type === 'credit');
  const viewMode = _getAccountsViewMode();
  const monthLabel = fmt.monthName(State.currentMonth);

  page.innerHTML = `
    <div class="page-header">
      <div>
        <h2 class="page-title">Bancos & Cartões</h2>
        <p class="page-subtitle">Onde está o dinheiro da família e quanto já foi usado de cada cartão.</p>
      </div>
      <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
        <div id="accounts-period-slot"></div>
        <div class="as-view-toggle" role="group" aria-label="Modo de visualização dos saldos">
          <button type="button" class="as-vt-btn ${viewMode === 'smart' ? 'active' : ''}" data-view-mode="smart" title="Cada modalidade mostra o indicador ideal (Conta = saldo real, Carteira = gasto do mês, Poupança = total guardado)">Visão padrão</button>
          <button type="button" class="as-vt-btn ${viewMode === 'monthly' ? 'active' : ''}" data-view-mode="monthly" title="Mostra apenas entradas e saídas de ${H(monthLabel)}/${H(State.currentYear)} em todas as contas">Só ${H(monthLabel.toLowerCase())}</button>
        </div>
        <button class="btn btn-secondary" id="btn-import-statement" title="Trazer os lançamentos do arquivo de extrato do banco (OFX ou CSV)"><span>📥</span> Importar extrato</button>
        ${accounts.length > 1 ? '<button class="btn btn-secondary" id="btn-transfer" title="Registrar dinheiro passado de uma conta para outra">🔄 Passar entre contas</button>' : ''}
        <button class="btn btn-primary" id="btn-new-account">+ Adicionar banco ou cartão</button>
      </div>
    </div>

    ${accounts.length === 0 ? `
      <div class="empty-state">
        <div class="empty-icon">🏦</div>
        <div class="empty-title">Comece cadastrando onde fica o seu dinheiro</div>
        <div class="empty-desc">Conta do banco, poupança, dinheiro na carteira, vale-alimentação ou cartão de crédito. Só precisa do nome e do saldo de hoje.</div>
        <button type="button" class="btn btn-primary" style="margin-top:14px" data-as-cta="btn-new-account">+ Adicionar banco ou cartão</button>
      </div>
    ` : `
      ${renderAccountsSummarySimple(bankAccounts, voucherAccounts, creditAccounts, viewMode)}

      <div style="margin-bottom: 30px;">
        ${accountsSectionTitle('🏦', 'Contas e carteiras', viewMode === 'monthly' ? `Movimento exclusivo de ${monthLabel.toLowerCase()}/${State.currentYear}` : 'Saldo real nos bancos, gastos do mês na carteira e patrimônio guardado', bankAccounts.length)}
        <div class="phys-wallet-grid">
          ${bankAccounts.map(a => _bankCardHtml(a, viewMode)).join('') || `
            <div class="empty-state" style="grid-column: 1/-1; padding: 24px;">Nenhuma conta ainda. Cadastre a conta do banco ou o dinheiro da carteira.</div>`}
        </div>
      </div>

      ${creditAccounts.length > 0 ? `
      <div style="margin-bottom: 30px;">
        ${accountsSectionTitle('💳', 'Cartões de crédito', 'Quanto já foi usado e quanto vem na fatura', creditAccounts.length)}
        <div class="phys-wallet-grid">${creditAccounts.map(_creditCardHtml).join('')}</div>
      </div>` : ''}

      ${voucherAccounts.length > 0 ? `
      <div style="margin-bottom: 24px;">
        ${accountsSectionTitle('🎟️', 'Vale-alimentação e benefícios', viewMode === 'monthly' ? `Consumo em ${monthLabel.toLowerCase()}/${State.currentYear}` : 'Saldo disponível e consumo do mês', voucherAccounts.length)}
        <div class="phys-wallet-grid">${voucherAccounts.map(a => _voucherCardHtml(a, viewMode)).join('')}</div>
      </div>` : ''}
    `}
  `;

  const periodSlot = page.querySelector('#accounts-period-slot');
  if (periodSlot && typeof buildPeriodSelector === 'function') {
    periodSlot.appendChild(buildPeriodSelector(() => renderAccounts()));
  }
  page.querySelectorAll('.as-vt-btn').forEach(btn => {
    btn.onclick = () => {
      _setAccountsViewMode(btn.dataset.viewMode);
      renderAccounts();
    };
  });

  const onCardButton = (selector, action) => page.querySelectorAll(selector).forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      return action(parseInt(btn.dataset.id));
    };
  });
  const findAccount = id => accounts.find(a => a.id === id);

  onCardButton('.acc-open-hub', id => openAccountHubModal(id));
  onCardButton('.acc-edit', id => openAccountModal(findAccount(id)));
  onCardButton('.acc-delete', async (id) => {
    if (await Modal.confirm(`Excluir conta "${findAccount(id)?.name}"?`)) {
      await window.api.accounts.delete(id);
      toast('Conta excluída com sucesso');
      renderAccounts();
    }
  });

  // Clicar em qualquer parte do cartão (fora dos botões) também abre a janela da conta
  page.querySelectorAll('.account-card').forEach(card => {
    card.onclick = (e) => {
      if (!e.target.closest('button')) openAccountHubModal(parseInt(card.dataset.id));
    };
  });

  const btnNewAccount = page.querySelector('#btn-new-account');
  btnNewAccount.onclick = () => openAccountModal();
  page.querySelectorAll('[data-as-cta]').forEach(b => { b.onclick = () => btnNewAccount.click(); });
  page.querySelector('#btn-import-statement').onclick = () => openImportStatementModal(accounts);
  const btnTransfer = page.querySelector('#btn-transfer');
  if (btnTransfer) btnTransfer.onclick = () => openTransferModal(accounts);
}
