/**
 * src/renderer/features/scanner/nfce-confirmation-modal.js
 * Conferência do que foi lido da nota/fatura antes de criar o lançamento.
 */

/** Categoria da família que mais se parece com a sugerida pelo leitor; '' se nenhuma. */
function matchSuggestedCategoryId(suggested, categories) {
  if (!suggested) return '';
  const term = suggested.toLowerCase();
  const housingWords = ['casa', 'contas', 'fixas', 'luz', 'energia', 'habita'];
  const match = categories.find(c => {
    const name = c.name.toLowerCase();
    return name.includes(term) || term.includes(name) || (term === 'moradia' && housingWords.some(w => name.includes(w)));
  });
  return match ? match.id : '';
}

/** Desenha o código PIX como QR na <img>. Devolve false se a biblioteca não carregou ou o código não coube. */
async function drawPixQr(img, pixCode, width) {
  try {
    img.src = await window.QRCode.toDataURL(pixCode, { width, margin: 1 });
    return true;
  } catch (e) { return false; }
}

/** Cartão do topo: descrição, valor e dados fiscais lidos. */
function nfceSummaryHtml(parsedData, { dateVal, amountVal, descVal }) {
  return `
      <div style="background:linear-gradient(135deg,rgba(16,185,129,0.12),rgba(6,182,212,0.06));border:1px solid rgba(16,185,129,0.25);border-radius:var(--radius);padding:14px 16px;text-align:center;position:relative;box-shadow:0 4px 16px rgba(0,0,0,0.15)">
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
          <span style="font-size:20px">🧾</span>
          <span style="font-size:15px;font-weight:800;color:var(--text-primary)" id="nfce-preview-desc">${H(descVal)}</span>
          ${parsedData.docType ? `<span class="badge badge-purple" style="font-size:10px;padding:2px 6px">${H(parsedData.docType)}</span>` : ''}
          ${parsedData.uf ? `<span class="badge badge-blue" style="font-size:10px;padding:2px 6px">${H(parsedData.uf)}</span>` : ''}
        </div>
        <div style="font-size:32px;font-weight:900;color:${amountVal !== '' ? 'var(--accent-light)' : '#fbbf24'};letter-spacing:-0.02em;margin:4px 0" id="nfce-preview-amount-display">
          ${amountVal !== '' ? fmt.currency(amountVal) : 'R$ 0,00'}
        </div>
        <div style="font-size:11.5px;color:var(--text-muted);display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap">
          <span>📅 ${parsedData.dueDate ? 'Vencimento' : 'Data'}: <strong id="nfce-preview-date" style="color:${parsedData.dueDate ? '#60a5fa' : 'inherit'}">${H(fmt.date(dateVal))}</strong></span>
          ${parsedData.competence ? `<span>🗓️ Competência: <strong>${H(parsedData.competence)}</strong></span>` : ''}
          ${parsedData.nNF ? `<span>🔢 Nº: <strong>#${H(parsedData.nNF)}</strong></span>` : ''}
          ${parsedData.cnpj ? `<span>🏢 CNPJ: <strong>${H(parsedData.cnpj)}</strong></span>` : ''}
          ${parsedData.consumerUnit ? `<span>💡 UC: <strong>${H(parsedData.consumerUnit)}</strong></span>` : ''}
        </div>
        ${parsedData.accessKey ? `<div style="margin-top:8px;font-size:10px;color:var(--text-muted);background:rgba(0,0,0,0.25);padding:3px 6px;border-radius:6px;word-break:break-all">🔑 Chave: <code>${H(parsedData.accessKey)}</code></div>` : ''}
      </div>`;
}

/** Com PIX lido: copiar e ver o QR. */
function nfcePixHtml(pixCode) {
  return `
        <div style="background:linear-gradient(135deg,rgba(6,182,212,0.14),rgba(16,185,129,0.08));border:1px solid rgba(6,182,212,0.35);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:6px"><span style="font-size:18px">⚡</span><strong style="font-size:12px;color:#38bdf8">Pagar com PIX (QR Code & Copia e Cola)</strong></div>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-conf-copy-pix" style="font-size:11px;padding:3px 8px">📋 Copiar PIX</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-conf-view-pix" style="font-size:11px;padding:3px 8px;background:#0284c7;border:none">📱 Ver QR Code</button>
            </div>
          </div>
          <code style="font-size:10px;color:var(--text-muted);word-break:break-all;background:rgba(0,0,0,0.25);padding:4px 6px;border-radius:4px;max-height:42px;overflow-y:auto;display:block">${H(pixCode)}</code>
        </div>
        <div id="conf-pix-preview-box" style="display:none;background:rgba(0,0,0,0.3);border-radius:8px;padding:10px;text-align:center">
          <img id="conf-pix-img" style="width:160px;height:160px;background:white;padding:6px;border-radius:8px;margin:0 auto;display:block;box-shadow:0 4px 12px rgba(0,0,0,0.2)">
        </div>`;
}

/** Sem PIX lido: campo para colar um. */
const NFCE_ADD_PIX_HTML = `
        <div style="background:rgba(255,255,255,0.03);border:1px dashed var(--border);border-radius:8px;padding:8px 12px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="font-size:12px;color:var(--text-muted);display:flex;align-items:center;gap:6px"><span>⚡</span> <span>Deseja pagar via PIX?</span></div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-conf-add-pix-prompt" style="font-size:11px;padding:3px 8px"><span>⚡</span> Adicionar PIX</button>
          </div>
          <div id="conf-add-pix-container" style="display:none;margin-top:8px">
            <div style="display:flex;gap:6px">
              <input type="text" id="conf-input-custom-pix" placeholder="Cole o código PIX Copia e Cola (00020126...)..." style="flex:1;font-size:12px;padding:6px 10px;border-radius:6px;border:1px solid var(--border);background:var(--bg-surface);color:var(--text-primary)">
              <button type="button" class="btn btn-primary btn-sm" id="btn-conf-save-custom-pix" style="font-size:11px;background:#0284c7;border:none;font-weight:700">Salvar PIX</button>
            </div>
            <div id="conf-custom-pix-preview" style="display:none;text-align:center;margin-top:8px">
              <img id="conf-custom-pix-img" style="width:150px;height:150px;background:white;padding:6px;border-radius:8px;margin:0 auto;display:block">
            </div>
          </div>
        </div>`;

function openNFCeConfirmationModal(parsedData, accounts, categories) {
  const dateVal = parsedData.date || parsedData.dueDate || fmt.todayUtc();
  const competenceVal = parsedData.competence || dateVal.slice(0, 7);
  const amountVal = parsedData.amount != null ? parsedData.amount : '';
  const descVal = parsedData.description || 'Despesa / Fatura';
  const isPendingBill = Boolean(parsedData.dueDate || parsedData.pixCode || parsedData.boletoCode || parsedData.model === '66');

  const field = (label, controlHtml) => `<div class="form-group" style="margin:0"><label style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--text-muted)">${label}</label>${controlHtml}</div>`;
  const expenseCategoriesHtml = optionsHtml(
    categories.filter(c => c.type === 'expense' || c.type === 'both'),
    matchSuggestedCategoryId(parsedData.suggestedCategory, categories),
    c => `${H(c.icon)} ${H(c.name)}`
  );

  Modal.open('📋 Conferência da Nota Fiscal / Fatura', `
    <div class="nfce-confirm-container" style="display:flex;flex-direction:column;gap:14px">
      ${nfceSummaryHtml(parsedData, { dateVal, amountVal, descVal })}

      ${parsedData.pixCode ? nfcePixHtml(parsedData.pixCode) : NFCE_ADD_PIX_HTML}

      ${parsedData.boletoCode ? `
        <div style="background:rgba(255,255,255,0.04);border:1px solid var(--border);border-radius:8px;padding:8px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:6px"><span style="font-size:16px">📄</span><code style="font-size:10.5px;color:var(--text-muted);word-break:break-all">${H(parsedData.boletoCode)}</code></div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-conf-copy-barcode" style="font-size:11px;padding:3px 8px">📋 Copiar Código</button>
        </div>
      ` : ''}

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        ${field('Descrição', `<input type="text" id="nfce-conf-desc" value="${H(descVal)}" style="font-size:12.5px;font-weight:600">`)}
        ${field('Valor (R$)', `<input type="number" step="0.01" min="0" id="nfce-conf-amount" placeholder="0,00" value="${H(amountVal)}" style="font-size:12.5px;font-weight:700;color:var(--accent-light)">`)}
        ${field('Conta / Cartão', `<select id="nfce-conf-account" style="font-size:12.5px">${optionsHtml(accounts)}</select>`)}
        ${field('Categoria', `<select id="nfce-conf-category" style="font-size:12.5px"><option value="">Sem categoria</option>${expenseCategoriesHtml}</select>`)}
        ${field(parsedData.dueDate ? 'Vencimento' : 'Data', `<input type="date" id="nfce-conf-date" value="${H(dateVal)}" style="font-size:12.5px">`)}
        ${field('Competência', `<input type="month" id="nfce-conf-competence" value="${H(competenceVal)}" style="font-size:12.5px">`)}
      </div>
      <div class="form-group" style="margin:2px 0 0 0">
        <label style="font-size:12px;display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="nfce-conf-paid" ${isPendingBill ? '' : 'checked'}> Já foi pago / debitado da conta</label>
      </div>

      <div style="padding-top:14px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <button type="button" class="btn btn-secondary" id="nfce-conf-btn-reject" style="color:#f87171;border-color:rgba(239,68,68,0.35);background:rgba(239,68,68,0.06);font-weight:600;padding:8px 16px;border-radius:8px;display:flex;align-items:center;gap:6px"><span>✕</span> Não Aceitar</button>
        <div style="display:flex;gap:8px">
          <button type="button" class="btn btn-secondary" id="nfce-conf-btn-more-options" style="font-weight:600;padding:8px 14px;border-radius:8px;display:flex;align-items:center;gap:6px" title="Abrir no formulário completo com todas as opções"><span>✏️</span> Mais Opções</button>
          <button type="button" class="btn btn-primary" id="nfce-conf-btn-accept" style="font-weight:700;padding:8px 20px;border-radius:8px;display:flex;align-items:center;gap:6px;background:linear-gradient(135deg,#10b981,#059669);border:none;box-shadow:0 4px 14px rgba(16,185,129,0.3)"><span>✓</span> Aceitar e Criar Lançamento</button>
        </div>
      </div>
    </div>
  `);

  const el = (id) => document.getElementById(id);
  const amountInput = el('nfce-conf-amount'), descInput = el('nfce-conf-desc'), dateInput = el('nfce-conf-date');
  const accountSelect = el('nfce-conf-account'), categorySelect = el('nfce-conf-category'), competenceInput = el('nfce-conf-competence');

  // Cartão do topo acompanha o que é digitado
  const previewAmount = el('nfce-preview-amount-display'), previewDesc = el('nfce-preview-desc'), previewDate = el('nfce-preview-date');
  amountInput.oninput = () => {
    const val = parseFloat(amountInput.value);
    previewAmount.innerText = val > 0 ? fmt.currency(val) : 'R$ 0,00';
    previewAmount.style.color = val > 0 ? 'var(--accent-light)' : '#fbbf24';
  };
  if (amountVal === '' || amountVal === 0) setTimeout(() => amountInput.focus(), 100);
  descInput.oninput = () => { previewDesc.innerText = descInput.value.trim() || 'Despesa / Fatura'; };
  dateInput.onchange = () => {
    if (!dateInput.value) return;
    previewDate.innerText = fmt.date(dateInput.value);
    if (!parsedData.competence) competenceInput.value = dateInput.value.slice(0, 7);
  };

  const copyCode = (code, message) => { navigator.clipboard?.writeText?.(code); toast(message, 'success'); };

  if (parsedData.pixCode) {
    el('btn-conf-copy-pix').onclick = () => copyCode(parsedData.pixCode, '📋 Código PIX copiado!');
    const viewPixBtn = el('btn-conf-view-pix'), pixBox = el('conf-pix-preview-box'), pixImg = el('conf-pix-img');
    viewPixBtn.onclick = () => {
      const show = pixBox.style.display === 'none';
      pixBox.style.display = show ? 'block' : 'none';
      viewPixBtn.innerHTML = show ? '<span>📱</span> Ocultar QR' : '<span>📱</span> Ver QR Code';
      if (show) drawPixQr(pixImg, parsedData.pixCode, 320);
    };
  } else {
    const addPixContainer = el('conf-add-pix-container'), customPixInput = el('conf-input-custom-pix');
    const customPixPreview = el('conf-custom-pix-preview'), customPixImg = el('conf-custom-pix-img');
    el('btn-conf-add-pix-prompt').onclick = () => {
      const show = addPixContainer.style.display === 'none';
      addPixContainer.style.display = show ? 'block' : 'none';
      if (show) customPixInput.focus();
    };
    el('btn-conf-save-custom-pix').onclick = async () => {
      const val = customPixInput.value.trim();
      if (!val) { toast('Informe o código ou chave PIX.', 'warning'); return; }
      parsedData.pixCode = val;
      parsedData.isPix = true;
      if (await drawPixQr(customPixImg, val, 300)) customPixPreview.style.display = 'block';
      toast('✅ Código PIX associado!', 'success');
    };
  }

  if (parsedData.boletoCode) {
    el('btn-conf-copy-barcode').onclick = () => copyCode(parsedData.boletoCode, '📋 Código de Barras copiado!');
  }

  el('nfce-conf-btn-reject').onclick = () => { Modal.close(); toast('Leitura da nota fiscal descartada.', 'info'); };

  el('nfce-conf-btn-more-options').onclick = () => {
    const updatedPrefill = {
      ...parsedData, description: descInput.value.trim(), amount: parseFloat(amountInput.value) || null,
      date: dateInput.value, competence: competenceInput.value,
      suggestedCategory: categories.find(c => String(c.id) === categorySelect.value)?.name || parsedData.suggestedCategory
    };
    Modal.close();
    openAvulsoModal(accounts, categories, null, 'expense', updatedPrefill);
  };

  el('nfce-conf-btn-accept').onclick = async () => {
    try {
      const amount = parseFloat(amountInput.value);
      const date = dateInput.value;
      const account_id = parseInt(accountSelect.value);

      if (!amount || amount <= 0) { toast('Informe o valor da despesa/fatura.', 'error'); amountInput.focus(); return; }
      if (!date) { toast('Informe a data de vencimento/pagamento.', 'error'); return; }
      if (!account_id) { toast('Selecione a conta pagadora.', 'error'); return; }

      const res = await window.api.transactions.create({
        user_id: State.user.id, account_id, category_id: parseInt(categorySelect.value) || null, recurring_item_id: null,
        type: 'expense', amount, description: descInput.value.trim() || 'Fatura / Nota Fiscal',
        date, is_paid: el('nfce-conf-paid').checked ? 1 : 0, is_avulso: 1,
        notes: parsedData.notes || (parsedData.accessKey ? `Chave: ${parsedData.accessKey}` : null),
        pix_code: parsedData.pixCode || null,
        credit_product: 'normal', due_date: parsedData.dueDate || null,
        competence_date: competenceInput.value ? `${competenceInput.value}-01` : null
      });
      if (res && res.error) { toast(res.error, 'error'); return; }

      Modal.close();
      toast(`✅ Lançamento de ${fmt.currency(amount)} criado com sucesso!`, 'success');
      if (State.currentPage === 'recurring') renderRecurring();
      if (State.currentPage === 'dashboard' || !State.currentPage) renderDashboard();
    } catch (err) { toast('Erro ao criar lançamento: ' + err.message, 'error'); }
  };
}
