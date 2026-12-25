/**
 * src/database/accounts/db-bank-import.js
 * Extratos bancários OFX/CSV: leitura, importação em lote e conciliação com lançamentos existentes.
 */
const { parseOfx } = require('../importers/ofxParser');
const { parseCsv } = require('../importers/csvParser');
const { roundMoney } = require('../helpers/money');
const { toLocalDateString } = require('../helpers/dates');
const { notDeletedSql } = require('../helpers/queries');

const isEmptyList = (list) => !Array.isArray(list) || list.length === 0;

/** Nota de semelhança (0 a 100) entre um lançamento do app e um item do extrato. */
function matchScore(cand, { date, amount, words }) {
  let score = 0;

  // 1. Valor (50 pts)
  const amountDiff = Math.abs(Math.abs(cand.amount || 0) - amount);
  if (amountDiff < 0.01) score += 50;
  else if (amountDiff <= 1.00) score += 25;

  // 2. Data (30 pts)
  if (cand.date === date) {
    score += 30;
  } else {
    const diffDays = Math.abs((new Date(cand.date) - new Date(date)) / (1000 * 60 * 60 * 24));
    if (diffDays <= 1) score += 20;
    else if (diffDays <= 2) score += 10;
  }

  // 3. Descrição (20 pts)
  const candDesc = (cand.description || '').toLowerCase();
  const matchingWords = words.filter(w => candDesc.includes(w)).length;
  if (matchingWords > 0) {
    score += Math.min(20, Math.round((matchingWords / words.length) * 20));
  }
  return score;
}

