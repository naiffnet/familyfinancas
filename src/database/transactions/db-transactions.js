/**
 * src/database/transactions/db-transactions.js
 * Lançamentos: efeito no saldo, consulta, criação/edição, quitação com juros/descontos,
 * estorno e ordenação.
 */
const { monthParams, toLocalDateString } = require('../helpers/dates');
const { netAmount, roundMoney } = require('../helpers/money');
const { getViewerScope, inMonthSql, notDeletedSql, scopeSql } = require('../helpers/queries');

const DISCOUNT_ERROR = 'O desconto não pode ser maior que o valor.';

module.exports = (Base) => class extends Base {
  /**
   * Efeitos de saldo de um lançamento QUITADO, como lista de [accountId, delta].
   * - receita: +líquido na conta; despesa: −líquido na conta;
   * - transferência: −líquido na origem e +líquido no destino (transfer_to_account_id).
   * Transferências legadas (sem destino registrado) não têm efeito revertível: na época
   * ambas as contas foram movimentadas, mas o destino é desconhecido — reverter só a
   * origem criaria dinheiro do nada, então elas ficam neutras em update/toggle/delete.
   * Líquido = valor + multa/juros − desconto (mesma fórmula do Dashboard).
   */
  _isCreditAccount(accountId) {
    if (!accountId) return false;
    const acc = this.db.prepare('SELECT type FROM accounts WHERE id = ?').get(accountId);
    return !!(acc && acc.type === 'credit');
  }

  _txBalanceEffects(tx) {
    if (!tx || !Number(tx.is_paid) || !tx.account_id) return [];
    const net = roundMoney(netAmount(tx));
    if (tx.type === 'transfer') {
      if (!tx.transfer_to_account_id) return [];
      const effects = [];
      if (!this._isCreditAccount(tx.account_id)) effects.push([tx.account_id, -net]);
      if (!this._isCreditAccount(tx.transfer_to_account_id)) effects.push([tx.transfer_to_account_id, net]);
      return effects;
    }
    if (this._isCreditAccount(tx.account_id)) return [];
    if (tx.type === 'income') return [[tx.account_id, net]];
    return [[tx.account_id, -net]];
  }

  /** A conta pertence à família do usuário dono do lançamento? (evita debitar/creditar conta alheia) */
  _accountInUserFamily(accountId, userId) {
    if (!accountId) return false;
    return !!this.db.prepare(`
      SELECT 1 FROM accounts a
      JOIN users ua ON ua.id = a.user_id
      JOIN users ut ON ut.id = ?
      WHERE a.id = ? AND ua.family_id = ut.family_id
    `).get(userId, accountId);
  }

  /**
   * Valida contas de um lançamento novo/alterado. Retorna mensagem de erro ou null.
   * `old` (opcional) = versão anterior, para tratar transferências legadas sem destino.
   */
  _validateTxAccounts(txData, old = null) {
    const ownerId = txData.user_id || (old && old.user_id);
    if (txData.account_id && !this._accountInUserFamily(txData.account_id, ownerId)) {
      return 'Conta não encontrada para esta família.';
    }
    if (txData.type !== 'transfer') return null;
    const isLegacyTransfer = old && old.type === 'transfer' && !old.transfer_to_account_id;
    if (!txData.transfer_to_account_id) {
      // Transferência legada pode continuar sem destino (efeito neutro); qualquer outra precisa de destino.
      return isLegacyTransfer ? null : 'Transferência exige conta de destino diferente da conta de origem.';
    }
    if (isLegacyTransfer) {
      return 'Transferência antiga sem conta de destino não pode receber destino. Exclua e lance novamente.';
    }
    if (Number(txData.transfer_to_account_id) === Number(txData.account_id)) {
      return 'Transferência exige conta de destino diferente da conta de origem.';
    }
    if (!this._accountInUserFamily(txData.transfer_to_account_id, ownerId)) {
      return 'Conta de destino não encontrada para esta família.';
    }
    return null;
  }

  /** Aplica (sign = 1) ou reverte (sign = -1) efeitos de saldo, sempre arredondando. */
  _applyBalanceEffects(effects, sign = 1) {
    const stmt = this.db.prepare('UPDATE accounts SET balance = ROUND(COALESCE(balance, 0) + ?, 2) WHERE id = ?');
    for (const [accountId, delta] of effects) {
      const d = roundMoney(delta * sign);
      if (d !== 0) stmt.run(d, accountId);
    }
  }

  getTransactions({ userId, month, year, type, accountId, search, avulsoOnly }) {
    if (month && year) {
      this.generateMonthlyRecurrences(month, year);
    }
    const scope = scopeSql(getViewerScope(this, userId), ['u.family_id'], ['t.user_id']);
    let q = `
      SELECT t.*, c.name as category_name, c.color as category_color, c.icon as category_icon,
             a.name as account_name, a.color as account_color, a.bank as account_bank,
             ri.name as recurring_name, ri.is_priority as is_priority
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts a ON t.account_id = a.id
      LEFT JOIN recurring_items ri ON t.recurring_item_id = ri.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE ${notDeletedSql('t')} ${scope.sql}
    `;
    const params = [...scope.params];

    if (month && year) { q += ` AND ${inMonthSql('t.date')}`; params.push(...monthParams(month, year)); }
    if (type) { q += ` AND t.type = ?`; params.push(type); }
    if (accountId) { q += ` AND t.account_id = ?`; params.push(accountId); }
    if (search) { q += ` AND t.description LIKE ?`; params.push(`%${search}%`); }
    if (avulsoOnly) { 
      q += ` AND t.is_avulso = 1`; 
    } else {
      q += ` AND t.is_avulso != 2`;
    }
    q += ` ORDER BY t.position ASC, COALESCE(ri.is_priority, 0) DESC, t.date DESC, t.id DESC`;
    return this.db.prepare(q).all(...params);
  }

  getMonthlyTransactionsByRecurring(userId, month, year) {
    if (month && year) {
      this.generateMonthlyRecurrences(month, year);
    }
    const scope = scopeSql(getViewerScope(this, userId), ['u.family_id'], ['t.user_id']);
    return this.db.prepare(`
      SELECT t.*, ri.is_priority, ri.due_day, ri.name as recurring_name,
             c.name as category_name, c.icon as category_icon, c.color as category_color,
             a.name as account_name, a.bank as account_bank
      FROM transactions t
      LEFT JOIN recurring_items ri ON t.recurring_item_id = ri.id
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts a ON t.account_id = a.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE ${notDeletedSql('t')} AND t.is_avulso = 0 ${scope.sql}
      AND ${inMonthSql('t.date')}
      ORDER BY COALESCE(ri.is_priority, 0) DESC, t.date ASC
    `).all(...scope.params, ...monthParams(month, year));
  }

  createTransaction(data) {
    const user = this.db.prepare("SELECT family_id, name FROM users WHERE id = ?").get(data.user_id);
    const familyId = user ? user.family_id : null;
    const txData = {
      category_id: null,
      recurring_item_id: null,
      notes: null,
      is_avulso: 0,
      competence_date: null,
      credit_product: 'normal',
      due_date: null,
      pix_code: null,
      penalty_amount: 0,
      discount_amount: 0,
      interest_rate: 0,
      interest_type: 'daily',
      penalty_fixed_rate: 0,
      transfer_to_account_id: null,
      ...data,
      payment_date: data.is_paid ? (data.payment_date || data.date) : null
    };
    txData.amount = roundMoney(txData.amount);
    txData.interest_rate = parseFloat(txData.interest_rate) || 0;
    txData.penalty_fixed_rate = parseFloat(txData.penalty_fixed_rate) || 0;
    txData.penalty_amount = roundMoney(txData.penalty_amount);
    txData.discount_amount = roundMoney(txData.discount_amount);
    // Conta de destino só faz sentido em transferências
    txData.transfer_to_account_id = txData.type === 'transfer' ? (txData.transfer_to_account_id || null) : null;
    if (netAmount(txData) < 0) return { success: false, error: DISCOUNT_ERROR };
    const accountError = this._validateTxAccounts(txData);
    if (accountError) return { success: false, error: accountError };

    const id = this.db.transaction(() => {
      const r = this.db.prepare(`
        INSERT INTO transactions (user_id, account_id, category_id, recurring_item_id, type, amount, description, date, payment_date, competence_date, penalty_amount, discount_amount, interest_rate, interest_type, penalty_fixed_rate, is_paid, is_avulso, notes, credit_product, due_date, pix_code, transfer_to_account_id)
        VALUES (@user_id, @account_id, @category_id, @recurring_item_id, @type, @amount, @description, @date, @payment_date, @competence_date, @penalty_amount, @discount_amount, @interest_rate, @interest_type, @penalty_fixed_rate, @is_paid, @is_avulso, @notes, @credit_product, @due_date, @pix_code, @transfer_to_account_id)
      `).run(txData);
      this._applyBalanceEffects(this._txBalanceEffects(txData), 1);
      return r.lastInsertRowid;
    })();
    const cleanType = data.type === 'income' ? 'receita' : 'despesa';
    this.logEvent('transaction:create', `Usuário "${user ? user.name : 'Desconhecido'}" lançou uma ${cleanType}: "${data.description}" (Valor: R$ ${data.amount}).`, familyId);
    this.logAudit({
      userId: data.user_id,
      familyId,
      userName: user ? user.name : null,
      action: 'TRANSACTION_CREATE',
      entityType: 'transaction',
      entityId: id,
      description: `Criou lançamento: "${data.description}" (R$ ${data.amount})`,
      newValues: { description: data.description, amount: data.amount, type: data.type, date: data.date, is_paid: data.is_paid }
    });
    return { success: true, id };
  }

  updateTransaction(data, maybePayload) {
    if (typeof data !== 'object' || data === null) {
      data = { id: data, ...(maybePayload || {}) };
    }
    const old = this.db.prepare(`SELECT * FROM transactions WHERE ${notDeletedSql()} AND id = ?`).get(data.id);
    if (!old) return { success: false, error: 'Lançamento não encontrado' };
    const txData = {
      ...old,
      ...data,
      payment_date: (data.is_paid !== undefined ? data.is_paid : old.is_paid) ? (data.payment_date || old.payment_date || data.date || old.date) : null
    };
    // Coerção numérica: "100" vindo do formulário não pode concatenar com o saldo ("100" + 0 = "1000").
    // Campo enviado como undefined mantém o valor gravado.
    const numberOrOld = (key) => (txData[key] !== undefined ? parseFloat(txData[key]) : old[key]) || 0;
    txData.interest_rate = numberOrOld('interest_rate');
    txData.interest_type = txData.interest_type || old.interest_type || 'daily';
    txData.penalty_fixed_rate = numberOrOld('penalty_fixed_rate');
    txData.amount = roundMoney(txData.amount);
    txData.penalty_amount = roundMoney(numberOrOld('penalty_amount'));
    txData.discount_amount = roundMoney(numberOrOld('discount_amount'));
    txData.is_paid = Number(txData.is_paid) ? 1 : 0;
    txData.transfer_to_account_id = txData.type === 'transfer' ? (txData.transfer_to_account_id || null) : null;
    // O dono do lançamento não muda por aqui (o UPDATE não grava user_id).
    txData.user_id = old.user_id;
    if (netAmount(txData) < 0) return { success: false, error: DISCOUNT_ERROR };
    const accountError = this._validateTxAccounts(txData, old);
    if (accountError) return { success: false, error: accountError };

    this.db.transaction(() => {
      // Reverte o efeito antigo (inclusive o destino de transferências) e aplica o novo
      this._applyBalanceEffects(this._txBalanceEffects(old), -1);
      this.db.prepare(`
        UPDATE transactions SET account_id=@account_id, category_id=@category_id, type=@type,
        amount=@amount, description=@description, date=@date, payment_date=@payment_date, competence_date=@competence_date,
        penalty_amount=@penalty_amount, discount_amount=@discount_amount,
        interest_rate=@interest_rate, interest_type=@interest_type, penalty_fixed_rate=@penalty_fixed_rate,
        is_paid=@is_paid, notes=@notes, credit_product=@credit_product, due_date=@due_date, pix_code=@pix_code,
        transfer_to_account_id=@transfer_to_account_id WHERE id=@id
      `).run(txData);
      this._applyBalanceEffects(this._txBalanceEffects(txData), 1);
    })();

    this.logAudit({
      userId: data.user_id || old.user_id,
      action: 'TRANSACTION_UPDATE',
      entityType: 'transaction',
      entityId: old.id,
      description: `Alterou lançamento: "${old.description}" ➔ "${txData.description}" (De R$ ${old.amount} para R$ ${txData.amount})`,
      oldValues: { description: old.description, amount: old.amount, type: old.type, date: old.date, is_paid: old.is_paid },
      newValues: { description: txData.description, amount: txData.amount, type: txData.type, date: txData.date, is_paid: txData.is_paid }
    });

    return { success: true };
  }

  deleteTransaction(idPayload) {
    let id = idPayload;
    if (typeof idPayload === 'object' && idPayload !== null) {
      id = idPayload.id || idPayload.txId;
    }
    id = parseInt(id);
    if (!id || isNaN(id)) return { success: false, error: 'ID de lançamento inválido' };

    const t = this.db.prepare(`SELECT t.*, u.family_id, u.name as user_name FROM transactions t LEFT JOIN users u ON t.user_id = u.id WHERE ${notDeletedSql('t')} AND t.id = ?`).get(id);
    if (!t) return { success: false, error: 'Lançamento não encontrado ou já excluído' };

    this.db.transaction(() => {
      // Reverte o efeito no saldo (transferência: origem e destino)
      this._applyBalanceEffects(this._txBalanceEffects(t), -1);
      if (t.recurring_item_id) {
        // Se pertencia a uma recorrência/parcelamento, marcamos como cancelado no mês (is_avulso = 2)
        // para que a rotina generateMonthlyRecurrences não recrie o item imediatamente
        this.db.prepare(`
          UPDATE transactions 
          SET is_avulso = 2, amount = 0, is_paid = 0, description = description || ' [Cancelado no mês]'
          WHERE id = ?
        `).run(id);
      } else {
        this.db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
      }
    })();

    if (t.family_id) {
      this.logEvent('transaction:delete', `Usuário "${t.user_name || 'Desconhecido'}" excluiu o lançamento: "${t.description}" (Valor original: R$ ${t.amount}).`, t.family_id);
    }
    this.logAudit({
      userId: t.user_id,
      familyId: t.family_id,
      userName: t.user_name,
      action: 'TRANSACTION_DELETE',
      entityType: 'transaction',
      entityId: t.id,
      description: `Excluiu lançamento: "${t.description}" (R$ ${t.amount})`,
      oldValues: { description: t.description, amount: t.amount, type: t.type, date: t.date }
    });

    return { success: true };
  }

  toggleTransactionPaid(id) {
    const t = this.db.prepare(`SELECT * FROM transactions WHERE ${notDeletedSql()} AND id = ?`).get(id);
    if (!t) return { success: false, error: 'Lançamento não encontrado' };
    const newPaid = t.is_paid ? 0 : 1;
    const todayStr = toLocalDateString();
    this.db.transaction(() => {
      // Efeito do lançamento como se estivesse quitado; aplica ao quitar, reverte ao desmarcar
      this._applyBalanceEffects(this._txBalanceEffects({ ...t, is_paid: 1 }), newPaid ? 1 : -1);
      this.db.prepare('UPDATE transactions SET is_paid = ?, payment_date = ? WHERE id = ?').run(newPaid, newPaid ? (t.payment_date || t.date || todayStr) : null, id);
    })();

    this.logAudit({
      userId: t.user_id,
      action: newPaid ? 'TRANSACTION_PAY' : 'TRANSACTION_UNPAY',
      entityType: 'transaction',
      entityId: t.id,
      description: newPaid ? `Quitou lançamento: "${t.description}"` : `Desmarcou pagamento de: "${t.description}"`,
      oldValues: { is_paid: t.is_paid },
      newValues: { is_paid: newPaid }
    });

    return { success: true };
  }

  toggleTransactionPaidWithDate(id, paymentDate, options = {}) {
    const t = this.db.prepare(`SELECT * FROM transactions WHERE ${notDeletedSql()} AND id = ?`).get(id);
    if (!t) return { success: false, error: 'Lançamento não encontrado' };
    
    const penalty = options && options.penalty_amount ? roundMoney(parseFloat(options.penalty_amount)) : 0;
    const discount = options && options.discount_amount ? roundMoney(parseFloat(options.discount_amount)) : 0;
    const newPaid = t.is_paid ? 0 : 1;
    if (newPaid && netAmount({ ...t, penalty_amount: penalty, discount_amount: discount }) < 0) {
      return { success: false, error: DISCOUNT_ERROR };
    }

    this.db.transaction(() => {
      // Reverte o estado antigo (se quitado) e aplica o novo (se quitado), incluindo destino de transferências
      this._applyBalanceEffects(this._txBalanceEffects(t), -1);
      this._applyBalanceEffects(this._txBalanceEffects({ ...t, is_paid: newPaid, penalty_amount: penalty, discount_amount: discount }), 1);

      if (newPaid) {
        this.db.prepare(`
          UPDATE transactions 
          SET is_paid = 1, payment_date = ?, penalty_amount = ?, discount_amount = ? 
          WHERE id = ?
        `).run(paymentDate, penalty, discount, id);
      } else {
        this.db.prepare(`
          UPDATE transactions 
          SET is_paid = 0, payment_date = NULL, penalty_amount = 0, discount_amount = 0 
          WHERE id = ?
        `).run(id);
      }
    })();

    this.logAudit({
      userId: t.user_id,
      action: newPaid ? 'TRANSACTION_PAY' : 'TRANSACTION_UNPAY',
      entityType: 'transaction',
      entityId: t.id,
      description: newPaid
        ? `Quitou lançamento: "${t.description}" (Base: R$ ${t.amount}, Juros: R$ ${penalty}, Desc: R$ ${discount}, Data: ${paymentDate})`
        : `Desmarcou pagamento do lançamento: "${t.description}"`,
      oldValues: { is_paid: t.is_paid, payment_date: t.payment_date, penalty_amount: t.penalty_amount, discount_amount: t.discount_amount },
      newValues: { is_paid: newPaid, payment_date: newPaid ? paymentDate : null, penalty_amount: penalty, discount_amount: discount }
    });

    return { success: true };
  }

  /**
   * Estorno/devolução: desfaz o efeito no saldo (cartão não tem saldo movimentado na compra)
   * e cancela o lançamento (is_avulso = 2, valor zerado), como na exclusão do mês: assim ele sai
   * das listas, da fatura e dos totais, e não pode ser devolvido de novo.
   */
  refundTransaction({ transactionId, refundReason = '', userId }) {
    const tx = this.db.prepare('SELECT t.*, u.family_id, a.type as account_type FROM transactions t LEFT JOIN users u ON t.user_id = u.id LEFT JOIN accounts a ON t.account_id = a.id WHERE t.id = ? AND ' + notDeletedSql('t')).get(transactionId);
    if (!tx) return { success: false, error: 'Lançamento não encontrado' };
    if (tx.is_avulso === 2) return { success: false, error: 'Este lançamento já foi estornado ou cancelado' };

    const net = netAmount(tx);

    this.db.transaction(() => {
      if (tx.type === 'transfer' || tx.account_type !== 'credit') {
        this._applyBalanceEffects(this._txBalanceEffects(tx), -1);
      }

      this.db.prepare(`
        UPDATE transactions
        SET is_avulso = 2, amount = 0, penalty_amount = 0, discount_amount = 0, is_paid = 0,
            payment_date = NULL, notes = COALESCE(notes, '') || ?
        WHERE id = ?
      `).run(` [ESTORNADO R$ ${net.toFixed(2)}: ${refundReason || 'Cancelamento/Devolução'}]`, transactionId);

      if (tx.invoice_id) {
        this.recalculateCardInvoice({ invoiceId: tx.invoice_id, userId });
      }
    })();

    this.logAudit({
      userId,
      familyId: tx.family_id,
      action: 'TRANSACTION_REFUND',
      entityType: 'transaction',
      entityId: transactionId,
      description: `Estornou lançamento: "${tx.description}" (R$ ${tx.amount}) - Motivo: ${refundReason || 'Devolução/Estorno'}`,
      oldValues: { id: tx.id, amount: tx.amount, is_paid: tx.is_paid }
    });

    return { success: true, refundedAmount: net };
  }

  updateTransactionPositions(userId, positions) {
    return this._updatePositions('transactions', userId, positions);
  }
};
