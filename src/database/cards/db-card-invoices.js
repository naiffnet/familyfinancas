/**
 * src/database/cards/db-card-invoices.js
 * Ciclo de vida da fatura de cartão: fechamento do mês, pagamento total ou parcial,
 * renegociação, reabertura e recálculo. Antecipação de parcelas fica em db-card-installments.js.
 */
const { cardClosingDay, cardInvoiceDueDate, getCardBillingCycle, pad2, shiftMonth, toLocalDateString } = require('../helpers/dates');
const { netAmount, round2, roundMoney } = require('../helpers/money');
const { getViewerScope, notDeletedSql, scopeSql } = require('../helpers/queries');
const withCardInstallments = require('./db-card-installments');

const invoiceRef = (inv) => `${pad2(inv.month)}/${inv.year}`;

// Descrições gravadas nos lançamentos do acordo/rotativo. A reabertura de faturas antigas (sem
// ids em renegotiation_details) encontra esses lançamentos pelo texto exato: não altere.
const revolvingDescription = (inv) => `Saldo Rotativo Fatura Ant. (${invoiceRef(inv)})`;
const downPaymentDescription = (cardName, inv) => `Entrada Acordo Fatura ${cardName} (${invoiceRef(inv)})`;
const agreementName = (cardName, inv) => `Acordo Fatura ${cardName} (Ref ${invoiceRef(inv)})`;

