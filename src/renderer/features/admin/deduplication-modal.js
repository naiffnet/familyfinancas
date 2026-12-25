/**
 * src/renderer/features/admin/deduplication-modal.js
 * Central de Conciliação & Anti-Duplicidade: pares suspeitos (mesclar ou manter) e histórico.
 */

const _dedupTabHtml = (id, label, count, active) => `
  <button type="button" class="dedup-tab-btn ${active ? 'active' : ''}" id="dedup-tab-${id}">
    <span>${label}</span>
    <span class="badge" style="font-size: 11px; padding: 2px 7px; background: rgba(0,0,0,0.2);">${count}</span>
  </button>`;

const _dedupEmptyHtml = (icon, title, titleColor, text) => `
  <div style="text-align: center; padding: 36px 10px; background: rgba(255,255,255,0.01); border-radius: 8px; border: 1px dashed var(--border);">
    <div style="font-size: 40px; margin-bottom: 8px;">${icon}</div>
    <div style="font-size: 15px; font-weight: 700; color: ${titleColor};">${title}</div>
    <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">${text}</div>
  </div>`;

const _dedupTxHtml = (tx, letter) => `
  <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 8px; padding: 10px;">
    <div style="font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
      <span>Lançamento ${letter}</span>
      <span class="badge" style="font-size: 9px; padding: 1px 5px;">${tx.is_paid ? '✅ Pago' : '⏳ Pendente'}</span>
    </div>
    <div style="font-size: 13px; font-weight: 700; color: var(--text-primary); margin-bottom: 2px;">${H(tx.description || 'Sem descrição')}</div>
    <div style="font-size: 14px; font-weight: 800; color: ${tx.type === 'expense' ? '#f87171' : 'var(--accent-light)'}; margin-bottom: 6px;">
      ${fmt.currency(tx.amount)}
    </div>
    <div style="font-size: 11px; color: var(--text-muted);">📅 Data: <strong>${H(fmt.date(tx.date))}</strong></div>
    <div style="font-size: 11px; color: var(--text-muted);">👤 Autor: <strong>${H(tx.user_name || 'Usuário')}</strong></div>
    <div style="font-size: 11px; color: var(--text-muted);">🏦 Conta: <strong>${H(tx.account_name || 'Não informada')}</strong></div>
  </div>`;

/** Faixas de certeza: 'exact' (95+), 'high' (80–94) e 'medium' (abaixo de 80). */
const _dedupLevel = score => score >= 95 ? 'exact' : score >= 80 ? 'high' : 'medium';
const _DEDUP_LEVEL_LABELS = { exact: '🟢 Altíssima Certeza', high: '🟡 Provável', medium: '🔵 Suspeito' };

function _dedupPairHtml(dup, idx) {
  const { tx1, tx2 } = dup;
  const level = _dedupLevel(dup.score);
  const pairIds = `data-primary-id="${H(tx1.id)}" data-dup-id="${H(tx2.id)}"`;
  return `
    <div class="card dedup-pair-card" style="border: 1px solid var(--border); background: var(--bg-surface); padding: 14px; border-radius: var(--radius-sm);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px dashed var(--border); padding-bottom: 8px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <input type="checkbox" class="chk-dup-pair" data-pair-idx="${idx}" ${pairIds} style="width: 16px; height: 16px; cursor: pointer;">
          <span class="badge dedup-badge-${level}" style="font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 12px;">
            ${_DEDUP_LEVEL_LABELS[level]} (${H(dup.score)}%)
          </span>
        </div>
        <span style="font-size: 11px; color: var(--text-muted); font-weight: 700;">Par #${idx + 1}</span>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
        ${_dedupTxHtml(tx1, 'A')}
        ${_dedupTxHtml(tx2, 'B')}
      </div>

      <div style="display: flex; gap: 8px; justify-content: flex-end;">
        <button type="button" class="btn btn-secondary btn-sm btn-dismiss-dup" ${pairIds}>
          ➕ Manter Ambos (Gastos Separados)
        </button>
        <button type="button" class="btn btn-primary btn-sm btn-merge-dup" ${pairIds}>
          🔗 Mesclar em 1 Lançamento
        </button>
      </div>
    </div>`;
}

