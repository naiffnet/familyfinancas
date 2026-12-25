/**
 * src/renderer/ui/shared-helpers.js
 * Trechos que se repetiam em várias telas: opções de <select>, seletor de cor/ícone,
 * permissão de edição e detecção de PIX. Só entra aqui o que tiver 3 usos ou mais.
 */

/**
 * <option> de cada item, com value = item.id. `labelOf` devolve HTML: quem chama escapa com H().
 * Compara ids como texto porque o valor atual costuma vir de um <select>.
 */
function optionsHtml(items, selectedId, labelOf = item => H(item.name)) {
  return items.map(item =>
    `<option value="${H(item.id)}" ${String(item.id) === String(selectedId) ? 'selected' : ''}>${labelOf(item)}</option>`
  ).join('');
}

/** Bolinhas de cor para dentro de um .color-picker. */
function colorSwatchesHtml(selectedColor) {
  return COLORS.map(c => `<div class="color-swatch ${selectedColor === c ? 'selected' : ''}" style="background:${c}" data-color="${c}"></div>`).join('');
}

/** Seleção única em .icon-picker/.color-picker já montado na tela; `onPick` recebe o ícone ou a cor. */
function bindPicker(pickerId, onPick) {
  const options = document.querySelectorAll(`#${pickerId} .icon-btn, #${pickerId} .color-swatch`);
  options.forEach(el => {
    el.onclick = () => {
      options.forEach(o => o.classList.remove('selected'));
      el.classList.add('selected');
      onPick(el.dataset.icon || el.dataset.color);
    };
  });
}

/** Bloco "Mais opções": o que só alguns precisam fica recolhido, mas continua no formulário e é gravado. */
function moreOptionsHtml(inner, open = false) {
  return `<details class="more-options" ${open ? 'open' : ''}><summary>Mais opções</summary>${inner}</details>`;
}

/** Campos de juros e multa por atraso de um lançamento ou conta fixa (`row` pode faltar). */
function lateFeesFieldsHtml(prefix, row) {
  const type = row?.interest_type || 'daily';
  const types = [['daily', '% por dia'], ['monthly', '% por mês'], ['yearly', '% por ano'], ['installment', 'Fixo por parcela'], ['contract', 'Fixo no contrato']];
  return `
    <div class="more-options-title">Juros e multa por atraso</div>
    <p class="more-options-hint">Está escrito no boleto ou no contrato. Serve para o app mostrar quanto a conta custa se atrasar.</p>
    <div class="form-row">
      <div class="form-group">
        <label for="${prefix}-interest-rate">Juros (%)</label>
        <input type="number" step="0.001" min="0" id="${prefix}-interest-rate" placeholder="Ex: 1" value="${H(row?.interest_rate || '')}">
      </div>
      <div class="form-group">
        <label for="${prefix}-interest-type">Esse juro é</label>
        <select id="${prefix}-interest-type">
          ${types.map(([value, text]) => `<option value="${value}" ${type === value ? 'selected' : ''}>${text}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label for="${prefix}-penalty-fixed-rate">Multa (%)</label>
        <input type="number" step="0.01" min="0" id="${prefix}-penalty-fixed-rate" placeholder="Ex: 2" value="${H(row?.penalty_fixed_rate || '')}">
      </div>
    </div>`;
}

/** Contas e contas fixas: só o dono ou quem pode editar tudo. O servidor valida de novo. */
function canEditOwned(row) {
  return State.permissions.can_edit_all === 1 || row.user_id === State.user.id;
}

/** Lançamentos: além da regra acima, perfis 1 e 2 e itens sem dono. O servidor valida de novo. */
function canEditEntry(row) {
  return State.user?.profile_type === 1 || State.user?.profile_type === 2
    || State.permissions?.can_edit_all === 1 || !row.user_id || row.user_id === State.user.id;
}

/** O lançamento tem PIX copia e cola, no campo próprio ou colado nas observações? */
function hasPixCode(row) {
  return !!row && !!(row.pix_code || (row.notes && String(row.notes).includes('000201')));
}
