/**
 * src/renderer/features/accounts/import-statement-modal.js
 * Importação de extrato (OFX/CSV): lê o arquivo, mostra o que já estava anotado, deixa revisar e grava.
 */
async function openImportStatementModal(accounts) {
  const debitAccounts = accounts.filter(a => a.type !== 'credit');
  const allCategories = await window.api.categories.getAll(State.user.id);
  let parsedTransactions = [];

  Modal.open('📥 Trazer extrato do banco', `
    <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px; line-height: 1.5;">
      Baixe o extrato no site ou app do banco e escolha o arquivo aqui (termina em .ofx ou .csv). O app anota tudo e avisa o que já estava anotado.
    </div>

    <div class="form-row" style="margin-bottom: 14px;">
      <div class="form-group" style="flex: 1;">
        <label style="font-size: 12px; font-weight: 700;">De qual conta é?</label>
        <select id="import-target-account" style="width: 100%; padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid var(--border); background: var(--bg-surface); color: var(--text-primary);">
          ${optionsHtml(debitAccounts, null, a => `${H(a.name)} (${fmt.currency(a.balance)})`)}
        </select>
      </div>
      <div class="form-group" style="flex: 1;">
        <label style="font-size: 12px; font-weight: 700;">Arquivo do extrato</label>
        <input type="file" id="import-file-input" accept=".ofx,.csv,.txt" style="width: 100%; padding: 6px; font-size: 12px;">
      </div>
    </div>

    <div id="import-preview-container" style="display: none; border: 1px solid var(--border); border-radius: 8px; background: var(--bg-surface); padding: 12px; max-height: 320px; overflow-y: auto; margin-bottom: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <span id="import-count-badge" style="font-weight: 700; color: var(--text-primary); font-size: 12.5px;">0 lançamentos encontrados</span>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-toggle-all-import" style="font-size: 12px;">Marcar ou desmarcar todos</button>
      </div>
      <div id="import-table-wrapper" style="overflow-x: auto;"></div>
    </div>

    <div class="modal-footer" style="padding: 0; border: none; margin-top: 14px; display: flex; justify-content: flex-end; gap: 10px;">
      <button class="btn btn-secondary" id="import-cancel">Cancelar</button>
      <button class="btn btn-primary" id="import-confirm" disabled style="opacity: 0.5;">Trazer lançamentos</button>
    </div>
  `, true);

  const targetSelect = document.getElementById('import-target-account');
  const previewContainer = document.getElementById('import-preview-container');
  const countBadge = document.getElementById('import-count-badge');
  const tableWrapper = document.getElementById('import-table-wrapper');
  const confirmBtn = document.getElementById('import-confirm');

  document.getElementById('import-cancel').onclick = Modal.close;

  document.getElementById('import-file-input').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await loadStatement(reader.result, file.name.toLowerCase().endsWith('.ofx'));
      } catch (err) {
        console.error('Erro ao ler extrato:', err);
        toast('Não deu para ler o arquivo: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  };

  async function loadStatement(content, isOfx) {
    const result = isOfx
      ? await window.api.importer.parseOfx(content)
      : await window.api.importer.parseCsv(content);
    const rawTxs = result?.transactions || [];
    if (rawTxs.length === 0) {
      toast('Não achamos lançamentos neste arquivo.', 'warning');
      return;
    }

    let reconciledList = [];
    try {
      reconciledList = await window.api.accounts.reconcileOfx({
        accountId: parseInt(targetSelect.value) || accounts[0]?.id,
        transactions: rawTxs,
        userId: State.user.id
      });
    } catch (recErr) {
      // Sem a busca do que já foi anotado ainda dá para importar tudo como lançamento novo
      console.warn('Erro ao rodar fuzzy reconciliation:', recErr);
    }

    parsedTransactions = (reconciledList?.length > 0 ? reconciledList : rawTxs).map((t, idx) => ({
      ...t,
      id_temp: idx,
      selected: true,
      action: t.suggested_action || (t.match_candidate ? 'match' : 'create'),
      candidate_id: t.match_candidate?.id || null,
      category_id: (allCategories.find(c => c.name.toLowerCase() === (t.suggestedCategory || '').toLowerCase()) || allCategories[0])?.id || null
    }));

    renderPreviewTable();
    previewContainer.style.display = 'block';
    updateConfirmButton();
  }

  function previewRowHtml(t) {
    const rowBackground = !t.selected ? 'rgba(0,0,0,0.2)' : t.action === 'match' ? 'rgba(16,185,129,0.05)' : 'transparent';
    return `
      <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); background: ${rowBackground}; opacity: ${t.selected ? '1' : '0.5'};">
        <td style="padding: 6px 8px;">
          <input type="checkbox" class="import-chk" data-idx="${t.id_temp}" ${t.selected ? 'checked' : ''}>
        </td>
        <td style="padding: 6px 8px; white-space: nowrap; color: var(--text-muted);">${H(fmt.date(t.date))}</td>
        <td style="padding: 6px 8px; font-weight: 500;">
          <input type="text" class="import-desc-edit" data-idx="${t.id_temp}" value="${H(t.description || '')}" style="background: transparent; border: 1px solid transparent; color: var(--text-primary); width: 100%; font-size: 12px;">
        </td>
        <td style="padding: 6px 8px;">
          ${t.match_candidate ? `
            <select class="import-action-select" data-idx="${t.id_temp}" style="padding: 3px 6px; font-size: 12px; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3); border-radius: 4px; color: #34d399; font-weight: 600;">
              <option value="match" ${t.action === 'match' ? 'selected' : ''}>🟢 Já estava anotado: "${H(t.match_candidate.description)}" (${fmt.currency(t.match_candidate.amount)})</option>
              <option value="create" ${t.action === 'create' ? 'selected' : ''}>🔵 É outro, anotar novo</option>
            </select>
          ` : `
            <span class="badge badge-blue" style="font-size: 12px; padding: 3px 6px; border-radius: 4px; background: rgba(59,130,246,0.12); color: #60a5fa;">➕ Anotar novo</span>
          `}
        </td>
        <td style="padding: 6px 8px;">
          <select class="import-cat-select" data-idx="${t.id_temp}" style="padding: 3px 6px; font-size: 12px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 4px; color: var(--text-primary);">
            ${optionsHtml(allCategories, t.category_id, c => `${H(c.icon)} ${H(c.name)}`)}
          </select>
        </td>
        <td style="padding: 6px 8px; text-align: right; font-weight: 700; color: ${t.type === 'income' ? 'var(--accent-light)' : '#f87171'};">
          ${t.type === 'income' ? '+' : '-'}${fmt.currency(t.amount)}
        </td>
      </tr>`;
  }

  function renderPreviewTable() {
    const matchCount = parsedTransactions.filter(t => t.match_candidate).length;
    countBadge.innerHTML = `
      <span>${parsedTransactions.length} lançamentos encontrados no extrato</span>
      ${matchCount > 0 ? `<span style="background: rgba(16,185,129,0.15); color: #34d399; padding: 2px 8px; border-radius: 10px; font-weight: 700; margin-left: 8px;">✨ ${matchCount} ${matchCount === 1 ? 'já estava anotado' : 'já estavam anotados'}</span>` : ''}
    `;

    tableWrapper.innerHTML = `
      <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border); text-align: left; color: var(--text-muted);">
            <th style="padding: 6px 8px; width: 30px;">✓</th>
            <th style="padding: 6px 8px;">Data</th>
            <th style="padding: 6px 8px;">No extrato</th>
            <th style="padding: 6px 8px;">O que fazer</th>
            <th style="padding: 6px 8px;">Tipo</th>
            <th style="padding: 6px 8px; text-align: right;">Valor</th>
          </tr>
        </thead>
        <tbody>${parsedTransactions.map(previewRowHtml).join('')}</tbody>
      </table>
    `;

    const onFieldChange = (selector, apply) => tableWrapper.querySelectorAll(selector).forEach(el => {
      el.onchange = () => apply(parsedTransactions[parseInt(el.dataset.idx)], el);
    });
    onFieldChange('.import-chk', (t, el) => {
      t.selected = el.checked;
      renderPreviewTable();
      updateConfirmButton();
    });
    onFieldChange('.import-action-select', (t, el) => {
      t.action = el.value;
      renderPreviewTable();
    });
    onFieldChange('.import-desc-edit', (t, el) => { t.description = el.value.trim(); });
    onFieldChange('.import-cat-select', (t, el) => { t.category_id = parseInt(el.value); });
  }

  function updateConfirmButton() {
    const selectedCount = parsedTransactions.filter(t => t.selected).length;
    confirmBtn.disabled = selectedCount === 0;
    confirmBtn.style.opacity = selectedCount === 0 ? '0.5' : '1';
    confirmBtn.textContent = `Trazer ${selectedCount} ${selectedCount === 1 ? 'lançamento' : 'lançamentos'}`;
  }

  document.getElementById('btn-toggle-all-import').onclick = () => {
    const anyUnchecked = parsedTransactions.some(t => !t.selected);
    parsedTransactions.forEach(t => { t.selected = anyUnchecked; });
    renderPreviewTable();
    updateConfirmButton();
  };

  confirmBtn.onclick = async () => {
    const selectedItems = parsedTransactions.filter(t => t.selected);
    if (selectedItems.length === 0) return;

    const accountId = parseInt(targetSelect.value);
    if (!accountId) {
      toast('Escolha de qual conta é o extrato.', 'error');
      return;
    }

    try {
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'Trazendo…';

      const res = await window.api.accounts.executeReconciliation({
        accountId,
        reconciliations: selectedItems.map(item => ({
          fitid: item.fitid,
          date: item.date,
          amount: item.amount,
          type: item.type,
          description: item.description,
          categoryId: item.category_id,
          action: item.action,
          candidateId: item.action === 'match' ? item.candidate_id : null
        })),
        userId: State.user.id
      });

      if (res && res.success) {
        toast(`Pronto! ${selectedItems.length} ${selectedItems.length === 1 ? 'lançamento trazido' : 'lançamentos trazidos'}.`);
        Modal.close();
        renderAccounts();
        renderDashboard();
      } else {
        toast('Não deu para trazer: ' + (res?.error || 'tente de novo'), 'error');
        updateConfirmButton();
      }
    } catch (err) {
      toast('Não deu para trazer: ' + err.message, 'error');
      updateConfirmButton();
    }
  };
}