function _dedupHistoryRowHtml(h) {
  const isMerged = h.status === 'merged';
  return `
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-radius: 8px; background: var(--bg-surface); border: 1px solid var(--border); gap: 12px;">
      <div>
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
          <span class="badge" style="font-size: 10px; font-weight: 700; background: ${isMerged ? 'rgba(16, 185, 129, 0.15)' : 'rgba(100, 116, 139, 0.15)'}; color: ${isMerged ? '#10b981' : 'var(--text-muted)'}; border: 1px solid ${isMerged ? '#10b98144' : 'var(--border)'}">
            ${isMerged ? '🔗 Mesclado' : '➕ Mantido Separado'}
          </span>
          <span style="font-size: 11px; color: var(--text-muted);">${H(fmt.time(h.updated_at))} • ${H(fmt.date(h.updated_at))}</span>
        </div>
        <div style="font-size: 12px; color: var(--text-primary); line-height: 1.4;">
          <strong>${H(h.tx1_desc || 'Lançamento A')}</strong> (${fmt.currency(h.tx1_amount)})
          &nbsp;↔&nbsp;
          <strong>${H(h.tx2_desc || 'Lançamento B')}</strong> (${fmt.currency(h.tx2_amount)})
        </div>
      </div>
    </div>`;
}

async function openDeduplicationModal() {
  const familyId = State.user.family_id || State.user.familyId || 1;
  const users = await window.api.auth.getUsers().catch(() => []);
  const accounts = await window.api.accounts.getAll(State.user.id).catch(() => []);

  let duplicates = [];
  let history = [];
  let activeTab = 'pending'; // 'pending' ou 'history'
  let filterUser = 'all';
  let filterConfidence = 'all';
  let filterAccount = 'all';

  async function reload() {
    const dups = await window.api.sync.findDuplicates({ familyId, daysWindow: 90, minScore: 65 });
    const hist = await window.api.sync.getHistory({ familyId, limit: 50 });
    duplicates = dups || [];
    history = hist || [];
    render();
  }

  function matchesFilters({ score, tx1, tx2 }) {
    const eitherHas = (field, value) => value === 'all' || [tx1[field], tx2[field]].includes(parseInt(value, 10));
    return (filterConfidence === 'all' || filterConfidence === _dedupLevel(score))
      && eitherHas('user_id', filterUser)
      && eitherHas('account_id', filterAccount);
  }

  function pendingTabHtml() {
    const filtered = duplicates.filter(matchesFilters);
    const exactCount = duplicates.filter(d => _dedupLevel(d.score) === 'exact').length;
    return `
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; background: var(--bg-surface); padding: 10px 14px; border-radius: 8px; border: 1px solid var(--border);">
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <select id="filter-dedup-user" class="dedup-filter-select">
            <option value="all">👥 Todos os Membros</option>
            ${optionsHtml(users, filterUser)}
          </select>

          <select id="filter-dedup-confidence" class="dedup-filter-select">
            <option value="all" ${filterConfidence === 'all' ? 'selected' : ''}>🎯 Todos os Níveis</option>
            <option value="exact" ${filterConfidence === 'exact' ? 'selected' : ''}>🟢 Altíssima Certeza (95-100%)</option>
            <option value="high" ${filterConfidence === 'high' ? 'selected' : ''}>🟡 Provável (80-94%)</option>
            <option value="medium" ${filterConfidence === 'medium' ? 'selected' : ''}>🔵 Suspeito (65-79%)</option>
          </select>

          <select id="filter-dedup-account" class="dedup-filter-select">
            <option value="all">🏦 Todas as Contas</option>
            ${optionsHtml(accounts, filterAccount)}
          </select>
        </div>

        <div style="display: flex; gap: 8px;">
          ${exactCount > 0 ? `
            <button type="button" class="btn btn-sm" id="btn-batch-exact-merge" style="background: #10b981; color: #000; font-weight: 700; border-color: #10b981; padding: 6px 12px;">
              ⚡ Mesclar Certezas (${exactCount})
            </button>
          ` : ''}
          <button type="button" class="btn btn-sm btn-primary" id="btn-batch-selected-merge" style="padding: 6px 12px;" disabled>
            🔗 Mesclar Selecionados (<span id="selected-dup-count">0</span>)
          </button>
        </div>
      </div>

      ${filtered.length === 0
        ? _dedupEmptyHtml('✨', 'Nenhuma Duplicidade Pendente!', 'var(--accent-light)', duplicates.length > 0
          ? 'Nenhum lançamento corresponde aos filtros selecionados acima.'
          : 'Todos os lançamentos do grupo familiar estão devidamente conciliados.')
        : `<div style="display: flex; flex-direction: column; gap: 12px; max-height: 480px; overflow-y: auto; padding-right: 4px;">
            ${filtered.map(_dedupPairHtml).join('')}
          </div>`}`;
  }

  function historyTabHtml() {
    if (history.length === 0) {
      return _dedupEmptyHtml('📜', 'Nenhum Histórico de Conciliação', 'var(--text-secondary)',
        'As ações de mesclagem e descarte de duplicatas realizadas pela família ficarão registradas aqui para auditoria.');
    }
    return `
      <div style="display: flex; flex-direction: column; gap: 10px; max-height: 480px; overflow-y: auto; padding-right: 4px;">
        ${history.map(_dedupHistoryRowHtml).join('')}
      </div>`;
  }

  function render() {
    Modal.open('🛡️ Central de Conciliação & Anti-Duplicidade', `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="display: flex; gap: 8px; border-bottom: 1px solid var(--border); padding-bottom: 10px;">
          ${_dedupTabHtml('pending', '🔍 Lançamentos Suspeitos', duplicates.length, activeTab === 'pending')}
          ${_dedupTabHtml('history', '📜 Histórico de Conciliações', history.length, activeTab === 'history')}
        </div>
        ${activeTab === 'pending' ? pendingTabHtml() : historyTabHtml()}
      </div>`, true);
    bindEvents();
  }

  /** Depois de mesclar: recarrega a central e a tela que ficou atrás dela. */
  async function afterMerge(message) {
    toast(message);
    await reload();
    if (State.currentPage === 'dashboard') renderDashboard();
    else if (State.currentPage === 'recurring') renderRecurring();
  }

  async function mergeBatch(btn, pairs, successMessage, errorMessage) {
    if (pairs.length === 0) return;
    btn.disabled = true;
    btn.textContent = 'Mesclando...';
    const res = await window.api.sync.mergeBatch({ pairs, userId: State.user.id });
    if (res && res.success) {
      await afterMerge(successMessage(res.mergedCount));
    } else {
      toast(errorMessage, 'error');
      btn.disabled = false;
    }
  }

  function bindEvents() {
    const modalEl = document.getElementById('modal-content');
    if (!modalEl) return;

    for (const tab of ['pending', 'history']) {
      modalEl.querySelector(`#dedup-tab-${tab}`).onclick = () => { activeTab = tab; render(); };
    }
    if (activeTab !== 'pending') return;

    const onFilter = (id, apply) => {
      const select = modalEl.querySelector(id);
      select.onchange = () => { apply(select.value); render(); };
    };
    onFilter('#filter-dedup-user', v => { filterUser = v; });
    onFilter('#filter-dedup-confidence', v => { filterConfidence = v; });
    onFilter('#filter-dedup-account', v => { filterAccount = v; });

    const pairOf = el => ({ primaryTxId: parseInt(el.dataset.primaryId), duplicateTxId: parseInt(el.dataset.dupId) });
    const checkboxes = Array.from(modalEl.querySelectorAll('.chk-dup-pair'));
    const selectedPairs = () => checkboxes.filter(c => c.checked).map(pairOf);

    const mergeSelectedBtn = modalEl.querySelector('#btn-batch-selected-merge');
    const selectedCount = modalEl.querySelector('#selected-dup-count');
    checkboxes.forEach(chk => {
      chk.onchange = () => {
        const count = selectedPairs().length;
        selectedCount.textContent = count;
        mergeSelectedBtn.disabled = count === 0;
      };
    });
    mergeSelectedBtn.onclick = () => mergeBatch(mergeSelectedBtn, selectedPairs(),
      n => `🔗 ${n} pares mesclados com sucesso!`, 'Erro ao mesclar selecionados');

    // Ignora os filtros da tela: vale para todos os pares com 95% ou mais
    const mergeExactBtn = modalEl.querySelector('#btn-batch-exact-merge');
    if (mergeExactBtn) {
      const exactPairs = duplicates.filter(d => _dedupLevel(d.score) === 'exact')
        .map(d => ({ primaryTxId: d.tx1.id, duplicateTxId: d.tx2.id }));
      mergeExactBtn.onclick = () => mergeBatch(mergeExactBtn, exactPairs,
        n => `⚡ ${n} pares com 100% de certeza mesclados com sucesso!`, 'Erro ao mesclar em lote');
    }

    modalEl.querySelectorAll('.btn-merge-dup').forEach(btn => {
      btn.onclick = async () => {
        btn.disabled = true;
        btn.textContent = 'Mesclando...';
        const res = await window.api.sync.mergeTransactions({ ...pairOf(btn), userId: State.user.id });
        if (res && res.success) {
          await afterMerge('Lançamentos mesclados com sucesso!');
        } else {
          toast(res?.error || 'Erro ao mesclar lançamentos', 'error');
          btn.disabled = false;
          btn.textContent = '🔗 Mesclar em 1 Lançamento';
        }
      };
    });

    modalEl.querySelectorAll('.btn-dismiss-dup').forEach(btn => {
      btn.onclick = async () => {
        btn.disabled = true;
        await window.api.sync.dismissDuplicate(pairOf(btn));
        toast('Lançamentos mantidos como despesas separadas.');
        await reload();
      };
    });
  }

  await reload();
}
