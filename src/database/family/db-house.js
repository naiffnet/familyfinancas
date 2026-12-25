/**
 * src/database/family/db-house.js
 * Espaço reservado dos filhos e a ajuda com a casa. O filho marca o que foi para a casa (uma conta
 * que pagou ou um dinheiro que entregou) e o responsável confere. A família só vê o que foi marcado.
 * Também o resumo da casa, na medida que o responsável escolher para cada filho, e os passeios divididos por pessoa.
 */
const { monthParams, toLocalDateString } = require('../helpers/dates');
const { netAmount, roundMoney } = require('../helpers/money');
const { inMonthSql, netAmountSql, notDeletedSql, ownerSql, PRIVATE_USERS_SQL } = require('../helpers/queries');

/** O que é da casa: nem o próprio filho vê o gasto reservado dele somado aqui. */
const HOUSE_ONLY = ` AND ${ownerSql('t')} NOT IN ${PRIVATE_USERS_SQL}`;
const fail = (error) => ({ success: false, error });
// O que vai para um cofrinho da família não conta no combinado do mês com a casa
const sumOf = (items, status) => roundMoney(items.filter(i => i.status === status && !i.goal_id).reduce((sum, i) => sum + i.amount, 0));

module.exports = (Base) => class extends Base {
  /** O que esta pessoa anota é só dela? Vale para filhos (perfis 3 e 4) com o espaço reservado ligado. */
  isPrivateMember(userId) {
    return !!userId && !!this.db.prepare(`SELECT 1 WHERE ? IN ${PRIVATE_USERS_SQL}`).get(Number(userId));
  }

  _houseItems(userId, month, year) {
    return this.db.prepare(`
      SELECT id, user_id, kind, amount, description, date, status, note, transaction_id, goal_id,
        (SELECT name FROM goals WHERE id = goal_id) AS goal_name
      FROM house_contributions WHERE user_id = ? AND ${inMonthSql()} ORDER BY date DESC, id DESC
    `).all(userId, ...monthParams(month, year));
  }

  _houseTotals(items, target) {
    return { target: Number(target) || 0, approved: sumOf(items, 'approved'), pending: sumOf(items, 'pending') };
  }

  /** Tela de qualquer filho. Sem espaço reservado vem só a parte da casa; com ele, também o combinado, o que já marcou e os gastos dele que ainda pode marcar. */
  getMyHouse({ userId, month, year }) {
    const perms = this.getUserPermissions(userId);
    const isPrivate = this.isPrivateMember(userId);
    const { family_id: familyId, profile_type: profile } = this.db.prepare('SELECT family_id, profile_type FROM users WHERE id = ?').get(userId);
    const level = profile <= 2 ? 2 : perms.show_house;
    const shared = {
      enabled: isPrivate,
      goals: this.getGoals(userId).filter(g => g.is_family),
      house: level ? this._houseSummary(familyId, month, year, level === 2) : null,
    };
    const items = this._houseItems(userId, month, year);
    if (!isPrivate) return { ...shared, items };
    const expenses = this.db.prepare(`
      SELECT t.id, t.description, t.date, ${netAmountSql('t')} AS amount
      FROM transactions t JOIN accounts a ON a.id = t.account_id
      WHERE ${notDeletedSql('t')} AND t.user_id = ? AND a.user_id = t.user_id AND t.type = 'expense'
        AND t.is_paid = 1 AND t.is_avulso != 2 AND t.amount > 0 AND ${inMonthSql('t.date')}
        AND t.id NOT IN (SELECT transaction_id FROM house_contributions WHERE transaction_id IS NOT NULL)
      ORDER BY t.date DESC, t.id DESC
    `).all(userId, ...monthParams(month, year));
    return {
      ...shared,
      ...this._houseTotals(items, perms.house_amount),
      items,
      expenses,
    };
  }

  /** Quanto a casa gastou, em quê e o que falta pagar. Só com `full`: cada gasto, quem ajudou e os passeios. Saldos nunca. */
  _houseSummary(familyId, month, year, full) {
    const period = monthParams(month, year);
    const categories = this.db.prepare(`
      SELECT COALESCE(c.name, 'Outros') AS name, COALESCE(c.icon, '💸') AS icon, ROUND(SUM(${netAmountSql('t')}), 2) AS amount
      FROM transactions t JOIN users u ON u.id = t.user_id LEFT JOIN categories c ON c.id = t.category_id
      WHERE ${notDeletedSql('t')} AND u.family_id = ? AND t.type = 'expense' AND t.is_paid = 1 AND t.amount > 0
        AND ${inMonthSql('COALESCE(t.payment_date, t.date)')}${HOUSE_ONLY}
      GROUP BY 1, 2 ORDER BY amount DESC
    `).all(familyId, ...period);
    const { total } = this.db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS total FROM house_contributions
      WHERE family_id = ? AND status = 'approved' AND goal_id IS NULL AND ${inMonthSql()}
    `).get(familyId, ...period);
    const familyExpenses = `FROM transactions t JOIN users u ON u.id = t.user_id LEFT JOIN categories c ON c.id = t.category_id
      WHERE ${notDeletedSql('t')} AND u.family_id = ? AND t.type = 'expense' AND t.is_avulso != 2 AND t.amount > 0${HOUSE_ONLY}`;
    const { owed } = this.db.prepare(`SELECT COALESCE(SUM(${netAmountSql('t')}), 0) AS owed ${familyExpenses} AND t.is_paid = 0 AND t.date <= date(?, '+1 month', '-1 day')`)
      .get(familyId, `${year}-${String(month).padStart(2, '0')}-01`);
    const summary = { full, spent: roundMoney(categories.reduce((sum, c) => sum + c.amount, 0)), owed: roundMoney(owed), categories, contributed: roundMoney(total) };
    if (!full) return summary;
    return {
      ...summary,
      expenses: this.db.prepare(`
        SELECT t.id, t.description, t.date, ROUND(${netAmountSql('t')}, 2) AS amount, u.name AS user_name, COALESCE(c.icon, '💸') AS icon
        ${familyExpenses} AND t.is_paid = 1 AND ${inMonthSql('COALESCE(t.payment_date, t.date)')} ORDER BY t.date DESC, t.id DESC
      `).all(familyId, ...period),
      helpers: this.db.prepare(`
        SELECT u.id, u.name, ROUND(COALESCE((SELECT SUM(h.amount) FROM house_contributions h
          WHERE h.user_id = u.id AND h.status = 'approved' AND h.goal_id IS NULL AND ${inMonthSql('h.date')}), 0), 2) AS amount
        FROM users u WHERE u.family_id = ? AND u.profile_type IN (3, 4) ORDER BY amount DESC, u.name
      `).all(...period, familyId),
      outings: this._houseOutings(familyId, month, year),
    };
  }

  _houseOutings(familyId, month, year) {
    const names = new Map(this.db.prepare('SELECT id, name FROM users WHERE family_id = ?').all(familyId).map(u => [u.id, u.name]));
    return this.db.prepare(`SELECT id, name, date, people, guests, items, total FROM house_outings WHERE family_id = ? AND ${inMonthSql()} ORDER BY date DESC, id DESC`)
      .all(familyId, ...monthParams(month, year))
      .map(({ people, items, ...outing }) => {
        const ids = JSON.parse(people);
        const count = ids.length + outing.guests;
        return { ...outing, count, people: ids.map(id => names.get(id)).filter(Boolean), items: JSON.parse(items), perPerson: roundMoney(outing.total / count) };
      });
  }

  /** Passeio dividido: cada item é o valor por pessoa (`each`) ou o valor total. Com conta, o gasto já é lançado. */
  createHouseOuting({ reviewerId, familyId, name, date, people, guests, items, accountId }) {
    const members = new Set(this.db.prepare('SELECT id FROM users WHERE family_id = ?').all(familyId).map(u => u.id));
    const ids = [...new Set((Array.isArray(people) ? people : []).map(Number))].filter(id => members.has(id));
    const extra = Math.min(50, Math.max(0, Math.trunc(Number(guests)) || 0));
    const count = ids.length + extra;
    const title = String(name || '').trim().slice(0, 80);
    if (!title) return fail('Diga qual foi o passeio.');
    if (!count) return fail('Marque quem foi.');
    const rows = (Array.isArray(items) ? items : []).slice(0, 30)
      .map(i => ({ label: String(i?.label || 'Gasto').trim().slice(0, 60) || 'Gasto', amount: roundMoney(i?.amount), each: i?.each ? 1 : 0 }))
      .filter(i => i.amount > 0)
      .map(i => ({ ...i, total: roundMoney(i.each ? i.amount * count : i.amount) }));
    const total = roundMoney(rows.reduce((sum, i) => sum + i.total, 0));
    if (!(total > 0)) return fail('Digite quanto foi gasto.');
    const account = accountId ? this._houseAccount(accountId, familyId) : null;
    if (accountId && !account) return fail('Escolha uma conta da casa.');
    const day = date || toLocalDateString();

    return this.db.transaction(() => {
      let txId = null;
      if (account) {
        const leisure = this.db.prepare("SELECT id FROM categories WHERE user_id IS NULL AND type = 'expense' AND name LIKE 'Lazer%'").get();
        const created = this.createTransaction({
          user_id: reviewerId, account_id: account.id, category_id: leisure ? leisure.id : null, type: 'expense',
          amount: total, description: title, date: day, is_paid: account.type === 'credit' ? 0 : 1, is_avulso: 1,
        });
        if (!created.success) throw new Error(created.error);
        txId = created.id;
      }
      const { lastInsertRowid: id } = this.db.prepare(`
        INSERT INTO house_outings (family_id, user_id, name, date, people, guests, items, total, transaction_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(familyId, reviewerId, title, day, JSON.stringify(ids), extra, JSON.stringify(rows), total, txId);
      return { success: true, id, total, perPerson: roundMoney(total / count) };
    })();
  }

  /** Apaga a divisão e o gasto que ela lançou. */
  deleteHouseOuting({ familyId, outingId }) {
    const outing = this.db.prepare('SELECT id, transaction_id FROM house_outings WHERE id = ? AND family_id = ?').get(outingId, familyId);
    if (!outing) return fail('Não achei esse passeio.');
    this.db.transaction(() => {
      this.db.prepare('DELETE FROM house_outings WHERE id = ?').run(outing.id);
      this._deleteTxIfThere(outing.transaction_id);
    })();
    return { success: true };
  }

  _deleteTxIfThere(id) {
    if (id && this.db.prepare(`SELECT 1 FROM transactions WHERE id = ? AND ${notDeletedSql()}`).get(id)) this.deleteTransaction(id);
  }

  /** Conta ativa da família que não é do espaço reservado de ninguém. */
  _houseAccount(accountId, familyId) {
    return this.db.prepare(`
      SELECT a.id, a.type FROM accounts a JOIN users u ON u.id = a.user_id
      WHERE a.id = ? AND u.family_id = ? AND a.is_active = 1 AND u.id NOT IN ${PRIVATE_USERS_SQL}
    `).get(accountId, familyId);
  }

  /** Tela do responsável: cada filho com espaço reservado, o que falta conferir e o que já foi conferido. */
  getFamilyHouse({ familyId, month, year }) {
    const members = this.db.prepare(`
      SELECT u.id, u.name, u.avatar_color, u.avatar_image, p.house_amount
      FROM users u JOIN user_permissions p ON p.user_id = u.id
      WHERE u.family_id = ? AND u.id IN ${PRIVATE_USERS_SQL} ORDER BY u.position, u.id
    `).all(familyId).map(({ house_amount: target, ...member }) => {
      const items = this._houseItems(member.id, month, year);
      return { ...member, ...this._houseTotals(items, target), items: items.filter(i => i.status !== 'pending') };
    });
    // O que falta conferir aparece sempre, mesmo se for de outro mês
    const pending = this.db.prepare(`
      SELECT h.id, h.user_id, h.kind, h.amount, h.description, h.date, u.name AS user_name,
        (SELECT name FROM goals WHERE id = h.goal_id) AS goal_name
      FROM house_contributions h JOIN users u ON u.id = h.user_id
      WHERE h.family_id = ? AND h.status = 'pending' ORDER BY h.date, h.id
    `).all(familyId);
    // Filhos que ainda não têm o espaço só deles
    const others = this.db.prepare(`
      SELECT id, name FROM users WHERE family_id = ? AND profile_type IN (3, 4) AND id NOT IN ${PRIVATE_USERS_SQL} ORDER BY position, id
    `).all(familyId);
    return { members, others, pending, house: this._houseSummary(familyId, month, year, true) };
  }

  createHouseContribution({ userId, kind, amount, description, date, accountId, transactionId, familyGoalId }) {
    const goal = familyGoalId ? this.getFamilyGoal(familyGoalId, userId) : null;
    if (familyGoalId && !goal) return fail('Não achei essa meta da família.');
    const isPrivate = this.isPrivateMember(userId);
    // Sem espaço reservado o gasto do filho já conta na casa: só pode avisar que ajudou numa meta
    if (!isPrivate && (!goal || accountId || transactionId)) return fail('O espaço só seu está desligado. Peça a um responsável para ligar.');
    const row = { kind: goal || kind === 'money' ? 'money' : 'bill', amount: roundMoney(amount), description: String(description || '').trim(), date };

    let txId = null;
    if (transactionId && !goal) {
      const tx = this.db.prepare(`
        SELECT * FROM transactions WHERE id = ? AND user_id = ? AND type = 'expense' AND is_paid = 1 AND is_avulso != 2 AND ${notDeletedSql()}
      `).get(transactionId, userId);
      if (!tx) return fail('Não achei esse gasto. Atualize a tela e tente de novo.');
      if (this.db.prepare('SELECT 1 FROM house_contributions WHERE transaction_id = ?').get(tx.id)) return fail('Esse gasto já foi marcado.');
      Object.assign(row, { kind: 'bill', amount: roundMoney(netAmount(tx)), description: tx.description, date: tx.date });
      txId = tx.id;
    }
    if (!(row.amount > 0)) return fail('Digite o valor.');
    if (!row.date) row.date = toLocalDateString();
    if (!row.description) row.description = goal ? `Para a meta ${goal.name}` : row.kind === 'money' ? 'Dinheiro para a casa' : 'Conta da casa';

    const account = accountId && !txId
      ? this.db.prepare('SELECT id, type FROM accounts WHERE id = ? AND user_id = ? AND is_active = 1').get(accountId, userId) : null;
    if (accountId && !txId && (!account || account.type === 'credit')) return fail('Escolha uma das suas contas.');

    return this.db.transaction(() => {
      if (account) {
        const created = this.createTransaction({
          user_id: userId, account_id: account.id, type: 'expense', amount: row.amount,
          description: row.description, date: row.date, is_paid: 1, is_avulso: 1,
        });
        if (!created.success) return created;
        txId = created.id;
      }
      const { lastInsertRowid: id } = this.db.prepare(`
        INSERT INTO house_contributions (family_id, user_id, kind, amount, description, date, transaction_id, created_tx, goal_id)
        SELECT family_id, id, ?, ?, ?, ?, ?, ?, ? FROM users WHERE id = ?
      `).run(row.kind, row.amount, row.description, row.date, txId, account ? 1 : 0, goal ? goal.id : null, userId);
      return { success: true, id };
    })();
  }

  /** O filho desiste do que marcou. O gasto que nasceu junto com a marcação também sai. */
  cancelHouseContribution({ userId, contributionId }) {
    const item = this.db.prepare('SELECT * FROM house_contributions WHERE id = ? AND user_id = ?').get(contributionId, userId);
    if (!item) return fail('Não achei essa ajuda.');
    if (item.status === 'approved') return fail('Já foi conferida. Peça ao responsável para desfazer.');
    this.db.transaction(() => {
      this.db.prepare('DELETE FROM house_contributions WHERE id = ?').run(item.id);
      if (item.created_tx) this._deleteTxIfThere(item.transaction_id);
    })();
    return { success: true };
  }

  _familyContribution(familyId, contributionId) {
    return this.db.prepare(`
      SELECT h.*, u.name AS user_name FROM house_contributions h JOIN users u ON u.id = h.user_id
      WHERE h.id = ? AND h.family_id = ?
    `).get(contributionId, familyId);
  }

  /** Contas da casa em aberto que esta ajuda pode ter pago (o valor precisa cobrir a conta inteira). */
  getHouseOpenBills({ familyId, contributionId }) {
    const item = this._familyContribution(familyId, contributionId);
    if (!item) return [];
    return this.db.prepare(`
      SELECT t.id, t.account_id, t.description, t.date, ROUND(${netAmountSql('t')}, 2) AS amount
      FROM transactions t JOIN users u ON u.id = t.user_id JOIN accounts a ON a.id = t.account_id
      WHERE ${notDeletedSql('t')} AND u.family_id = ? AND t.type = 'expense' AND t.is_paid = 0 AND t.is_avulso != 2
        AND t.amount > 0 AND a.type != 'credit' AND ROUND(${netAmountSql('t')}, 2) <= ?
        AND abs(julianday(t.date) - julianday(?)) <= 60${HOUSE_ONLY}
      ORDER BY abs(${netAmountSql('t')} - ?), t.date
    `).all(familyId, item.amount, item.date, item.amount);
  }

  /** Decisão do responsável: 'approve' (foi para a casa), 'reject' (é gasto do filho) ou 'undo'. */
  reviewHouseContribution({ reviewerId, familyId, contributionId, decision, accountId, billTransactionId, note }) {
    const item = this._familyContribution(familyId, contributionId);
    if (!item) return fail('Não achei essa ajuda. Atualize a tela.');
    if (decision === 'undo') return this._undoHouseReview(item);
    if (item.status !== 'pending') return fail('Essa ajuda já foi conferida.');
    if (decision !== 'approve' && decision !== 'reject') return fail('Escolha se foi ou não para a casa.');

    const save = (status, familyTxId = null, billTxId = null) => this.db.prepare(`
      UPDATE house_contributions SET status = ?, note = ?, reviewed_by = ?, reviewed_at = datetime('now'), family_tx_id = ?, bill_tx_id = ?
      WHERE id = ?
    `).run(status, String(note || '').trim().slice(0, 200) || null, reviewerId, familyTxId, billTxId, item.id);
    if (decision === 'reject') { save('rejected'); return { success: true }; }

    // Entrada na conta da casa: é o que faz a ajuda contar na renda da família, uma vez só
    const addIncome = (toAccount, amount) => {
      const created = this.createTransaction({
        user_id: reviewerId, account_id: toAccount, type: 'income', amount,
        description: `Ajuda de ${item.user_name.split(' ')[0]} com a casa`, date: item.date, is_paid: 1, is_avulso: 1,
      });
      if (!created.success) throw new Error(created.error);
      return created.id;
    };

    if (item.kind === 'money') {
      const account = accountId ? this._houseAccount(accountId, familyId) : null;
      if (accountId && (!account || account.type === 'credit')) return fail('Escolha uma conta da casa.');
      if (item.goal_id && !this.getFamilyGoal(item.goal_id, reviewerId)) return fail('Essa meta não existe mais. Marque que não recebeu e combine de novo.');
      this.db.transaction(() => {
        save('approved', account ? addIncome(account.id, item.amount) : null);
        if (!item.goal_id) return;
        const deposit = this.addGoalDeposit({ goal_id: item.goal_id, amount: item.amount, note: 'Ajuda da família', date: item.date }, item.user_id);
        this.db.prepare('UPDATE house_contributions SET goal_deposit_id = ? WHERE id = ?').run(deposit.id, item.id);
      })();
      return { success: true };
    }
    if (item.kind === 'bill' && billTransactionId) {
      const bill = this.getHouseOpenBills({ familyId, contributionId }).find(b => b.id === Number(billTransactionId));
      if (!bill) return fail('Essa conta já foi paga ou não combina com o valor.');
      // O filho pagou com o dinheiro dele: entra a ajuda e sai a conta, e o saldo da casa não muda
      this.db.transaction(() => {
        const incomeId = addIncome(bill.account_id, bill.amount);
        const paid = this.toggleTransactionPaidWithDate(bill.id, item.date);
        if (!paid.success) throw new Error(paid.error);
        save('approved', incomeId, bill.id);
      })();
      return { success: true };
    }
    save('approved');
    return { success: true };
  }

  _undoHouseReview(item) {
    if (item.status === 'pending') return { success: true };
    this.db.transaction(() => {
      this._deleteTxIfThere(item.family_tx_id);
      if (item.goal_deposit_id) this.removeGoalDeposit(item.goal_deposit_id);
      const bill = item.bill_tx_id && this.db.prepare(`SELECT is_paid, date FROM transactions WHERE id = ? AND ${notDeletedSql()}`).get(item.bill_tx_id);
      if (bill && bill.is_paid) this.toggleTransactionPaidWithDate(item.bill_tx_id, bill.date);
      this.db.prepare(`
        UPDATE house_contributions SET status = 'pending', note = NULL, reviewed_by = NULL, reviewed_at = NULL, family_tx_id = NULL, bill_tx_id = NULL, goal_deposit_id = NULL
        WHERE id = ?
      `).run(item.id);
    })();
    return { success: true };
  }
};
