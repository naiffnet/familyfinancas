/**
 * src/database/accounts/db-categories.js
 * Categorias: leitura por perfil, cadastro e limpeza de duplicadas.
 */
const { getViewerScope, hidePrivateSql } = require('../helpers/queries');

module.exports = (Base) => class extends Base {
  getCategories(userId) {
    if (typeof userId === 'object' && userId !== null) {
      userId = userId.userId || userId.id;
    }
    const scope = getViewerScope(this, userId || 1, { ownIfNoFamily: true });
    const visible = hidePrivateSql('c', scope.userId);
    if (scope.kind === 'all') {
      return this.db.prepare(`SELECT c.* FROM categories c WHERE 1 = 1${visible} ORDER BY c.type, c.name`).all();
    }

    // Categorias padrão (user_id NULL) aparecem para todos
    const isFamily = scope.kind === 'family';
    return this.db.prepare(`
      SELECT c.* FROM categories c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE (c.user_id IS NULL OR ${isFamily ? 'u.family_id' : 'c.user_id'} = ?)${visible}
      ORDER BY c.type, c.name
    `).all(isFamily ? scope.familyId : scope.userId);
  }

  createCategory(data) {
    const existing = this.db.prepare(`
      SELECT id FROM categories
      WHERE lower(trim(name)) = lower(trim(?))
      AND (type = ? OR type = 'both' OR ? = 'both')
      AND (user_id = ? OR user_id IS NULL)
    `).get(data.name, data.type, data.type, data.user_id);
    if (existing) {
      return { success: false, error: `Já existe uma categoria com o nome "${data.name}".` };
    }
    const r = this.db.prepare(`
      INSERT INTO categories (user_id, name, type, color, icon, budget_group)
      VALUES (@user_id, @name, @type, @color, @icon, @budget_group)
    `).run({ budget_group: 'essential', ...data });
    return { success: true, id: r.lastInsertRowid };
  }

  updateCategory(data) {
    this.db.prepare(`
      UPDATE categories SET name=@name, type=@type, color=@color, icon=@icon, budget_group=@budget_group WHERE id=@id
    `).run({ budget_group: 'essential', ...data });
    return { success: true };
  }

  /** Lançamentos e contas fixas da categoria ficam sem categoria; os limites de gasto dela saem junto. */
  deleteCategory(id) {
    const category = this.db.prepare('SELECT is_default FROM categories WHERE id = ?').get(id);
    if (!category || category.is_default) return { success: false, error: 'Esta categoria não pode ser excluída.' };
    this.db.transaction(() => {
      this.db.prepare('UPDATE transactions SET category_id = NULL WHERE category_id = ?').run(id);
      this.db.prepare('UPDATE recurring_items SET category_id = NULL WHERE category_id = ?').run(id);
      this.db.prepare('DELETE FROM budgets WHERE category_id = ?').run(id);
      this.db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    })();
    return { success: true };
  }

  /** Roda na inicialização: categorias criadas pelo usuário iguais a uma padrão são unidas a ela. */
  cleanDuplicateCategories() {
    try {
      const duplicates = this.db.prepare(`
        SELECT c_custom.id as custom_id, c_default.id as default_id
        FROM categories c_custom
        JOIN categories c_default ON lower(trim(c_custom.name)) = lower(trim(c_default.name)) AND (c_custom.type = c_default.type OR c_custom.type = 'both' OR c_default.type = 'both')
        WHERE c_custom.is_default = 0 AND c_default.is_default = 1 AND c_custom.id != c_default.id
      `).all();
      if (duplicates.length === 0) return;

      this.db.transaction(() => {
        for (const d of duplicates) {
          this.db.prepare('UPDATE transactions SET category_id = ? WHERE category_id = ?').run(d.default_id, d.custom_id);
          this.db.prepare('UPDATE recurring_items SET category_id = ? WHERE category_id = ?').run(d.default_id, d.custom_id);
          this.db.prepare('UPDATE OR IGNORE budgets SET category_id = ? WHERE category_id = ?').run(d.default_id, d.custom_id);
          this.db.prepare('DELETE FROM categories WHERE id = ?').run(d.custom_id);
        }
      })();
      console.log(`[Auto-Clean] Removidas ${duplicates.length} categorias duplicadas do banco.`);
    } catch (e) {
      console.error('Erro na limpeza de categorias duplicadas:', e);
    }
  }
};