module.exports = (Base) => class extends Base {
  parseOfxStatement(ofxString) {
    return parseOfx(ofxString);
  }

  parseCsvStatement(csvString) {
    return parseCsv(csvString);
  }

  /**
   * Grava um lançamento vindo do extrato e aplica o saldo com a mesma regra da quitação normal.
   * Cartão de crédito: compras entram pendentes (is_paid = 0) e NÃO mexem no saldo do cartão,
   * igual às compras lançadas no app; a baixa acontece no pagamento da fatura (db-card-invoices).
   */
  _insertStatementEntry(account, { userId, categoryId, type, amount, description, date, fitid, notes = null }) {
    const isCredit = account.type === 'credit';
    const row = {
      user_id: userId,
      account_id: account.id,
      category_id: categoryId || null,
      type: type === 'income' ? 'income' : 'expense',
      amount,
      description,
      date,
      is_paid: isCredit ? 0 : 1,
      payment_date: isCredit ? null : date,
      fitid,
      notes
    };
    this.db.prepare(`
      INSERT INTO transactions (
        user_id, account_id, category_id, type, amount, description, date, is_paid, is_avulso, payment_date, fitid, notes
      ) VALUES (
        @user_id, @account_id, @category_id, @type, @amount, @description, @date, @is_paid, 1, @payment_date, @fitid, @notes
      )
    `).run(row);
    this._applyBalanceEffects(this._txBalanceEffects(row), 1);
  }

  importBankTransactions({ userId, accountId, transactions }) {
    if (isEmptyList(transactions)) return { success: true, count: 0 };

    const acc = this.db.prepare('SELECT id, type FROM accounts WHERE id = ?').get(accountId);
    if (!acc) return { success: false, error: 'Conta não encontrada', count: 0 };

    const fitidExists = this.db.prepare('SELECT 1 FROM transactions WHERE account_id = ? AND fitid = ? LIMIT 1');

    let count = 0;
    let skippedDuplicates = 0;
    let skippedInvalid = 0;
    this.db.transaction(() => {
      for (const t of transactions) {
        const amount = roundMoney(Math.abs(Number(t.amount)));
        const validDate = typeof t.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date);
        if (!(amount > 0) || !validDate) { skippedInvalid++; continue; }

        // Deduplicação por FITID: reimportar o mesmo extrato não duplica lançamentos
        const fitid = String(t.fitid ?? '').trim() || null;
        if (fitid && fitidExists.get(accountId, fitid)) { skippedDuplicates++; continue; }

        this._insertStatementEntry(acc, {
          userId,
          categoryId: t.category_id,
          type: t.type,
          amount,
          description: t.description || 'Lançamento Importado',
          date: t.date,
          fitid
        });
        count++;
      }
    })();

    return { success: true, count, skippedDuplicates, skippedInvalid };
  }

  /** Sugere, para cada item do extrato, o lançamento existente mais parecido (nota mínima 50). Não grava nada. */
  reconcileOfxTransactions({ accountId, transactions }) {
    if (isEmptyList(transactions)) return [];

    const acc = this.db.prepare('SELECT 1 FROM accounts a JOIN users u ON a.user_id = u.id WHERE a.id = ?').get(accountId);
    if (!acc) return [];

    return transactions.map(item => {
      const date = item.date || toLocalDateString();
      const amount = Math.abs(Number(item.amount) || 0);
      const type = item.type || (Number(item.amount) < 0 ? 'expense' : 'income');
      const words = (item.description || item.memo || '').toLowerCase().trim().split(/\s+/).filter(w => w.length > 2);

      // Janela de +- 3 dias
      // "YYYY-MM-DD" é lido como meia-noite LOCAL (new Date('YYYY-MM-DD') seria UTC e
      // recuaria um dia no Brasil); a janela também é formatada em data local.
      const d = /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? new Date(`${date}T00:00:00`) : new Date(date);
      const dMin = new Date(d); dMin.setDate(dMin.getDate() - 3);
      const dMax = new Date(d); dMax.setDate(dMax.getDate() + 3);

      const candidates = this.db.prepare(`
        SELECT t.*, c.name as category_name, c.color as category_color, c.icon as category_icon
        FROM transactions t
        LEFT JOIN categories c ON t.category_id = c.id
        WHERE ${notDeletedSql('t')} AND t.account_id = ? AND t.type = ? AND t.date >= ? AND t.date <= ?
      `).all(accountId, type, toLocalDateString(dMin), toLocalDateString(dMax));

      let best = null;
      for (const cand of candidates) {
        const score = matchScore(cand, { date, amount, words });
        if (score >= 50 && score > (best ? best.match_score : 0)) best = { ...cand, match_score: score };
      }

      return {
        fitid: item.fitid || item.id || `ofx_${Date.now()}_${Math.random()}`,
        date,
        amount,
        type,
        description: item.description || item.memo || 'Lançamento Bancário',
        match_candidate: best,
        suggested_action: best ? 'match' : 'create'
      };
    });
  }

  executeReconciliation({ accountId, reconciliations, userId }) {
    if (isEmptyList(reconciliations)) return { success: true, matchedCount: 0, createdCount: 0 };

    const acc = this.db.prepare('SELECT a.*, u.family_id FROM accounts a JOIN users u ON a.user_id = u.id WHERE a.id = ?').get(accountId);
    if (!acc) return { success: false, error: 'Conta não encontrada' };

    let matchedCount = 0;
    let createdCount = 0;

    this.db.transaction(() => {
      for (const rec of reconciliations) {
        const fitid = rec.fitid ? String(rec.fitid).trim() : null;

        if (rec.action === 'match' && rec.candidateId) {
          // Só lançamentos da própria conta conciliada (é de onde saem as sugestões)
          const cand = this.db.prepare(`SELECT * FROM transactions WHERE id = ? AND account_id = ? AND ${notDeletedSql()}`).get(rec.candidateId, accountId);
          if (!cand) continue;
          this.db.prepare(`
            UPDATE transactions
            SET is_paid = 1, payment_date = COALESCE(payment_date, ?), fitid = COALESCE(fitid, ?), notes = COALESCE(notes, '') || ?
            WHERE id = ?
          `).run(rec.date, fitid, ` [CONCILIADO OFX: ${fitid || ''}]`, rec.candidateId);
          // Se estava pendente, a conciliação é a quitação: aplica o efeito no saldo
          if (cand.is_paid !== 1) {
            this._applyBalanceEffects(this._txBalanceEffects({ ...cand, is_paid: 1 }), 1);
          }
          matchedCount++;
        } else if (rec.action === 'create') {
          const amount = roundMoney(Math.abs(Number(rec.amount) || 0));
          if (!(amount > 0)) continue;
          this._insertStatementEntry(acc, {
            userId: userId || acc.user_id,
            categoryId: rec.categoryId,
            type: rec.type,
            amount,
            description: rec.description || 'Lançamento Conciliado',
            date: rec.date,
            fitid,
            notes: `[IMPORTADO VIA CONCILIAÇÃO OFX: ${fitid || ''}]`
          });
          createdCount++;
        }
      }
    })();

    this.logAudit({
      userId: userId || acc.user_id,
      familyId: acc.family_id,
      action: 'BANK_RECONCILIATION',
      entityType: 'account',
      entityId: accountId,
      description: `Conciliação bancária na conta "${acc.name}": ${matchedCount} vinculados, ${createdCount} novos lançamentos criados.`,
      newValues: { accountId, matchedCount, createdCount }
    });

    return {
      success: true,
      matchedCount,
      createdCount,
      message: `Conciliação concluída: ${matchedCount} lançamento(s) vinculados e ${createdCount} criado(s)!`
    };
  }
};
