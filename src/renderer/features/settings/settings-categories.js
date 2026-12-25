/**
 * src/renderer/features/settings/settings-categories.js
 * Aba "Categorias" e o modal de criar/editar categoria.
 */
function renderSettingsCategoriesTab(bodyEl, { categories }) {
  // Categorias padrão são globais (todas as famílias): só o admin do sistema pode editá-las.
  const canEditDefaults = isSystemAdmin();

  const row = c => `
    <div class="settings-item">
      <span style="font-size:20px">${H(c.icon)}</span>
      <div style="width:10px;height:10px;border-radius:50%;background:${H(c.color)};flex-shrink:0"></div>
      <div class="settings-item-info">
        <div class="settings-item-name">${H(c.name)} ${c.is_default ? '<span style="font-size:10px;color:var(--text-muted);margin-left:6px;opacity:0.7;">(do app)</span>' : ''}</div>
      </div>
      <div class="settings-item-actions" style="display: flex; align-items: center; gap: 6px;">
        ${(!c.is_default || canEditDefaults) ? `<button class="btn btn-secondary btn-sm cat-edit" data-id="${H(c.id)}">✏️</button>` : ''}
        ${!c.is_default ? `<button class="btn btn-danger btn-sm cat-delete" data-id="${H(c.id)}">🗑</button>` : `<span title="Categoria que já vem no app (não dá para excluir)" style="font-size:14px;opacity:0.5;margin: 0 8px; cursor: help;">🔒</span>`}
      </div>
    </div>`;

  const column = (type, icon, title, emptyText) => `
    <div class="category-column">
      <div style="font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 16px;">${icon}</span> ${title}
      </div>
      <div class="settings-list">
        ${categories.filter(c => c.type === type || c.type === 'both').map(row).join('')
          || `<div style="color:var(--text-muted);font-size:13px;padding:16px;background:var(--bg-surface);border:1px dashed var(--border);border-radius:var(--radius-sm);text-align:center">${emptyText}</div>`}
      </div>
    </div>`;

  bodyEl.innerHTML = `
    <div class="settings-tab-header">
      <div>
        <h3>Categorias</h3>
        <p>Os nomes que separam os gastos e as entradas (Mercado, Luz, Salário...). Ajudam a ver para onde vai o dinheiro.</p>
      </div>
      <button class="btn btn-primary btn-sm" id="btn-add-category">+ Nova categoria</button>
    </div>

    <div style="position:relative;margin-bottom:16px;">
      <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:13px;color:var(--text-muted);pointer-events:none;">🔍</span>
      <input type="text" id="settings-cat-search" aria-label="Procurar categoria" placeholder="Procurar categoria..." style="padding-left:34px;">
    </div>

    <div class="categories-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px;">
      ${column('expense', '💸', 'Gastos', 'Nenhuma categoria de gasto')}
      ${column('income', '💰', 'Entradas', 'Nenhuma categoria de entrada')}
    </div>
  `;

  const categoryOf = btn => categories.find(c => c.id === parseInt(btn.dataset.id));

  document.getElementById('btn-add-category').onclick = () => openCategoryModal();

  const catSearch = document.getElementById('settings-cat-search');
  catSearch.oninput = () => {
    const q = catSearch.value.trim().toLowerCase();
    bodyEl.querySelectorAll('.categories-grid .settings-item').forEach(item => {
      const name = item.querySelector('.settings-item-name').textContent.toLowerCase();
      item.style.display = name.includes(q) ? '' : 'none';
    });
  };

  bodyEl.querySelectorAll('.cat-delete').forEach(btn => {
    btn.onclick = async () => {
      const cat = categoryOf(btn);
      if (await Modal.confirm(`Excluir a categoria "${cat.name || ''}"? Os lançamentos dela ficam sem categoria.`)) {
        await window.api.categories.delete(cat.id);
        toast('Categoria excluída');
        openSettingsModal('categories');
      }
    };
  });
  bodyEl.querySelectorAll('.cat-edit').forEach(btn => {
    btn.onclick = () => openCategoryModal(categoryOf(btn));
  });
}

function openCategoryModal(editCategory = null) {
  let { icon, color } = editCategory || { icon: '📋', color: COLORS[0] };
  const type = editCategory ? editCategory.type : 'expense';

  Modal.open(editCategory ? 'Editar Categoria' : 'Nova Categoria', `
    <div class="form-group"><label>Nome</label><input type="text" id="cat-name" placeholder="Nome da categoria" value="${H(editCategory?.name)}"></div>
    <div class="form-group"><label>Tipo</label><select id="cat-type">
      <option value="expense" ${type === 'expense' ? 'selected' : ''}>Despesa</option>
      <option value="income" ${type === 'income' ? 'selected' : ''}>Receita</option>
    </select></div>
    <div class="form-group"><label>Ícone</label><div class="icon-picker" id="cat-icon-picker">${[...ICONS_EXPENSE, ...ICONS_INCOME].map(i => `<button class="icon-btn ${i === icon ? 'selected' : ''}" data-icon="${i}">${i}</button>`).join('')}</div></div>
    <div class="form-group"><label>Cor</label><div class="color-picker" id="cat-color-picker">${colorSwatchesHtml(color)}</div></div>
    <div class="modal-footer" style="padding:0;border:none;margin-top:4px">
      <button class="btn btn-secondary" id="cat-cancel">Cancelar</button>
      <button class="btn btn-primary" id="cat-save">${editCategory ? 'Salvar' : 'Criar'}</button>
    </div>`);

  bindPicker('cat-icon-picker', v => { icon = v; });
  bindPicker('cat-color-picker', v => { color = v; });
  document.getElementById('cat-cancel').onclick = Modal.close;
  document.getElementById('cat-save').onclick = async () => {
    const name = document.getElementById('cat-name').value.trim();
    if (!name) { toast('Informe o nome', 'error'); return; }

    const data = { name, type: document.getElementById('cat-type').value, color, icon };
    const res = editCategory
      ? await window.api.categories.update({ id: editCategory.id, ...data })
      : await window.api.categories.create({ user_id: State.user.id, ...data });
    if (res && res.error) {
      toast(`Erro ao ${editCategory ? 'atualizar' : 'criar'} categoria: ${res.error}`, 'error');
      return;
    }
    toast(editCategory ? 'Categoria atualizada' : 'Categoria criada');
    Modal.close(); renderSettings();
  };
}
