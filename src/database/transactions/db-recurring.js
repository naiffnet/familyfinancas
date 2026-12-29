/**
 * src/database/transactions/db-recurring.js
 * Despesas e receitas fixas/recorrentes, prioridades, ordenação e adiamento.
 */
const {
  clampedDateString,
  createdYearMonth,
  lastDayOfMonth,
  monthParams,
  monthsSinceCreation,
  pad2,
  shiftMonth,
  toLocalDateTimeString,
} = require('../helpers/dates');
const { getViewerScope, inMonthSql, scopeSql } = require('../helpers/queries');
const { competenceDate, installmentAt, occurrenceDescription } = require('../services/recurring-generator');

module.exports = (Base) => class extends Base {
  /** Gera as recorrências de cada mês, do informado até o atual (mês futuro: não gera nada). */
  _generateRecurrencesUntilNow(month, year) {
    const now = new Date();
    const currMonth = now.getMonth() + 1;
    const currYear = now.getFullYear();
    while (year < currYear || (year === currYear && month <= currMonth)) {
      this.generateMonthlyRecurrences(month, year);
      month++;
      if (month > 12) { month = 1; year++; }
    }
  }

  /**
   * Grava a ordem manual de recorrências ou lançamentos, ignorando itens de outra família.
   * `table` é sempre um literal do código, nunca vem do usuário.
   */
  _updatePositions(table, userId, positions) {
    const user = this.db.prepare('SELECT family_id, profile_type FROM users WHERE id = ?').get(userId);
    if (!user) return { success: false, error: 'Usuário não encontrado' };

    this.db.transaction(() => {
      const checkStmt = this.db.prepare(`
        SELECT 1 FROM ${table} t
        LEFT JOIN users u ON t.user_id = u.id
        WHERE t.id = ? AND (u.family_id = ? OR t.user_id = ?)
      `);
      const updateStmt = this.db.prepare(`UPDATE ${table} SET position = ? WHERE id = ?`);

      for (const item of positions) {
        if (user.profile_type === 1 || checkStmt.get(item.id, user.family_id, userId)) {
          updateStmt.run(item.position, item.id);
        }
      }
    })();
    return { success: true };
  }

  getRecurringItems(userId, type, month, year) {
    if (userId && typeof userId === 'object') {
      type = type || userId.type;
      month = month || userId.month;
      year = year || userId.year;
      userId = userId.userId || userId.id;
    }
    if (!userId) return [];

    const scope = scopeSql(getViewerScope(this, userId), ['u.family_id'], ['ri.user_id']);
    let q = `
      SELECT ri.*, c.name as category_name, c.color as cat_color, c.icon as cat_icon,
             a.name as account_name, a.bank as account_bank, a.type as account_type
      FROM recurring_items ri
      LEFT JOIN categories c ON ri.category_id = c.id
      LEFT JOIN accounts a ON ri.account_id = a.id
      LEFT JOIN users u ON ri.user_id = u.id
      WHERE 1=1 ${scope.sql}
    `;
    const params = [...scope.params];

    if (type) { q += ` AND ri.type = ?`; params.push(type); }
    q += ` ORDER BY ri.position ASC, ri.is_priority DESC, ri.due_day ASC, ri.name ASC`;
    
    const allItems = this.db.prepare(q).all(...params);
    
    if (month && year) {
      const hasTxInMonth = this.db.prepare(`
        SELECT 1 FROM transactions
        WHERE recurring_item_id = ? AND ${inMonthSql()} AND is_avulso = ?
      `);
      const period = monthParams(month, year);

      return allItems.filter(item => {
        // 0. Se possui transação pulada/postergada (is_avulso = 2) no mês alvo, não exibe neste mês
        if (hasTxInMonth.get(item.id, ...period, 2)) return false;

        // 1. Sempre exibe se já possuir transação física gerada no mês alvo (integridade histórica)
        if (hasTxInMonth.get(item.id, ...period, 0)) return true;

        // 2. Senão, só exibe se estiver ativo e dentro da vigência
        return item.is_active === 1 && installmentAt(item, year, month) !== null;
      });
    }
    
    return allItems;
  }

  createRecurringItem(data) {
    const { is_paid, ...rawInsert } = data;
    const insertData = {
      category_id: null,
      is_priority: 0,
      icon: null,
      color: null,
      notes: null,
      repeat_months: 0,
      start_installment: 1,
      competence_offset: 0,
      interest_rate: 0,
      interest_type: 'daily',
      penalty_fixed_rate: 0,
      created_at: toLocalDateTimeString(new Date()),
      ...rawInsert
    };
    insertData.interest_rate = parseFloat(insertData.interest_rate) || 0;
    insertData.interest_type = insertData.interest_type || 'daily';
    insertData.penalty_fixed_rate = parseFloat(insertData.penalty_fixed_rate) || 0;

    const r = this.db.prepare(`
      INSERT INTO recurring_items (user_id, name, type, amount, category_id, account_id, due_day, is_priority, icon, color, notes, repeat_months, start_installment, competence_offset, interest_rate, interest_type, penalty_fixed_rate, created_at)
      VALUES (@user_id, @name, @type, @amount, @category_id, @account_id, @due_day, @is_priority, @icon, @color, @notes, @repeat_months, @start_installment, @competence_offset, @interest_rate, @interest_type, @penalty_fixed_rate, @created_at)
    `).run(insertData);
    const newId = r.lastInsertRowid;

    // Gera já os meses desde a criação; created_at ilegível cai no mês atual
    const now = new Date();
    const created = createdYearMonth(insertData.created_at, now);
    if (created.month && created.year) {
      this._generateRecurrencesUntilNow(created.month, created.year);
    } else {
      this.generateMonthlyRecurrences(now.getMonth() + 1, now.getFullYear());
    }

    // Já marcado como pago/recebido: quita o lançamento do mês de criação
    if (is_paid) {
      const tx = this.db.prepare(`
        SELECT id, date FROM transactions
        WHERE recurring_item_id = ? AND ${inMonthSql()}
      `).get(newId, ...monthParams(created.month || now.getMonth() + 1, created.year || now.getFullYear()));

      if (tx) {
        this.db.transaction(() => {
          const delta = data.type === 'income' ? data.amount : -data.amount;
          this.db.prepare('UPDATE accounts SET balance = ROUND(COALESCE(balance, 0) + ?, 2) WHERE id = ?').run(delta, data.account_id);
          this.db.prepare('UPDATE transactions SET is_paid = 1, payment_date = ? WHERE id = ?').run(tx.date, tx.id);
        })();
      }
    }

    this.logAudit({
      userId: data.user_id,
      action: 'RECURRING_CREATE',
      entityType: 'recurring_item',
      entityId: newId,
      description: `Criou item de planejamento: "${data.name}" (${data.type}, R$ ${data.amount})`,
      newValues: { name: data.name, type: data.type, amount: data.amount, due_day: data.due_day, repeat_months: data.repeat_months }
    });

    return { success: true, id: newId };
  }

  updateRecurringItem(data) {
    const existing = this.db.prepare('SELECT * FROM recurring_items WHERE id = ?').get(data.id);
    if (!existing) return { success: false, error: 'Item não encontrado' };

    const payload = {
      ...existing,
      ...data,
      competence_offset: data.competence_offset !== undefined ? data.competence_offset : (existing.competence_offset || 0),
      interest_rate: data.interest_rate !== undefined ? (parseFloat(data.interest_rate) || 0) : (existing.interest_rate || 0),
      interest_type: data.interest_type || existing.interest_type || 'daily',
      penalty_fixed_rate: data.penalty_fixed_rate !== undefined ? (parseFloat(data.penalty_fixed_rate) || 0) : (existing.penalty_fixed_rate || 0),
    };

    const updated = this.db.transaction(() => {
      this.db.prepare(`
        UPDATE recurring_items SET name=@name, type=@type, amount=@amount, category_id=@category_id,
        account_id=@account_id, due_day=@due_day, is_priority=@is_priority, icon=@icon, color=@color, notes=@notes, repeat_months=@repeat_months,
        start_installment=@start_installment,
        competence_offset=@competence_offset,
        interest_rate=@interest_rate,
        interest_type=@interest_type,
        penalty_fixed_rate=@penalty_fixed_rate,
        created_at=@created_at
        WHERE id=@id
      `).run(payload);

      const item = this.db.prepare('SELECT * FROM recurring_items WHERE id = ?').get(data.id);

      // Propaga a alteração aos lançamentos em aberto e apaga os que saíram da vigência
      const unpaidTxs = this.db.prepare('SELECT * FROM transactions WHERE recurring_item_id = ? AND is_paid = 0 AND is_avulso != 2').all(item.id);
      for (const t of unpaidTxs) {
        const parts = t.date.split('-');
        const txYear = parseInt(parts[0], 10);
        const txMonth = parseInt(parts[1], 10);

        const installment = installmentAt(item, txYear, txMonth);
        if (installment === null) {
          this.db.prepare('DELETE FROM transactions WHERE id = ?').run(t.id);
        } else {
          // O due_day pode ter mudado: refaz o dia dentro do mesmo mês
          const day = Math.min(item.due_day, lastDayOfMonth(txYear, txMonth));
          const newDateStr = `${parts[0]}-${parts[1]}-${pad2(day)}`;

          this.db.prepare(`
            UPDATE transactions
            SET description = ?, amount = ?, date = ?, competence_date = ?
            WHERE id = ?
          `).run(occurrenceDescription(item, installment), item.amount, newDateStr, competenceDate(item, txYear, txMonth), t.id);
        }
      }
      return item;
    })();

    this.logAudit({
      userId: updated.user_id,
      action: 'RECURRING_UPDATE',
      entityType: 'recurring_item',
      entityId: data.id,
      description: `Alterou item de planejamento: "${updated.name}" (R$ ${updated.amount})`,
      newValues: { name: updated.name, type: updated.type, amount: updated.amount, due_day: updated.due_day }
    });

    return { success: true };
  }

  /** Devolve às contas o valor líquido já pago. Compra de cartão só sai da conta pela fatura. */
  _returnPaidAmount(tx) {
    const account = this.db.prepare('SELECT type FROM accounts WHERE id = ?').get(tx.account_id);
    if (tx.type !== 'transfer' && account?.type === 'credit') return;
    this._applyBalanceEffects(this._txBalanceEffects(tx), -1);
  }

  deleteRecurringItem(id, fromDate) {
    const item = this.db.prepare('SELECT * FROM recurring_items WHERE id = ?').get(id);
    this.db.transaction(() => {
      let monthsBefore = 0;
      if (item && fromDate) {
        const parts = fromDate.split('-');
        monthsBefore = monthsSinceCreation(item.created_at, parseInt(parts[0], 10), parseInt(parts[1], 10));
      }

      if (monthsBefore > 0) {
        // Segue ativo, mas limitado aos meses anteriores: cancela o futuro e preserva o passado
        this.db.prepare('UPDATE recurring_items SET repeat_months = ? WHERE id = ?').run(monthsBefore, id);
      } else {
        // Sem data, ou a partir do mês de início (ou antes): desativa por completo
        this.db.prepare('UPDATE recurring_items SET is_active = 0 WHERE id = ?').run(id);
      }

      if (fromDate) {
        const txsToDelete = this.db.prepare(`
          SELECT * FROM transactions 
          WHERE recurring_item_id = ? AND date >= ?
        `).all(id, fromDate);

        for (const t of txsToDelete) this._returnPaidAmount(t);

        this.db.prepare(`
          DELETE FROM transactions 
          WHERE recurring_item_id = ? AND date >= ?
        `).run(id, fromDate);
      }
    })();

    if (item) {
      this.logAudit({
        userId: item.user_id,
        action: 'RECURRING_DELETE',
        entityType: 'recurring_item',
        entityId: id,
        description: `Excluiu/encerrou item de planejamento: "${item.name}" (a partir de ${fromDate || 'início'})`,
        oldValues: { name: item.name, amount: item.amount, is_active: 1 }
      });
    }

    return { success: true };
  }

  postponeRecurringInstallment({ txId, itemId }) {
    this.db.transaction(() => {
      const tx = this.db.prepare('SELECT * FROM transactions WHERE id = ?').get(txId);
      if (!tx) return;

      this._returnPaidAmount(tx);

      const item = this.db.prepare('SELECT * FROM recurring_items WHERE id = ?').get(itemId || tx.recurring_item_id);

      // 1. Marcar o lançamento original como postergado (is_avulso = 2) para impedir regeneração no mês original
      this.db.prepare(`
        UPDATE transactions 
        SET is_avulso = 2, amount = 0, penalty_amount = 0, discount_amount = 0, is_paid = 0, description = '[POSTERGADA] ' || description
        WHERE id = ?
      `).run(txId);

      // 2. Criar cobrança avulsa apenas para esta parcela no mês seguinte (sem deslocar created_at nem estender a série!)
      const parts = String(tx.date || '').split('-');
      const next = shiftMonth(parseInt(parts[0], 10), parseInt(parts[1], 10));
      const dueDay = (item && item.due_day) || parseInt(parts[2], 10) || 1;
      const nextDateStr = clampedDateString(next.year, next.month, dueDay);

      this.db.prepare(`
        INSERT INTO transactions (
          user_id, account_id, category_id, recurring_item_id, type, amount,
          description, date, competence_date, interest_rate, interest_type,
          penalty_fixed_rate, is_paid, is_avulso, notes
        ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?)
      `).run(
        tx.user_id,
        tx.account_id,
        tx.category_id,
        tx.type,
        tx.amount,
        tx.description,
        nextDateStr,
        tx.competence_date || null,
        tx.interest_rate || 0,
        tx.interest_type || 'daily',
        tx.penalty_fixed_rate || 0,
        tx.notes || `Parcela postergada de ${tx.date}`
      );
    })();
    return { success: true };
  }

  toggleRecurringPriority(id) {
    const item = this.db.prepare('SELECT is_priority FROM recurring_items WHERE id = ?').get(id);
    this.db.prepare('UPDATE recurring_items SET is_priority = ? WHERE id = ?').run(item.is_priority ? 0 : 1, id);
    return { success: true };
  }

  updateRecurringPositions(userId, positions) {
    return this._updatePositions('recurring_items', userId, positions);
  }

  getSubscriptionRadar(userId) {
    if (!userId) return { subscriptions: [], totalMonthly: 0, totalAnnual: 0 };
    const viewer = getViewerScope(this, userId);
    if (!viewer.user) return { subscriptions: [], totalMonthly: 0, totalAnnual: 0 };
    const scope = scopeSql({ ...viewer, kind: viewer.kind === 'own' ? 'own' : 'family' }, ['u.family_id'], ['ri.user_id']);

    const items = this.db.prepare(`
      SELECT ri.*, c.name as category_name, c.color as category_color, c.icon as category_icon,
             a.name as account_name, a.type as account_type
      FROM recurring_items ri
      LEFT JOIN categories c ON ri.category_id = c.id
      LEFT JOIN accounts a ON ri.account_id = a.id
      LEFT JOIN users u ON ri.user_id = u.id
      WHERE ri.type = 'expense'
        AND ri.is_active = 1
        AND (ri.is_deleted IS NULL OR ri.is_deleted = 0)
        AND (ri.account_id IS NULL OR a.is_active = 1)${scope.sql}
        AND (ri.repeat_months IS NULL OR ri.repeat_months <= 1)
      ORDER BY ri.amount DESC
    `).all(...scope.params);

    let totalMonthly = 0;
    const subscriptions = items.map(item => {
      const monthly = item.amount || 0;
      const annual = monthly * 12;
      totalMonthly += monthly;

      // Buscar histórico dos últimos 6 meses para detectar reajustes de preço
      const pastTxs = this.db.prepare(`
        SELECT amount, date FROM transactions
        WHERE recurring_item_id = ? AND is_avulso != 2
        ORDER BY date DESC LIMIT 6
      `).all(item.id);

      let priceChangeAlert = null;
      if (pastTxs.length >= 2) {
        const oldest = pastTxs[pastTxs.length - 1].amount;
        const newest = pastTxs[0].amount;
        if (newest > oldest) {
          const diff = newest - oldest;
          priceChangeAlert = `Reajuste detectado: aumento de R$ ${diff.toFixed(2)} (+${((diff / oldest) * 100).toFixed(1)}%)`;
        }
      }

      return {
        id: item.id,
        name: item.name,
        monthly_amount: monthly,
        annual_cost: annual,
        due_day: item.due_day,
        category_name: item.category_name || 'Assinaturas & Serviços',
        category_color: item.category_color || '#8b5cf6',
        category_icon: item.category_icon || '📱',
        account_name: item.account_name || 'Conta Padrão',
        account_type: item.account_type || 'checking',
        price_change_alert: priceChangeAlert
      };
    });

    return {
      subscriptions,
      totalMonthly,
      totalAnnual: totalMonthly * 12,
      count: subscriptions.length
    };
  }
};