module.exports = (Base) => class extends withCardInstallments(Base) {
  /**
   * Compras de um ciclo de fatura e o total LÍQUIDO (valor + multa − desconto), a mesma
   * fórmula do saldo e do dashboard. Assim o desconto de parcelas antecipadas reduz a
   * fatura, e duplicatas mescladas (is_deleted) não são cobradas.
   */
  _cycleInvoiceTransactions(cardAcc, month, year) {
    const cycle = getCardBillingCycle(cardAcc.closing_day, cardAcc.due_day, month, year);
    const txs = this.db.prepare(`
      SELECT id, amount, penalty_amount, discount_amount FROM transactions
      WHERE account_id = ? AND type = 'expense' AND is_avulso != 2
        AND ${notDeletedSql()}
        AND date >= ? AND date <= ?
    `).all(cardAcc.id, cycle.start, cycle.end);
    const totalAmount = roundMoney(txs.reduce(
      (sum, t) => sum + Number(t.amount || 0) + Number(t.penalty_amount || 0) - Number(t.discount_amount || 0), 0));
    return { txs, totalAmount };
  }

  _linkTransactionsToInvoice(invoiceId, txs) {
    if (txs.length === 0) return;
    const placeholders = txs.map(() => '?').join(',');
    this.db.prepare(`UPDATE transactions SET invoice_id = ? WHERE id IN (${placeholders})`).run(invoiceId, ...txs.map(t => t.id));
  }

  _userFamilyId(userId) {
    const user = this.db.prepare('SELECT family_id FROM users WHERE id = ?').get(userId);
    return user ? user.family_id : null;
  }

  getCardInvoices(userId, month, year) {
    // Cartões da família para quem pode ver tudo; os demais veem só os próprios
    const viewer = getViewerScope(this, userId);
    if (!viewer.user) return [];
    const scope = scopeSql({ ...viewer, kind: viewer.kind === 'own' ? 'own' : 'family' }, ['u.family_id'], ['a.user_id']);

    const creditAccounts = this.db.prepare(`
      SELECT a.*
      FROM accounts a
      JOIN users u ON a.user_id = u.id
      WHERE a.type = 'credit'${scope.sql}
    `).all(...scope.params);

    // Cria a fatura do mês (só para cartões ativos e com compras), limpa faturas abertas vazias
    // ou atualiza a que ainda está em aberto
    for (const acc of creditAccounts) {
      const { txs, totalAmount } = this._cycleInvoiceTransactions(acc, month, year);
      const dueDateStr = cardInvoiceDueDate(acc.closing_day, acc.due_day, month, year);

      const existingInvoice = this.db.prepare(`
        SELECT id, is_paid, COALESCE(is_renegotiated, 0) as is_renegotiated
        FROM invoices WHERE card_account_id = ? AND month = ? AND year = ?
      `).get(acc.id, month, year);

      if (!existingInvoice) {
        if (acc.is_active === 1 && totalAmount > 0) {
          const res = this.db.prepare(`
            INSERT INTO invoices (card_account_id, month, year, due_date, amount, is_paid)
            VALUES (?, ?, ?, ?, ?, 0)
          `).run(acc.id, month, year, dueDateStr, totalAmount);
          this._linkTransactionsToInvoice(res.lastInsertRowid, txs);
        }
      } else if (existingInvoice.is_paid === 0) {
        if (existingInvoice.is_renegotiated === 0 && txs.length === 0 && totalAmount <= 0) {
          this.db.prepare('UPDATE transactions SET invoice_id = NULL WHERE invoice_id = ?').run(existingInvoice.id);
          this.db.prepare('DELETE FROM invoices WHERE id = ?').run(existingInvoice.id);
        } else {
          this.db.prepare(`
            UPDATE invoices SET amount = ?, due_date = ? WHERE id = ?
          `).run(totalAmount, dueDateStr, existingInvoice.id);
          this._linkTransactionsToInvoice(existingInvoice.id, txs);
        }
      }
    }

    return this.db.prepare(`
      SELECT i.*, a.name as card_name, a.bank, a.credit_limit, a.closing_day, a.due_day,
             u.name as user_name, u.avatar_color as user_avatar_color,
             pa.name as payment_account_name
      FROM invoices i
      JOIN accounts a ON i.card_account_id = a.id
      JOIN users u ON a.user_id = u.id
      LEFT JOIN accounts pa ON i.payment_account_id = pa.id
      WHERE i.month = ? AND i.year = ? AND (a.is_active = 1 OR i.is_paid = 1 OR i.amount > 0)${scope.sql}
      ORDER BY i.due_date ASC
    `).all(month, year, ...scope.params);
  }

  payCardInvoice({ invoiceId, paymentAccountId, paymentDate, penaltyAmount = 0, discountAmount = 0, userId }) {
    const inv = this.db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
    if (!inv) return { success: false, error: 'Fatura não encontrada' };
    if (inv.is_paid) return { success: false, error: 'Esta fatura já foi quitada' };

    const penalty = parseFloat(penaltyAmount) || 0;
    const discount = parseFloat(discountAmount) || 0;
    const netTotal = roundMoney(inv.amount + penalty - discount);
    if (netTotal < 0) return { success: false, error: 'O desconto não pode ser maior que o valor da fatura.' };
    const payDate = paymentDate || toLocalDateString(new Date());

    const cardAcc = this.db.prepare('SELECT name FROM accounts WHERE id = ?').get(inv.card_account_id);
    const payAcc = this.db.prepare('SELECT name FROM accounts WHERE id = ?').get(paymentAccountId);
    const cardName = cardAcc ? cardAcc.name : 'Cartão';
    const familyId = this._userFamilyId(userId);

    this.db.transaction(() => {
      this.db.prepare('UPDATE accounts SET balance = ROUND(COALESCE(balance, 0) - ?, 2) WHERE id = ?').run(netTotal, paymentAccountId);

      this.db.prepare(`
        UPDATE invoices
        SET is_paid = 1, payment_account_id = ?, payment_date = ?, penalty_amount = ?, discount_amount = ?
        WHERE id = ?
      `).run(paymentAccountId, payDate, penalty, discount, invoiceId);

      this.db.prepare(`
        UPDATE transactions
        SET is_paid = 1, payment_date = ?
        WHERE invoice_id = ?
      `).run(payDate, invoiceId);
    })();

    this.logEvent('invoice:pay', `Fatura do cartão "${cardName}" (Ref: ${inv.month}/${inv.year}) quitada no valor total de R$ ${netTotal.toFixed(2)} através da conta "${payAcc ? payAcc.name : 'Conta'}".`, familyId);

    this.logAudit({
      userId,
      familyId,
      action: 'INVOICE_PAY',
      entityType: 'invoice',
      entityId: invoiceId,
      description: `Quitou fatura do cartão "${cardName}" (Ref: ${inv.month}/${inv.year}, Total Líquido: R$ ${netTotal.toFixed(2)})`,
      newValues: { card_account_id: inv.card_account_id, amount: inv.amount, penalty, discount, netAmount: netTotal, payment_account_id: paymentAccountId, payment_date: payDate }
    });

    return { success: true };
  }

  renegotiateCardInvoice({
    invoiceId,
    downPayment = 0,
    downPaymentAccountId = null,
    downPaymentDate = null,
    installmentsCount,
    installmentAmount,
    firstInstallmentMonth,
    firstInstallmentYear,
    notes = '',
    userId
  }) {
    const inv = this.db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
    if (!inv) return { success: false, error: 'Fatura não encontrada' };
    if (inv.is_paid) return { success: false, error: 'Esta fatura já foi quitada ou renegociada' };

    const count = parseInt(installmentsCount, 10);
    const amountPerInstallment = parseFloat(installmentAmount);
    const downPay = parseFloat(downPayment) || 0;

    if (!count || count < 2) {
      return { success: false, error: 'O número de parcelas deve ser de no mínimo 2 vezes.' };
    }
    if (!amountPerInstallment || amountPerInstallment <= 0) {
      return { success: false, error: 'O valor da parcela deve ser maior que zero.' };
    }
    if (downPay > 0 && !downPaymentAccountId) {
      return { success: false, error: 'Selecione a conta de onde saiu o pagamento da entrada.' };
    }

    const cardAcc = this.db.prepare('SELECT * FROM accounts WHERE id = ?').get(inv.card_account_id);
    if (!cardAcc) return { success: false, error: 'Cartão de crédito não encontrado' };

    const familyId = this._userFamilyId(userId);

    // Início do acordo: "AAAA-MM", mês/ano separados ou, por padrão, o mês seguinte à fatura
    let startY, startM;
    if (typeof firstInstallmentMonth === 'string' && firstInstallmentMonth.includes('-')) {
      const parts = firstInstallmentMonth.split('-');
      startY = parseInt(parts[0], 10);
      startM = parseInt(parts[1], 10);
    } else {
      const next = shiftMonth(inv.year, inv.month);
      startM = firstInstallmentMonth ? parseInt(firstInstallmentMonth, 10) : next.month;
      startY = firstInstallmentYear ? parseInt(firstInstallmentYear, 10) : next.year;
    }

    if (!(startM >= 1 && startM <= 12) || !(startY >= 2000 && startY <= 2100)) {
      return { success: false, error: 'Escolha um mês válido para a primeira parcela.' };
    }

    const payDate = downPaymentDate || toLocalDateString(new Date());
    const createdAtStr = `${startY}-${pad2(startM)}-01 00:00:00`;

    const result = this.db.transaction(() => {
      // 1. Entrada, se houver: debita a conta e registra o lançamento já quitado
      let downPaymentTxId = null;
      if (downPay > 0) {
        this.db.prepare('UPDATE accounts SET balance = ROUND(balance - ?, 2) WHERE id = ?').run(downPay, downPaymentAccountId);

        const rDown = this.db.prepare(`
          INSERT INTO transactions (user_id, account_id, type, amount, description, date, payment_date, is_paid, is_avulso, notes)
          VALUES (?, ?, 'expense', ?, ?, ?, ?, 1, 1, ?)
        `).run(
          userId,
          downPaymentAccountId,
          downPay,
          downPaymentDescription(cardAcc.name, inv),
          payDate,
          payDate,
          notes || 'Entrada de renegociação/parcelamento de fatura'
        );
        downPaymentTxId = rDown.lastInsertRowid;
      }

      // 2. Item recorrente ANTES da fatura, para gravar o id exato em renegotiation_details
      const rRec = this.db.prepare(`
        INSERT INTO recurring_items (user_id, name, type, amount, category_id, account_id, due_day, is_priority, icon, color, notes, repeat_months, start_installment, created_at)
        VALUES (?, ?, 'expense', ?, NULL, ?, ?, 1, '🤝', '#f59e0b', ?, ?, 1, ?)
      `).run(
        userId,
        agreementName(cardAcc.name, inv),
        amountPerInstallment,
        cardAcc.id,
        // Nunca depois do fechamento: a parcela do mês precisa cair na fatura do mesmo mês
        Math.min(cardAcc.due_day || 10, cardClosingDay(cardAcc.closing_day, cardAcc.due_day)),
        notes || `Renegociação em ${count}x de R$ ${amountPerInstallment.toFixed(2)} da fatura ${invoiceRef(inv)}`,
        count,
        createdAtStr
      );
      const recurringItemId = rRec.lastInsertRowid;

      // 3. Fatura original e seus lançamentos ficam quitados pelo acordo
      const renegotiationSummary = JSON.stringify({
        originalAmount: inv.amount,
        downPayment: downPay,
        installmentsCount: count,
        installmentAmount: amountPerInstallment,
        totalFinanced: roundMoney(count * amountPerInstallment),
        interestAmount: roundMoney((count * amountPerInstallment + downPay) - inv.amount),
        recurringItemId,
        downPaymentTxId,
        renegotiatedAt: new Date().toISOString()
      });

      this.db.prepare(`
        UPDATE invoices
        SET is_paid = 1, is_renegotiated = 1, renegotiation_details = ?, payment_date = ?
        WHERE id = ?
      `).run(renegotiationSummary, payDate, invoiceId);

      this.db.prepare(`
        UPDATE transactions
        SET is_paid = 1, payment_date = ?
        WHERE invoice_id = ?
      `).run(payDate, invoiceId);

      return { recurringItemId, downPaymentTxId };
    })();

    // 4. Gera as parcelas do acordo, inclusive as de meses que já passaram
    this._generateRecurrencesUntilNow(startM, startY);

    const logMsg = `Fatura do cartão "${cardAcc.name}" (Ref: ${invoiceRef(inv)}, Valor: R$ ${inv.amount.toFixed(2)}) renegociada com sucesso em ${count}x de R$ ${amountPerInstallment.toFixed(2)}${downPay > 0 ? ` com entrada de R$ ${downPay.toFixed(2)}` : ''}.`;
    this.logEvent('invoice:renegotiate', logMsg, familyId);

    return { success: true, ...result };
  }

  reopenCardInvoice({ invoiceId, userId }) {
    const inv = this.db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
    if (!inv) return { success: false, error: 'Fatura não encontrada' };
    if (!inv.is_paid && !inv.is_renegotiated) {
      return { success: false, error: 'Esta fatura já está aberta' };
    }

    const cardAcc = this.db.prepare('SELECT * FROM accounts WHERE id = ?').get(inv.card_account_id);
    const familyId = this._userFamilyId(userId);

    let details = null;
    if (inv.renegotiation_details) {
      try { details = JSON.parse(inv.renegotiation_details); } catch (e) {}
    }
    details = details || {};

    // Fatura seguinte que perdeu o Saldo Rotativo e precisa ser recalculada
    let nextInvoice = null;

    this.db.transaction(() => {
      // 1. Pagamento normal ou parcial com débito em conta: estornar o valor pago
      if (!inv.is_renegotiated && inv.payment_account_id) {
        this.db.prepare('UPDATE accounts SET balance = ROUND(balance + ?, 2) WHERE id = ?').run(roundMoney(netAmount(inv)), inv.payment_account_id);

        // Se foi pagamento parcial, remover também o lançamento de Saldo Rotativo na fatura seguinte
        if (details.revolvingTxId) {
          this.db.prepare('DELETE FROM transactions WHERE id = ?').run(details.revolvingTxId);
          nextInvoice = { month: details.nextMonth, year: details.nextYear };
        } else {
          const deletedRot = this.db.prepare(`
            DELETE FROM transactions WHERE account_id = ? AND description = ? AND is_paid = 0
          `).run(inv.card_account_id, revolvingDescription(inv));
          if (deletedRot.changes > 0) nextInvoice = shiftMonth(inv.year, inv.month);
        }
      }

      // 2. Fatura renegociada: desfazer apenas a entrada e o acordo desta fatura.
      // Registros legados, sem ids gravados, são localizados pelo texto exato.
      if (inv.is_renegotiated) {
        const cardName = cardAcc ? cardAcc.name : '';

        const downTxs = details.downPaymentTxId
          ? this.db.prepare('SELECT * FROM transactions WHERE id = ?').all(details.downPaymentTxId)
          : this.db.prepare('SELECT * FROM transactions WHERE description = ? AND user_id = ?')
            .all(downPaymentDescription(cardName, inv), userId);

        for (const dTx of downTxs) {
          if (dTx.is_paid && dTx.account_id) {
            this.db.prepare('UPDATE accounts SET balance = ROUND(balance + ?, 2) WHERE id = ?').run(dTx.amount, dTx.account_id);
          }
          this.db.prepare('DELETE FROM transactions WHERE id = ?').run(dTx.id);
        }

        const agreements = details.recurringItemId
          ? this.db.prepare('SELECT id FROM recurring_items WHERE id = ?').all(details.recurringItemId)
          : this.db.prepare('SELECT id FROM recurring_items WHERE name = ? AND account_id = ?')
            .all(agreementName(cardName, inv), inv.card_account_id);

        for (const { id } of agreements) {
          this.db.prepare(`DELETE FROM transactions WHERE recurring_item_id = ? AND is_paid = 0`).run(id);
          this.db.prepare(`UPDATE transactions SET recurring_item_id = NULL WHERE recurring_item_id = ?`).run(id);
          this.db.prepare('DELETE FROM recurring_items WHERE id = ?').run(id);
        }
      }

      // 3. Fatura e lançamentos vinculados voltam a ficar em aberto
      this.db.prepare(`
        UPDATE invoices
        SET is_paid = 0,
            is_renegotiated = 0,
            renegotiation_details = NULL,
            payment_account_id = NULL,
            payment_date = NULL,
            penalty_amount = 0,
            discount_amount = 0
        WHERE id = ?
      `).run(invoiceId);

      // Multa e desconto de cada compra (ex.: parcela adiantada) são dela, não do pagamento: ficam
      this.db.prepare(`
        UPDATE transactions
        SET is_paid = 0,
            payment_date = NULL
        WHERE invoice_id = ?
      `).run(invoiceId);

      // 4. Gera as recorrências do mês (inclui parcelas de acordos de outras faturas) e recalcula
      // dentro da mesma transação (SAVEPOINT automático no better-sqlite3) para atomicidade total.
      this.generateMonthlyRecurrences(inv.month, inv.year);

      if (cardAcc) {
        this.recalculateCardInvoice({ invoiceId, userId });
        if (nextInvoice && nextInvoice.month && nextInvoice.year) {
          this.recalculateCardInvoiceByMonthYear(cardAcc.id, nextInvoice.month, nextInvoice.year);
        }
      }
    })();

    const logMsg = `Fatura do cartão "${cardAcc ? cardAcc.name : 'Cartão'}" (Ref: ${invoiceRef(inv)}) foi reaberta com sucesso e teve seus valores recalculados.`;
    this.logEvent('invoice:reopen', logMsg, familyId);

    return { success: true, message: 'Fatura reaberta com sucesso e valores recalculados!' };
  }

  recalculateCardInvoice({ invoiceId }) {
    const inv = this.db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
    if (!inv) return { success: false, error: 'Fatura não encontrada' };
    const cardAcc = this.db.prepare('SELECT * FROM accounts WHERE id = ?').get(inv.card_account_id);
    if (!cardAcc) return { success: false, error: 'Cartão não encontrado' };
    // Fatura paga guarda o valor que saiu da conta; mudar aqui faria a reabertura devolver outro valor
    if (inv.is_paid) return { success: true, amount: inv.amount };

    const { txs, totalAmount } = this._cycleInvoiceTransactions(cardAcc, inv.month, inv.year);
    this.db.prepare('UPDATE invoices SET amount = ? WHERE id = ?').run(totalAmount, invoiceId);
    this._linkTransactionsToInvoice(invoiceId, txs);

    return { success: true, amount: totalAmount };
  }

  /** Recalcula a fatura do cartão no mês/ano, se ela já existir. */
  recalculateCardInvoiceByMonthYear(cardAccountId, month, year) {
    const inv = this.db.prepare('SELECT id FROM invoices WHERE card_account_id = ? AND month = ? AND year = ?').get(cardAccountId, month, year);
    if (inv) this.recalculateCardInvoice({ invoiceId: inv.id });
  }

  payCardInvoicePartial({ invoiceId, paymentAccountId, paidAmount, nextMonthRevolvingRate = 5, userId }) {
    const inv = this.db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
    if (!inv) return { success: false, error: 'Fatura não encontrada' };
    if (inv.is_paid) return { success: false, error: 'Esta fatura já foi quitada' };

    const paid = parseFloat(paidAmount) || 0;
    if (paid <= 0 || paid >= inv.amount) {
      return { success: false, error: 'Valor de pagamento parcial inválido. Deve ser maior que zero e menor que o total da fatura.' };
    }

    const cardAcc = this.db.prepare('SELECT * FROM accounts WHERE id = ?').get(inv.card_account_id);

    const remainingBalance = inv.amount - paid;
    const rate = parseFloat(nextMonthRevolvingRate) || 0;
    const revolvingInterest = (remainingBalance * rate) / 100;
    const nextInvoiceCharge = round2(remainingBalance + revolvingInterest);

    const todayStr = toLocalDateString(new Date());
    const { month: nextMonth, year: nextYear } = shiftMonth(inv.year, inv.month);

    this.db.transaction(() => {
      this.db.prepare('UPDATE accounts SET balance = ROUND(balance - ?, 2) WHERE id = ?').run(paid, paymentAccountId);

      // O que faltou pagar entra como compra (rotativo) no primeiro dia do ciclo seguinte
      const nextCycle = getCardBillingCycle(cardAcc.closing_day, cardAcc.due_day, nextMonth, nextYear);
      const rRot = this.db.prepare(`
        INSERT INTO transactions (user_id, account_id, type, amount, description, date, is_paid, is_avulso, notes)
        VALUES (?, ?, 'expense', ?, ?, ?, 0, 1, ?)
      `).run(
        userId,
        inv.card_account_id,
        nextInvoiceCharge,
        revolvingDescription(inv),
        nextCycle.start,
        `Saldo remanescente: R$ ${remainingBalance.toFixed(2)} + Encargos (${rate}%): R$ ${revolvingInterest.toFixed(2)}`
      );

      const partialMeta = JSON.stringify({
        isPartialPayment: true,
        paidAmount: paid,
        remainingBalance: roundMoney(remainingBalance),
        revolvingTxId: rRot.lastInsertRowid,
        nextMonth,
        nextYear
      });

      this.db.prepare(`
        UPDATE invoices
        SET is_paid = 1, payment_account_id = ?, payment_date = ?, discount_amount = ?, renegotiation_details = ?
        WHERE id = ?
      `).run(paymentAccountId, todayStr, roundMoney(remainingBalance), partialMeta, invoiceId);

      this.db.prepare('UPDATE transactions SET is_paid = 1, payment_date = ? WHERE invoice_id = ?').run(todayStr, invoiceId);
    })();

    this.logAudit({
      userId,
      action: 'INVOICE_PARTIAL_PAY',
      entityType: 'invoice',
      entityId: invoiceId,
      description: `Pagamento parcial da fatura ${cardAcc.name} (${invoiceRef(inv)}): Pago R$ ${paid.toFixed(2)}, Rotativo R$ ${nextInvoiceCharge.toFixed(2)} para ${pad2(nextMonth)}/${nextYear}`,
      newValues: { invoiceId, paidAmount: paid, remainingBalance, nextInvoiceCharge, nextMonth, nextYear }
    });

    return { success: true, paidAmount: paid, remainingBalance, nextInvoiceCharge };
  }
};
