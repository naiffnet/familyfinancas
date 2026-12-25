/**
 * src/database/sync/db-dedup.js
 * Motor anti-duplicidade heurístico: pontuação de similaridade, busca de pares, mesclagem e histórico.
 */
const { toLocalDateString } = require('../helpers/dates');
const { hidePrivateSql, notDeletedSql } = require('../helpers/queries');

// Palavras que aparecem em qualquer extrato e não distinguem um gasto do outro.
// Sem acento: a comparação é feita sobre o texto já normalizado.
const STOPWORDS = new Set([
  'pix', 'ted', 'doc', 'pagamento', 'pagto', 'pgto', 'compra', 'cartao', 'debito', 'credito',
  'transf', 'transferencia', 'banco', 'bancario', 'bancaria', 'recibo', 'fatura', 'boleto',
  'via', 'de', 'do', 'da', 'dos', 'das', 'para', 'em', 'no', 'na', 'nos', 'nas', 'com', 'ou',
  'estorno', 'lancamento', 'tarifa', 'tar', 'iof', 'aut', 'auto', 'sa', 'ltda', 'me', 'epp'
]);

function normalizeText(text) {
  if (!text) return '';
  return text.toString().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function descriptionTokens(text) {
  return normalizeText(text).split(' ').filter(w => w.length >= 2 && !STOPWORDS.has(w));
}

/** Lê "3/10", "parc 3/10" ou "3 de 10" na descrição. */
function extractInstallment(text) {
  if (!text) return null;
  const m = text.match(/(?:parc\.?|parcela)?\s*(\d{1,2})\s*(?:\/|\s+de\s+)\s*(\d{1,2})/i);
  return m ? { current: parseInt(m[1], 10), total: parseInt(m[2], 10) } : null;
}

/** Semelhança dos textos (Jaccard): termo igual vale 1; prefixo de 4+ letras ('supermerc' em 'supermercado'), 0.8. */
function textSimilarity(rawA, rawB) {
  const setA = new Set(descriptionTokens(rawA));
  const setB = new Set(descriptionTokens(rawB));

  if (setA.size === 0 || setB.size === 0) {
    return rawA && rawB && normalizeText(rawA) === normalizeText(rawB) ? 1.0 : 0;
  }

  let matches = 0;
  for (const tA of setA) {
    if (setB.has(tA)) {
      matches++;
    } else if ([...setB].some(tB => tA.length >= 4 && tB.length >= 4 && (tA.startsWith(tB) || tB.startsWith(tA)))) {
      matches += 0.8;
    }
  }
  return matches / new Set([...setA, ...setB]).size;
}

/** Titulares do lançamento: quem lançou e o dono da conta. */
const ownersOf = (tx) => [tx.user_id, tx.account_user_id].filter(Boolean);

const isWeekend = (day) => day >= 5 || day === 0; // sexta a domingo
const isEarlyWeek = (day) => day === 1 || day === 2;

const confidenceOf = (score) => (score >= 95 ? 'exact' : (score >= 80 ? 'high' : 'medium'));

const FAMILY_TX_SQL = `
  SELECT t.*, u.name as user_name, u.avatar_color as user_avatar_color, a.name as account_name, a.user_id as account_user_id, c.name as category_name, r.name as recurring_name
  FROM transactions t
  JOIN users u ON t.user_id = u.id
  LEFT JOIN accounts a ON t.account_id = a.id
  LEFT JOIN categories c ON t.category_id = c.id
  LEFT JOIN recurring_items r ON t.recurring_item_id = r.id
  WHERE u.family_id = ? AND ${notDeletedSql('t')}
`;

module.exports = (Base) => class extends Base {
  /** Pontua de 0 a 100 a chance de dois lançamentos serem o mesmo. 0 = descartado por alguma regra. */
  calculateSimilarity(txA, txB) {
    if (!txA || !txB) return 0;
    if (txA.type !== txB.type) return 0;

    const isIncome = txA.type === 'income';
    const hasBothAccounts = !!(txA.account_id && txB.account_id);
    const hasDifferentAccounts = hasBothAccounts && txA.account_id !== txB.account_id;

    // Receitas de titulares diferentes em contas diferentes são rendas independentes de cada familiar.
    if (isIncome && hasDifferentAccounts) {
      const ownersB = ownersOf(txB);
      if (!ownersOf(txA).some(id => ownersB.includes(id))) return 0;
    }

    const rawA = txA.description || txA.recurring_name || txA.rec_name || '';
    const rawB = txB.description || txB.recurring_name || txB.rec_name || '';
    const textScore = textSimilarity(rawA, rawB);

    // Despesas em contas diferentes e sem termos em comum são gastos distintos.
    if (!isIncome && hasDifferentAccounts
      && textScore < 0.25 && !txA.recurring_item_id && !txB.recurring_item_id) {
      return 0;
    }

    // Parcelas diferentes do mesmo produto (2/10 e 3/10) não são duplicata.
    const instA = extractInstallment(rawA);
    const instB = extractInstallment(rawB);
    if (instA && instB && instA.current !== instB.current) return 0;

    let score = 0;

    // Proximidade de datas
    if (!txA.date || !txB.date) return 0;
    const dtA = new Date(txA.date + 'T12:00:00Z');
    const dtB = new Date(txB.date + 'T12:00:00Z');
    if (isNaN(dtA.getTime()) || isNaN(dtB.getTime())) return 0;

    const diffDays = Math.abs(dtA.getTime() - dtB.getTime()) / (1000 * 60 * 60 * 24);
    const dayA = dtA.getUTCDay();
    const dayB = dtB.getUTCDay();
    // Compra de sexta a domingo que o banco só compensa na segunda ou terça.
    const isWeekendComp = (isWeekend(dayA) && isEarlyWeek(dayB)) || (isWeekend(dayB) && isEarlyWeek(dayA));

    if (diffDays === 0) {
      score += 35;
    } else if (diffDays <= 1) {
      score += 28;
    } else if (diffDays <= 2) {
      score += 20;
    } else if (diffDays <= 4 && isWeekendComp) {
      score += 25;
    } else if (diffDays <= 3) {
      score += 10;
    } else {
      return 0;
    }

    // Proximidade de valores
    const vA = Math.abs(Number(txA.amount) || 0);
    const vB = Math.abs(Number(txB.amount) || 0);
    if (vA <= 0 || vB <= 0) return 0;

    const diffAmount = Math.abs(vA - vB);
    const diffPct = diffAmount / Math.max(vA, vB);

    if (diffAmount === 0) {
      score += 40;
    } else if (diffAmount <= 1.00) {
      score += 35;
    } else if (diffPct <= 0.02 || diffAmount <= 2.50) {
      score += 30;
    } else if (diffPct <= 0.05) {
      score += 20;
    } else {
      return 0;
    }

    score += Math.round(textScore * 25);

    // Mesma parcela (o número atual já foi conferido acima)
    if (instA && instB && instA.total === instB.total) score += 15;

    // Mesma despesa fixa
    if (txA.recurring_item_id && txA.recurring_item_id === txB.recurring_item_id) score += 20;

    if (hasBothAccounts) score += hasDifferentAccounts ? -15 : 10;

    // Mesmo usuário lançando
    if (txA.user_id && txA.user_id === txB.user_id) score += 5;

    return Math.max(0, Math.min(100, score));
  }

  /** Antes de salvar um lançamento: existe na família algum parecido (janela de 4 dias)? */
  checkDuplicateCandidate({ familyId, amount, date, description, accountId, type = 'expense', userId = null, excludeId = null }) {
    if (!familyId || !amount || !date) return { hasDuplicate: false };
    const targetAmount = Math.abs(Number(amount) || 0);
    if (targetAmount <= 0) return { hasDuplicate: false };

    const ownOnly = this._onlyOwnUserId();
    const candidates = this.db.prepare(`
      ${FAMILY_TX_SQL}${hidePrivateSql('t', userId)}
        AND (? IS NULL OR t.user_id = ?)
        AND abs(julianday(t.date) - julianday(?)) <= 4
        AND (? IS NULL OR t.id != ?)
      ORDER BY t.date DESC
      LIMIT 30
    `).all(familyId, ownOnly, ownOnly, date, excludeId, excludeId);

    const account = accountId ? this.db.prepare('SELECT user_id FROM accounts WHERE id = ?').get(accountId) : null;

    const virtualTx = {
      type,
      amount: targetAmount,
      date,
      description: description || '',
      account_id: accountId || null,
      user_id: userId || null,
      account_user_id: (account && account.user_id) || userId || null
    };

    let bestMatch = null;
    let highestScore = 0;
    for (const cand of candidates) {
      const score = this.calculateSimilarity(virtualTx, cand);
      if (score > highestScore) {
        highestScore = score;
        bestMatch = cand;
      }
    }

    if (highestScore < 65) return { hasDuplicate: false };
    return {
      hasDuplicate: true,
      score: highestScore,
      confidence: confidenceOf(highestScore),
      candidate: {
        id: bestMatch.id,
        user_name: bestMatch.user_name,
        user_avatar_color: bestMatch.user_avatar_color,
        account_name: bestMatch.account_name,
        date: bestMatch.date,
        amount: bestMatch.amount,
        description: bestMatch.description,
        is_paid: bestMatch.is_paid
      }
    };
  }

  findPotentialDuplicates({ familyId, daysWindow = 60, minScore = 65, userId = null, accountId = null }) {
    userId = this._onlyOwnUserId() || userId;
    const minDate = toLocalDateString(new Date(Date.now() - daysWindow * 24 * 60 * 60 * 1000));

    let query = `${FAMILY_TX_SQL}${hidePrivateSql('t', userId)} AND t.date >= ?`;
    const params = [familyId, minDate];

    if (userId) {
      query += ` AND t.user_id = ?`;
      params.push(userId);
    }
    if (accountId) {
      query += ` AND t.account_id = ?`;
      params.push(accountId);
    }

    query += ` ORDER BY t.date DESC, t.amount DESC`;

    const txs = this.db.prepare(query).all(...params);
    const duplicates = [];
    // Pares que a pessoa já disse serem gastos diferentes não voltam a aparecer
    const pairKey = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
    const dismissed = new Set(this.db.prepare(`
      SELECT primary_tx_id a, duplicate_tx_id b FROM sync_conflicts WHERE family_id = ? AND status = 'dismissed'
    `).all(familyId).map(({ a, b }) => pairKey(a, b)));

    for (let i = 0; i < txs.length; i++) {
      for (let j = i + 1; j < txs.length; j++) {
        if (dismissed.has(pairKey(txs[i].id, txs[j].id))) continue;
        const score = this.calculateSimilarity(txs[i], txs[j]);
        if (score >= minScore) {
          duplicates.push({ score, confidence: confidenceOf(score), tx1: txs[i], tx2: txs[j] });
        }
      }
    }

    return duplicates.sort((a, b) => b.score - a.score);
  }

  mergeDuplicateTransactions({ primaryTxId, duplicateTxId, userId }) {
    if (!primaryTxId || !duplicateTxId || Number(primaryTxId) === Number(duplicateTxId)) {
      return { success: false, error: 'IDs inválidos para mesclagem.' };
    }
    const primary = this.db.prepare(`SELECT * FROM transactions WHERE id = ?`).get(primaryTxId);
    const duplicate = this.db.prepare(`SELECT * FROM transactions WHERE id = ?`).get(duplicateTxId);

    if (!primary || !duplicate) {
      return { success: false, error: 'Lançamento não encontrado para mesclagem.' };
    }
    if (primary.is_deleted === 1 || duplicate.is_deleted === 1) {
      return { success: false, error: 'Um dos lançamentos já foi excluído ou mesclado anteriormente.' };
    }

    this.db.transaction(() => {
      if (duplicate.is_paid === 1) {
        // 1. Reverte o efeito da duplicata no saldo (respeitando cartão/transferência/multa/desconto)
        this._applyBalanceEffects(this._txBalanceEffects(duplicate), -1);

        // 2. Só a duplicata estava paga: promove o primário a pago e aplica seu efeito no saldo
        if (primary.is_paid === 0) {
          this.db.prepare(`
            UPDATE transactions 
            SET is_paid = 1, payment_date = ?, updated_at = datetime('now') 
            WHERE id = ?
          `).run(duplicate.payment_date || duplicate.date, primaryTxId);
          this._applyBalanceEffects(this._txBalanceEffects({ ...primary, is_paid: 1 }), 1);
        }
      }

      // 3. Marca duplicata como deletada (soft-delete) para sincronização limpa
      this.db.prepare(`
        UPDATE transactions 
        SET is_deleted = 1, updated_at = datetime('now'), description = description || ' [Mesclado com #' || ? || ']' 
        WHERE id = ?
      `).run(primaryTxId, duplicateTxId);

      // 4. Atualiza eventuais registros de conflitos pendentes
      this._setConflictStatus('merged', primaryTxId, duplicateTxId);
    })();

    // A duplicata saiu da conta: se estava numa fatura de cartão em aberto, o total precisa
    // ser recalculado agora (e não só quando alguém reabrir a tela de faturas).
    if (duplicate.invoice_id) {
      const inv = this.db.prepare('SELECT is_paid FROM invoices WHERE id = ?').get(duplicate.invoice_id);
      if (inv && !inv.is_paid) this.recalculateCardInvoice({ invoiceId: duplicate.invoice_id, userId });
    }

    return { success: true, primaryId: primaryTxId, mergedId: duplicateTxId };
  }

  mergeBatchTransactions({ pairs, userId }) {
    if (!Array.isArray(pairs) || pairs.length === 0) {
      return { success: false, mergedCount: 0 };
    }
    let mergedCount = 0;
    this.db.transaction(() => {
      for (const pair of pairs) {
        const primaryTxId = pair.primaryTxId || pair.tx1_id || pair.tx1Id;
        const duplicateTxId = pair.duplicateTxId || pair.tx2_id || pair.tx2Id;
        if (this.mergeDuplicateTransactions({ primaryTxId, duplicateTxId, userId }).success) mergedCount++;
      }
    })();
    return { success: true, mergedCount };
  }

  /** Grava a decisão sobre o par, em qualquer ordem de primário/duplicata. */
  _setConflictStatus(status, txIdA, txIdB) {
    const { changes } = this.db.prepare(`
      UPDATE sync_conflicts 
      SET status = ?, updated_at = datetime('now') 
      WHERE (primary_tx_id = ? AND duplicate_tx_id = ?) OR (primary_tx_id = ? AND duplicate_tx_id = ?)
    `).run(status, txIdA, txIdB, txIdB, txIdA);
    if (changes > 0) return;
    this.db.prepare(`
      INSERT INTO sync_conflicts (family_id, primary_tx_id, duplicate_tx_id, status)
      SELECT u.family_id, t.id, ?, ? FROM transactions t JOIN users u ON t.user_id = u.id
      WHERE t.id = ? AND u.family_id IS NOT NULL
    `).run(txIdB, status, txIdA);
  }

  dismissDuplicateConflict({ conflictId, primaryTxId, duplicateTxId }) {
    if (conflictId) {
      this.db.prepare(`UPDATE sync_conflicts SET status = 'dismissed', updated_at = datetime('now') WHERE id = ?`).run(conflictId);
    } else if (primaryTxId && duplicateTxId) {
      this._setConflictStatus('dismissed', primaryTxId, duplicateTxId);
    }
    return { success: true };
  }

  getDeduplicationHistory({ familyId, limit = 50 }) {
    const ownOnly = this._onlyOwnUserId();
    return this.db.prepare(`
      SELECT sc.*, 
             t1.description as tx1_desc, t1.amount as tx1_amount, t1.date as tx1_date,
             t2.description as tx2_desc, t2.amount as tx2_amount, t2.date as tx2_date
      FROM sync_conflicts sc
      LEFT JOIN transactions t1 ON sc.primary_tx_id = t1.id
      LEFT JOIN transactions t2 ON sc.duplicate_tx_id = t2.id
      WHERE sc.family_id = ? AND (? IS NULL OR (t1.user_id = ? AND t2.user_id = ?))${hidePrivateSql('t1', ownOnly)}${hidePrivateSql('t2', ownOnly)}
      ORDER BY sc.updated_at DESC
      LIMIT ?
    `).all(familyId, ownOnly, ownOnly, ownOnly, limit);
  }
};
