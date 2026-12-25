/**
 * src/renderer/features/quick-entry/mobile-quick-entry.js
 * Lançamento rápido (gaveta no celular, janela central no PC): tipo, valor, categoria,
 * conta e parcelas. Os botões data-action="mqe-*" são tratados em core/router.js.
 */

const MobileQuickEntry = (() => {
  let _overlay = null;
  let _currentType = 'expense';
  let _selectedCatId = null;
  let _presetAccountId = null;
  let _showAllCats = false;
  let _loadState = 'idle'; // 'idle' | 'loading' | 'done' | 'error'

  function _getOverlay() {
    if (!_overlay) {
      _overlay = document.getElementById('mobile-quick-entry-overlay');
    }
    return _overlay;
  }

  function open(type = 'expense', accountId = null) {
    _currentType      = type;
    _presetAccountId  = accountId;
    _selectedCatId    = null;
    _showAllCats      = false;
    _loadState        = 'idle';

    _render();

    const overlay = _getOverlay();
    if (!overlay) return;

    // Animação de entrada
    requestAnimationFrame(() => {
      overlay.classList.add('open');
    });

    // Fechar ao tocar no backdrop
    overlay.addEventListener('click', _onBackdropClick);

    // Focus no campo de valor após animação
    setTimeout(() => {
      const amountInput = document.getElementById('qe-amount-input');
      if (amountInput) amountInput.focus({ preventScroll: true });
    }, 380);
  }

  function close() {
    const overlay = _getOverlay();
    if (!overlay) return;
    overlay.classList.remove('open');
    overlay.removeEventListener('click', _onBackdropClick);
  }

  function _onBackdropClick(e) {
    if (e.target === _getOverlay()) close();
  }

  const DRAFT_FIELDS = ['qe-amount-input', 'qe-account', 'qe-date', 'qe-installments', 'qe-desc'];

  /** O que já foi digitado, para não se perder ao redesenhar a janela ou abrir o formulário completo. */
  function _readDraft() {
    const draft = {};
    for (const id of DRAFT_FIELDS) {
      const el = document.getElementById(id);
      if (el) draft[id] = el.value;
    }
    return draft;
  }

  /** Busca contas e tipos que ainda não estão no State. Uma vez por abertura: família sem conta não pode gerar novas buscas sem fim. */
  async function _loadListsOnce() {
    const missing = list => !Array.isArray(list) || list.length === 0;
    if (_loadState !== 'idle' || (!missing(State.accounts) && !missing(State.categories))) return;
    _loadState = 'loading';
    const [accounts, categories] = await Promise.all([
      window.api.accounts.getAll(State.user.id).catch(() => null),
      window.api.categories.getAll(State.user.id).catch(() => null),
    ]);
    if (Array.isArray(accounts)) State.accounts = accounts;
    if (Array.isArray(categories)) State.categories = categories;
    _loadState = Array.isArray(accounts) && Array.isArray(categories) ? 'done' : 'error';
    _render(_readDraft());
  }

  function _noticeHtml(hasAccounts) {
    const notice = (text, button = '') => `<div class="qe-notice" role="alert"><span>${text}</span>${button}</div>`;
    if (_loadState === 'error') {
      return notice('Não deu para carregar suas contas.', '<button type="button" class="btn btn-secondary btn-sm" id="qe-retry">Tentar de novo</button>');
    }
    if (_loadState !== 'done' || hasAccounts) return '';
    return State.user.profile_type > 2 || State.permissions?.allow_accounts === 0
      ? notice('Ainda não há uma conta para anotar. Peça ao responsável da família para cadastrar.')
      : notice('Para anotar, cadastre uma conta primeiro.', '<button type="button" class="btn btn-primary btn-sm" id="qe-new-account">Cadastrar conta</button>');
  }

  function _render(draft = {}) {
    let overlay = _getOverlay();
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'mobile-quick-entry-overlay';
      overlay.className = 'mobile-quick-entry-overlay';
      document.body.appendChild(overlay);
      _overlay = overlay;
    }

    _loadListsOnce();

    const accounts   = (State.accounts || []).filter(a => a.type !== 'credit' && a.is_active !== 0);
    const creditCards = (State.accounts || []).filter(a => a.type === 'credit' && a.is_active !== 0);
    const allAccounts = [...accounts, ...creditCards];

    // Selecionar conta padrão
    let defaultAccountId = _presetAccountId;
    if (!defaultAccountId) {
      const lastUsed = localStorage.getItem('qe_last_account_id');
      defaultAccountId = lastUsed ? parseInt(lastUsed) : (allAccounts[0]?.id || '');
    }

    // Categorias — separar por tipo e ordenar por uso recente
    const cats = (State.categories || []).filter(c => {
      const t = c.type || 'expense';
      return t === _currentType || t === 'both';
    });

    const topCats  = _showAllCats ? cats : cats.slice(0, 7);
    const hasMore = topCats.length < cats.length;

    const catChipsHtml = topCats.map(cat => `
      <div class="qe-cat-chip ${_selectedCatId === cat.id ? 'selected' : ''}"
           data-action="mqe-select-cat" data-cat-id="${H(cat.id)}">
        <span class="qe-cat-emoji">${H(cat.icon || '📌')}</span>
        <span class="qe-cat-name">${H(cat.name || '')}</span>
      </div>
    `).join('');

    const moreCatOption = hasMore
      ? `<div class="qe-cat-chip" id="qe-more-cats">
           <span class="qe-cat-emoji">⋯</span>
           <span class="qe-cat-name">Mais</span>
         </div>`
      : '';

    overlay.innerHTML = `
      <div class="mobile-quick-entry-sheet" id="qe-sheet">
        <div class="quick-entry-handle"></div>

        <div class="quick-entry-header">
          <span class="quick-entry-title">
            ${_currentType === 'expense' ? '💸 O que você gastou?' : '💰 O que entrou?'}
          </span>
          <button class="quick-entry-close" data-action="mqe-close" aria-label="Fechar">✕</button>
        </div>

        <!-- Toggle Tipo + Scanner QR -->
        <div class="quick-entry-type-toggle">
          <button class="type-toggle-btn ${_currentType === 'expense' ? 'active-expense' : ''}"
                  data-action="mqe-switch-type" data-type="expense">
            💸 Gasto
          </button>
          <button class="type-toggle-btn ${_currentType === 'income' ? 'active-income' : ''}"
                  data-action="mqe-switch-type" data-type="income">
            💰 Entrada
          </button>
          <button class="type-toggle-btn"
                  data-action="mqe-open-scanner"
                  title="Ler QR Code de Nota Fiscal">
            📷 Cupom
          </button>
        </div>

        ${_noticeHtml(allAccounts.length > 0)}

        <!-- Display do Valor -->
        <div class="quick-entry-amount-display">
          <div class="qe-amount-label">Valor</div>
          <input
            type="number"
            id="qe-amount-input"
            class="qe-amount-value ${H(_currentType)}"
            inputmode="decimal"
            placeholder="0,00"
            min="0"
            step="0.01"
            style="
              background:transparent;border:none;outline:none;
              width:100%;text-align:center;font-size:36px;
              font-weight:900;letter-spacing:-0.03em;
              color:${_currentType === 'expense' ? '#ef4444' : '#10b981'};
              font-family:inherit;
            "
            data-input-action="mqe-amount"
          />
          <div class="qe-amount-error" id="qe-amount-error" role="alert"></div>
        </div>

        <!-- Grid de Categorias -->
        <div class="quick-entry-cats">
          <div class="qe-cats-label">${_currentType === 'expense' ? 'Tipo de gasto' : 'Tipo de entrada'}</div>
          <div class="qe-cats-grid" id="qe-cats-grid">
            ${catChipsHtml}${moreCatOption}
          </div>
          <p class="qe-cats-note" id="qe-cats-note">Sem tipo, este gasto não entra nos seus limites.</p>
        </div>

        <!-- Detalhes -->
        <div class="quick-entry-details">
          <div class="qe-field-row">
            <div class="qe-field">
              <label for="qe-account">${_currentType === 'expense' ? 'Pagou com' : 'Entrou em'}</label>
              <select id="qe-account">${optionsHtml(allAccounts, defaultAccountId)}</select>
            </div>
            <div class="qe-field" style="flex:0 0 150px;max-width:150px;">
              <label for="qe-date">Data</label>
              <input type="date" id="qe-date" value="${fmt.dateDb(new Date())}" />
            </div>
          </div>
          ${_currentType === 'expense' ? `
          <div class="qe-field-row qe-installments-row">
            <div class="qe-field" style="max-width:130px;">
              <label for="qe-installments">Parcelas</label>
              <select id="qe-installments">
                <option value="1">À vista</option>
                ${Array.from({ length: 23 }, (_, i) => i + 2).map(n => `<option value="${n}">${n}x</option>`).join('')}
              </select>
            </div>
            <div class="qe-installments-hint" id="qe-installments-hint" aria-live="polite"></div>
          </div>` : ''}
          <div class="qe-field">
            <label for="qe-desc">Com o quê? (se quiser)</label>
            <input type="text" id="qe-desc" placeholder="Ex: Supermercado, Aluguel..." autocomplete="off" />
          </div>
        </div>

        <!-- Botão Salvar + Link para Modo Completo -->
        <button
          class="quick-entry-submit"
          id="qe-submit-btn"
          data-action="mqe-submit"></button>
        <button type="button" class="qe-advanced-link" data-action="mqe-open-full">
          Mais opções: agendar, PIX, juros →
        </button>
      </div>
    `;

    // Não usar stopPropagation no sheet: os botões (data-action="mqe-*") são tratados pelo
    // listener delegado em core/router.js, que escuta no document. O fechamento pelo fundo
    // já confere e.target === overlay (_onBackdropClick), então cliques dentro não fecham.

    for (const [id, value] of Object.entries(draft)) {
      const el = document.getElementById(id);
      if (el && value) el.value = value;
    }
    _updateCatNote();
    const retryBtn = document.getElementById('qe-retry');
    if (retryBtn) retryBtn.onclick = () => { _loadState = 'idle'; _loadListsOnce(); };
    const newAccountBtn = document.getElementById('qe-new-account');
    if (newAccountBtn) newAccountBtn.onclick = () => { close(); openAccountModal(); };
    const moreBtn = document.getElementById('qe-more-cats');
    if (moreBtn) moreBtn.onclick = () => {
      _showAllCats = true;
      _render(_readDraft());
    };

    // Parcelas: resumo "3x de R$ X · de nov a jan" e texto do botão Salvar
    ['qe-installments', 'qe-amount-input', 'qe-date', 'qe-account'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', _updateInstallmentsHint);
    });
    _updateInstallmentsHint();
  }

  function _updateCatNote() {
    document.getElementById('qe-cats-note').hidden = _currentType !== 'expense' || !!_selectedCatId;
  }

  /** 'nov/26' */
  const _shortMonthYear = (m, y) => `${fmt.monthName(m).slice(0, 3).toLowerCase()}/${String(y).slice(2)}`;

  const _isCreditCard = (accountId) => (State.accounts || []).some(a => a.id === accountId && a.type === 'credit');

  /** Valor de cada parcela (2 casas). Todas as parcelas têm o mesmo valor (é assim que a conta fixa guarda). */
  function _installmentPlan(total, n) {
    const per = Math.round((total / n) * 100) / 100;
    const sum = Math.round(per * n * 100) / 100;
    return { per, sum };
  }

  function _updateInstallmentsHint() {
    const hint = document.getElementById('qe-installments-hint');
    const btn = document.getElementById('qe-submit-btn');
    const n = parseInt(document.getElementById('qe-installments')?.value || '1', 10);
    const total = parseFloat(document.getElementById('qe-amount-input')?.value || '0') || 0;
    const date = document.getElementById('qe-date')?.value || '';
    const isCard = _isCreditCard(parseInt(document.getElementById('qe-account')?.value || '0', 10));
    if (btn && !btn.disabled) {
      btn.textContent = _currentType !== 'expense' ? '✓ Salvar entrada'
        : n > 1 ? `✓ Salvar compra em ${n}x` : '✓ Salvar gasto';
    }
    if (!hint) return;
    if (n <= 1) {
      hint.textContent = isCard ? 'Vai para a fatura do cartão.' : '';
      return;
    }
    if (!total) { hint.textContent = `Digite o valor total da compra; o app divide em ${n}x.`; return; }
    const { per, sum } = _installmentPlan(total, n);
    const [y, m] = date.split('-').map(Number);
    let range = '';
    if (y && m) {
      const endIdx = (m - 1) + (n - 1);
      range = ` · de ${_shortMonthYear(m, y)} a ${_shortMonthYear(endIdx % 12 + 1, y + Math.floor(endIdx / 12))}`;
    }
    const cents = Math.abs(sum - total) >= 0.005 ? ` (total ${fmt.currency(sum)})` : '';
    hint.textContent = `${n}x de ${fmt.currency(per)}${cents}${range}`;
  }

  function _switchType(type) {
    _currentType   = type;
    _selectedCatId = null;
    _render(_readDraft());
    requestAnimationFrame(() => {
      _getOverlay()?.classList.add('open');
      setTimeout(() => {
        document.getElementById('qe-amount-input')?.focus({ preventScroll: true });
      }, 100);
    });
  }

  function _selectCat(catId) {
    _selectedCatId = _selectedCatId === catId ? null : catId;
    document.querySelectorAll('.qe-cat-chip').forEach(chip => {
      chip.classList.toggle('selected', parseInt(chip.dataset.catId) === _selectedCatId);
    });
    _updateCatNote();
    vibrateDevice(10);
  }

  function _onAmountChange(input) {
    const val = parseFloat(input.value) || 0;
    document.getElementById('qe-amount-error').textContent = '';
    input.style.color = val === 0 ? 'var(--text-muted)' : _currentType === 'expense' ? '#ef4444' : '#10b981';
  }

  function _openFullModal() {
    const draft = _readDraft();
    if (parseInt(draft['qe-installments'], 10) > 1) {
      toast('Para compra em parcelas, salve por aqui mesmo.', 'warning');
      return;
    }
    close();
    setTimeout(() => openAvulsoModal(null, null, null, _currentType, {
      amount: draft['qe-amount-input'], date: draft['qe-date'], description: draft['qe-desc'],
      accountId: draft['qe-account'], categoryId: _selectedCatId,
      isPaid: !_isCreditCard(parseInt(draft['qe-account'], 10)) || _currentType !== 'expense',
    }), 350);
  }

  function _openScanner() {
    close();
    setTimeout(() => openNFCeScannerModal(), 250);
  }

  async function _submit() {
    const amountRaw  = parseFloat(document.getElementById('qe-amount-input')?.value || '0');
    const accountId  = parseInt(document.getElementById('qe-account')?.value || '0');
    const date       = document.getElementById('qe-date')?.value;
    const description = document.getElementById('qe-desc')?.value?.trim() || '';

    if (!amountRaw || amountRaw <= 0) {
      const input = document.getElementById('qe-amount-input');
      if (input) {
        document.getElementById('qe-amount-error').textContent = _currentType === 'expense' ? 'Digite quanto foi.' : 'Digite quanto entrou.';
        input.focus();
      }
      return;
    }

    const btn = document.getElementById('qe-submit-btn');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ Salvando...';
    }

    const installments = _currentType === 'expense'
      ? Math.max(1, parseInt(document.getElementById('qe-installments')?.value || '1', 10) || 1)
      : 1;
    const txDate = date || fmt.dateDb(new Date());

    try {
      // Salvar conta usada para próximo lançamento
      if (accountId) localStorage.setItem('qe_last_account_id', accountId);

      let res;
      if (installments > 1) {
        // Compra parcelada = conta fixa com N meses (mesmo caminho de "+ Conta fixa"):
        // cada parcela cai no seu mês (e na fatura certa, se for cartão) e fica "a pagar".
        const [y, m, d] = txDate.split('-').map(Number);
        const { per } = _installmentPlan(amountRaw, installments);
        const cat = (State.categories || []).find(c => c.id === _selectedCatId);
        res = await window.api.recurring.create({
          user_id:           State.user?.id,
          name:              description || cat?.name || 'Compra parcelada',
          type:              'expense',
          amount:            per,
          category_id:       _selectedCatId || null,
          account_id:        accountId,
          due_day:           d,
          is_priority:       0,
          notes:             `Compra de ${fmt.currency(amountRaw)} em ${installments}x (lançamento rápido)`,
          repeat_months:     installments,
          start_installment: 1,
          competence_offset: 0,
          created_at:        `${fmt.monthDb(y, m)}-01 00:00:00`,
          is_paid:           0,
        });
      } else {
        res = await window.api.transactions.create({
          account_id:  accountId,
          category_id: _selectedCatId || null,
          type:        _currentType,
          amount:      amountRaw,
          date:        txDate,
          description: description || (_currentType === 'expense' ? 'Gasto' : 'Entrada'),
          // Compra no cartão fica para a fatura (é ela que se paga); o resto já saiu da conta.
          is_paid:     _currentType === 'expense' && _isCreditCard(accountId) ? 0 : 1,
          is_avulso:   1,
          user_id:     State.user?.id || 1,
          family_id:   State.family?.id || 1,
        });
      }
      if (res && res.error) throw new Error(res.error);

      vibrateDevice([30, 20, 60]);
      close();
      toast(installments > 1 ? `Compra em ${installments}x registrada! As parcelas aparecem em Contas & Gastos.`
        : _currentType === 'expense' ? 'Gasto registrado!' : 'Entrada registrada!', 'success');

      // Recarregar a tela ativa depois da animação de fechar
      setTimeout(() => {
        if (State.currentPage === 'recurring') renderRecurring();
        else if (State.currentPage === 'accounts') renderAccounts();
        else renderDashboard();
      }, 220);

    } catch (err) {
      console.error('[MobileQuickEntry] Erro ao salvar:', err);
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Tentar de novo';
      }
      toast('Não deu para salvar: ' + (err.message || err), 'error');
    }
  }

  // Exportar API pública
  return { open, close, _selectCat, _switchType, _openFullModal, _openScanner, _submit, _onAmountChange };
})();
