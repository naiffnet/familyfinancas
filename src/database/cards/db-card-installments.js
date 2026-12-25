/**
 * src/database/cards/db-card-installments.js
 * Antecipação de parcelas do cartão. Há dois caminhos:
 *  - anticipateCardInstallments: traz lançamentos já existentes para a fatura escolhida;
 *  - getAdvanceableInstallments/advanceInstallments: encurta a série (recurring_items) e lança
 *    as parcelas adiantadas em uma única cobrança.
 * O recálculo das faturas (recalculateCardInvoice*) fica em db-card-invoices.js.
 */
const { getCardBillingCycle, pad2 } = require('../helpers/dates');
const { roundMoney } = require('../helpers/money');
const { installmentAt } = require('../services/recurring-generator');

/** Parcela atual e quantas faltam, dados os meses desde o início da série (mínimo 0). */
function installmentProgress(item, monthsSinceStart) {
  const current = Math.min(item.repeat_months, (item.start_installment || 1) + Math.max(0, monthsSinceStart));
  return { current, remaining: Math.max(0, item.repeat_months - current) };
}

module.exports = (Base) => class extends Base {
  anticipateCardInstallments({ cardAccountId, transactionIds, targetMonth, targetYear, discountAmount = 0, userId }) {
    const cardAcc = this.db.prepare('SELECT * FROM accounts WHERE id = ?').get(cardAccountId);
    if (!cardAcc) return { success: false, error: 'Cartão de crédito não encontrado' };

    if (!Array.isArray(transactionIds) || transactionIds.length === 0) {
      return { success: false, error: 'Nenhuma parcela selecionada para antecipação.' };
    }

    const tM = parseInt(targetMonth, 10);
    const tY = parseInt(targetYear, 10);
    const targetDate = getCardBillingCycle(cardAcc.closing_day, cardAcc.due_day, tM, tY).end;

    const discount = roundMoney(parseFloat(discountAmount) || 0);
    const previousInvoiceIds = new Set();

    const totalAnticipated = this.db.transaction(() => {
      const eligible = [];
      for (const txId of transactionIds) {
        const tx = this.db.prepare('SELECT * FROM transactions WHERE id = ? AND account_id = ?').get(txId, cardAccountId);
        if (tx && tx.is_paid === 0) eligible.push(tx);
      }

      // Rateia o desconto em centavos inteiros; a última parcela absorve a sobra
      const totalCents = Math.round(discount * 100);
      if (discount > roundMoney(eligible.reduce((sum, tx) => sum + tx.amount, 0))) return null;
      const n = eligible.length;
      const baseCents = n > 0 ? Math.floor(totalCents / n) : 0;
      const remainderCents = totalCents - baseCents * n;

      let total = 0;
      eligible.forEach((tx, i) => {
        const shareDiscount = (baseCents + (i === n - 1 ? remainderCents : 0)) / 100;
        total = roundMoney(total + tx.amount);
        if (tx.invoice_id) previousInvoiceIds.add(tx.invoice_id);
        // invoice_id = NULL: a parcela sai da fatura antiga. Sem isso, pagar a fatura antiga
        // (ainda inexistente a de destino) marcaria como pagas parcelas já antecipadas.
        // Saindo do mês de origem, a parcela se solta da série e deixa um marcador (is_avulso = 2)
        // no lugar; sem ele o gerador criaria a mesma parcela de novo e ela seria cobrada em dobro.
        if (tx.recurring_item_id && String(tx.date).slice(0, 7) !== targetDate.slice(0, 7)) {
          this.db.prepare(`
            INSERT INTO transactions (user_id, account_id, category_id, recurring_item_id, type, amount, description, date, competence_date, is_paid, is_avulso)
            VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, 0, 2)
          `).run(tx.user_id, tx.account_id, tx.category_id, tx.recurring_item_id, tx.type, `[ADIANTADA] ${tx.description}`, tx.date, tx.competence_date);
          this.db.prepare('UPDATE transactions SET recurring_item_id = NULL, is_avulso = 1 WHERE id = ?').run(tx.id);
        }
        this.db.prepare(`
          UPDATE transactions
          SET date = ?, invoice_id = NULL, discount_amount = ROUND(COALESCE(discount_amount, 0) + ?, 2)
          WHERE id = ?
        `).run(targetDate, shareDiscount, tx.id);
      });
      return total;
    })();

    if (totalAnticipated === null) return { success: false, error: 'O desconto não pode ser maior que a soma das parcelas.' };

    // Recalcula as faturas abertas de onde as parcelas saíram e a fatura de destino.
    for (const oldInvoiceId of previousInvoiceIds) {
      const oldInv = this.db.prepare('SELECT is_paid FROM invoices WHERE id = ?').get(oldInvoiceId);
      if (oldInv && !oldInv.is_paid) this.recalculateCardInvoice({ invoiceId: oldInvoiceId, userId });
    }
    this.recalculateCardInvoiceByMonthYear(cardAccountId, tM, tY);

    this.logAudit({
      userId,
      action: 'CARD_ANTICIPATION',
      entityType: 'invoice',
      entityId: cardAccountId,
      description: `Antecipou ${transactionIds.length} parcelas (Total: R$ ${totalAnticipated.toFixed(2)}, Desc: R$ ${discount.toFixed(2)}) para a fatura de ${pad2(tM)}/${tY}`,
      newValues: { cardAccountId, transactionIds, targetMonth: tM, targetYear: tY, discountAmount: discount }
    });

    return { success: true, totalAnticipated, discountApplied: discount };
  }

  getAdvanceableInstallments(cardAccountId) {
    const cardAcc = this.db.prepare('SELECT * FROM accounts WHERE id = ? AND type = \'credit\'').get(cardAccountId);
    if (!cardAcc) return [];

    const recurring = this.db.prepare(`
      SELECT ri.*, c.name as category_name, c.color as category_color, c.icon as category_icon
      FROM recurring_items ri
      LEFT JOIN categories c ON ri.category_id = c.id
      WHERE ri.account_id = ? AND ri.repeat_months > 1
    `).all(cardAccountId);

    const now = new Date();

    return recurring.map(item => {
      const created = new Date(item.created_at || now);
      const monthsSinceStart = (now.getFullYear() - created.getFullYear()) * 12 + (now.getMonth() - created.getMonth());
      const { current, remaining } = installmentProgress(item, monthsSinceStart);

      return {
        id: item.id,
        name: item.name,
        amount: item.amount,
        repeat_months: item.repeat_months,
        current_installment: current,
        remaining_installments: remaining,
        category_name: item.category_name || 'Geral',
        category_color: item.category_color || '#3b82f6',
        category_icon: item.category_icon || '🏷️',
        due_day: item.due_day
      };
    }).filter(i => i.remaining_installments > 0);
  }

  advanceInstallments({ cardAccountId, recurringItemId, countToAdvance, discountRateMonthly = 0, currentMonth, currentYear, userId }) {
    const item = this.db.prepare('SELECT * FROM recurring_items WHERE id = ? AND account_id = ?').get(recurringItemId, cardAccountId);
    if (!item) return { success: false, error: 'Item parcelado não encontrado' };

    const cardAcc = this.db.prepare('SELECT a.*, u.family_id FROM accounts a JOIN users u ON a.user_id = u.id WHERE a.id = ?').get(cardAccountId);
    if (!cardAcc) return { success: false, error: 'Cartão de crédito não encontrado' };

    const targetM = currentMonth || (new Date().getMonth() + 1);
    const targetY = currentYear || new Date().getFullYear();

    // Parcela atual e restantes reais (nunca exceder o que falta). Sem created_at legível, a
    // série conta a partir do próprio mês alvo, por isso não usa monthsSinceCreation().
    const parts = String(item.created_at || '').split('-');
    const createdYear = parseInt(parts[0], 10) || targetY;
    const createdMonth = parseInt(parts[1], 10) || targetM;
    const { current, remaining } = installmentProgress(item, (targetY - createdYear) * 12 + (targetM - createdMonth));

    const count = Math.min(parseInt(countToAdvance, 10) || 1, remaining);
    if (count <= 0) return { success: false, error: 'Nenhuma parcela restante para antecipar' };

    const rate = Math.max(0, parseFloat(discountRateMonthly) || 0) / 100;
    const nominalAmountTotal = roundMoney(count * item.amount);
    let presentValueTotal = 0;
    for (let k = 1; k <= count; k++) {
      presentValueTotal += rate > 0 ? (item.amount / Math.pow(1 + rate, k)) : item.amount;
    }

    const finalChargeAmount = roundMoney(presentValueTotal);
    const discountTotal = roundMoney(nominalAmountTotal - finalChargeAmount);
    const cycle = getCardBillingCycle(cardAcc.closing_day, cardAcc.due_day, targetM, targetY);

    this.db.transaction(() => {
      // 1. Inserir lançamento de antecipação com valor nominal em amount e desconto em discount_amount (líquido = valor presente)
      this.db.prepare(`
        INSERT INTO transactions (user_id, account_id, category_id, amount, description, date, type, is_paid, is_avulso, notes, discount_amount)
        VALUES (?, ?, ?, ?, ?, ?, 'expense', 0, 0, ?, ?)
      `).run(
        userId || cardAcc.user_id,
        cardAccountId,
        item.category_id,
        nominalAmountTotal,
        `⚡ Antecipação ${count}x "${item.name}"`,
        cycle.start,
        `Antecipação de ${count} parcelas no valor nominal de R$ ${nominalAmountTotal.toFixed(2)} com desconto de R$ ${discountTotal.toFixed(2)} (${(rate * 100).toFixed(2)}% a.m.)`,
        discountTotal
      );

      // 2. Reduzir repeat_months sem NUNCA zerar (0 = infinito); se encerrou na atual, desativar série
      const newRepeatMonths = Math.max(current, item.repeat_months - count);
      const newIsActive = newRepeatMonths <= current ? 0 : item.is_active;
      this.db.prepare(`
        UPDATE recurring_items
        SET repeat_months = ?, is_active = ?
        WHERE id = ?
      `).run(newRepeatMonths, newIsActive, item.id);

      // Meses futuros já abertos na tela têm a parcela lançada: some com as que foram adiantadas
      const generated = this.db.prepare(`
        SELECT id, date FROM transactions
        WHERE recurring_item_id = ? AND (is_paid = 0 OR is_paid IS NULL) AND is_avulso != 2
      `).all(item.id);
      for (const t of generated) {
        const [y, m] = String(t.date).split('-').map(n => parseInt(n, 10));
        const isFuture = y * 12 + m > Number(targetY) * 12 + Number(targetM);
        if (isFuture && installmentAt({ ...item, repeat_months: newRepeatMonths }, y, m) === null) {
          this.db.prepare('DELETE FROM transactions WHERE id = ?').run(t.id);
        }
      }

      // 3. Recalcular fatura atual
      this.recalculateCardInvoiceByMonthYear(cardAccountId, targetM, targetY);
    })();

    this.logAudit({
      userId: userId || cardAcc.user_id,
      familyId: cardAcc.family_id,
      action: 'INSTALLMENT_ADVANCE',
      entityType: 'card_invoice',
      entityId: cardAccountId,
      description: `Antecipou ${count}x parcelas de "${item.name}" no cartão ${cardAcc.name}. Valor nominal: R$ ${nominalAmountTotal.toFixed(2)}, Valor com desconto: R$ ${finalChargeAmount.toFixed(2)} (Economia: R$ ${discountTotal.toFixed(2)})`,
      newValues: { cardAccountId, recurringItemId, count, nominalAmountTotal, finalChargeAmount, discountTotal }
    });

    return {
      success: true,
      countAdvanced: count,
      nominalAmountTotal,
      finalChargeAmount,
      discountTotal,
      message: `${count} parcela(s) antecipada(s) com sucesso na fatura atual!`
    };
  }
};
