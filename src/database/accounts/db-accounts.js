/**
 * src/database/accounts/db-accounts.js
 * Contas bancárias, carteiras, cartões e vales: saldos, gráficos, cadastro e transferências.
 * Compõe também categorias (db-categories) e importação de extratos (db-bank-import).
 */
const withCategories = require('./db-categories');
const withBankImport = require('./db-bank-import');
const { monthParams, shiftMonth, getCardBillingCycle } = require('../helpers/dates');
const { roundMoney } = require('../helpers/money');
const { notDeletedSql, netAmountSql, inMonthSql, getViewerScope, scopeSql } = require('../helpers/queries');
const { encryptField, decryptField } = require('../core/crypto-utils');

const DATE_RANGE_SQL = 'date >= ? AND date <= ?';
const UNPAID_SQL = '(is_paid = 0 OR is_paid IS NULL)';

const MONTH_LABELS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const WEEKS = [
  { label: 'Sem 1 (1-7)', start: '01', end: '07' },
  { label: 'Sem 2 (8-14)', start: '08', end: '14' },
  { label: 'Sem 3 (15-21)', start: '15', end: '21' },
  { label: 'Sem 4 (22-28)', start: '22', end: '28' },
  { label: 'Sem 5 (29+)', start: '29', end: '31' }
];

const ACCOUNT_DEFAULTS = {
  bank: 'outro',
  balance: 0,
  color: '#10b981',
  credit_limit: null,
  closing_day: null,
  due_day: null,
  agency: null,
  account_number: null,
  overdraft_limit: 0,
  banricompras_limit: 0,
  credit_minuto_limit: 0,
  benefit_type: 'va',
  benefit_monthly_credit: 0,
  benefit_credit_day: 1,
  card_last_digits: null,
  asset_class: 'checking'
};

const sum = (values) => values.reduce((a, b) => a + b, 0);

module.exports = (Base) => class extends withBankImport(withCategories(Base)) {
  /** Soma líquida (amount + multa - desconto) dos lançamentos da conta que atendem ao filtro. */
  _sumAccountTransactions(accountId, filterSql, params = []) {
    return this.db.prepare(`
      SELECT ROUND(COALESCE(SUM(${netAmountSql()}), 0), 2) as total
      FROM transactions
      WHERE ${notDeletedSql()} AND account_id = ? AND ${filterSql}
    `).get(accountId, ...params).total;
  }

  /** Itens recorrentes ativos da conta que ainda não geraram lançamento no mês (['MM', 'YYYY']). */
  _ungeneratedRecurringTotal(accountId, type, inMonth) {
    return this.db.prepare(`
      SELECT COALESCE(SUM(ri.amount), 0) as total
      FROM recurring_items ri
      WHERE ri.account_id = ? AND ri.type = ? AND ri.is_active = 1
      AND NOT EXISTS (
        SELECT 1 FROM transactions t
        WHERE t.recurring_item_id = ri.id AND ${inMonthSql('t.date')}
      )
    `).get(accountId, type, ...inMonth).total;
  }

  /**
   * Soma das parcelas de compras parceladas no cartão que caem DEPOIS do mês de referência
   * e ainda não viraram lançamento (meses futuros só são gerados quando alguém os abre).
   * A parcela do próprio mês já entra em _ungeneratedRecurringTotal quando ainda não foi gerada.
   */
  _futureCardInstallments(accountId, refMonth, refYear) {
    const items = this.db.prepare(`
      SELECT id, amount, repeat_months, start_installment, created_at
      FROM recurring_items
      WHERE account_id = ? AND type = 'expense' AND is_active = 1 AND repeat_months > 0
    `).all(accountId);
    const hasTx = this.db.prepare(`SELECT 1 FROM transactions WHERE recurring_item_id = ? AND ${inMonthSql()}`);
    let total = 0;
    for (const it of items) {
      const [cy, cm] = String(it.created_at || '').split('-').map(n => parseInt(n, 10));
      if (!cy || !cm) continue;
      const lastOffset = it.repeat_months - (it.start_installment || 1); // offset (em meses) da última parcela
      const refOffset = (refYear - cy) * 12 + (refMonth - cm);
      // Se a compra começa depois do mês de referência, a 1ª parcela já foi somada como "não gerada no mês".
      for (let off = Math.max(refOffset, 0) + 1; off <= lastOffset; off++) {
        const due = shiftMonth(cy, cm, off);
        if (!hasTx.get(it.id, ...monthParams(due.month, due.year))) total += Number(it.amount) || 0;
      }
    }
    return roundMoney(total);
  }

  /** Fatura do mês e limite comprometido do cartão. */
  _creditCardUsage(acc, inMonth) {
    try {
      const [month, year] = inMonth;
      const cycle = getCardBillingCycle(acc.closing_day, acc.due_day, month, year);
      const month_invoice = this._sumAccountTransactions(acc.id, `type = 'expense' AND is_avulso != 2 AND ${DATE_RANGE_SQL}`, [cycle.start, cycle.end]);

      // Parcelas FUTURAS também prendem limite: no banco, uma compra de 1.200 em 3x já ocupa 1.200.
      const credit_used = roundMoney(
        this._sumAccountTransactions(acc.id, `type = 'expense' AND ${UNPAID_SQL} AND is_avulso != 2`)
        + this._ungeneratedRecurringTotal(acc.id, 'expense', inMonth)
        + this._futureCardInstallments(acc.id, parseInt(month, 10), parseInt(year, 10))
      );
      return { credit_used, month_invoice };
    } catch (err) {
      return { credit_used: 0, month_invoice: 0 };
    }
  }

  /** Previsão de recebimentos e saídas do mês para contas bancárias, carteiras e vales. */
  _monthForecast(acc, inMonth) {
    const balance = Number(acc.balance) || 0;
    try {
      const totals = (type) => {
        const filter = `type = '${type}' AND ${inMonthSql()}`;
        const ungenerated = this._ungeneratedRecurringTotal(acc.id, type, inMonth);
        return {
          expected: this._sumAccountTransactions(acc.id, filter, inMonth) + ungenerated,
          pending: this._sumAccountTransactions(acc.id, `${filter} AND ${UNPAID_SQL}`, inMonth) + ungenerated
        };
      };
      const income = totals('income');
      const expense = totals('expense');
      return {
        forecasted_income: income.expected,
        pending_income: income.pending,
        month_expenses: expense.expected,
        pending_expense: expense.pending,
        projected_balance: balance + income.pending - expense.pending
      };
    } catch (e) {
      return { forecasted_income: 0, pending_income: 0, month_expenses: 0, pending_expense: 0, projected_balance: balance };
    }
  }

  getAccounts(userId, month = null, year = null) {
    if (typeof userId === 'object' && userId !== null) {
      month = userId.month || month;
      year = userId.year || year;
      userId = userId.userId || userId.id;
    }
    const now = new Date();
    const inMonth = monthParams(month || now.getMonth() + 1, year || now.getFullYear());

    const scope = scopeSql(getViewerScope(this, userId || 1, { ownIfNoFamily: true }), ['u.family_id'], ['a.user_id']);
    const accounts = this.db.prepare(`
      SELECT a.*, u.name as user_name, u.avatar_color as user_avatar_color, u.username as user_username
      FROM accounts a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.is_active = 1${scope.sql}
      ORDER BY a.type, a.name
    `).all(...scope.params);

    return accounts.map(acc => {
      const isCredit = acc.type === 'credit';

      let banricompras_used = 0;
      try {
        banricompras_used = this._sumAccountTransactions(acc.id, "credit_product = 'banricompras' AND is_paid = 0");
      } catch (e) { /* mantém 0 */ }

      const { credit_used, month_invoice } = isCredit
        ? this._creditCardUsage(acc, inMonth)
        : { credit_used: 0, month_invoice: 0 };
      const forecast = isCredit
        ? { forecasted_income: 0, pending_income: 0, month_expenses: 0, pending_expense: 0, projected_balance: Number(acc.balance) }
        : this._monthForecast(acc, inMonth);

      return {
        ...acc,
        agency: acc.agency ? decryptField(acc.agency) : acc.agency,
        account_number: acc.account_number ? decryptField(acc.account_number) : acc.account_number,
        credit_used,
        available_limit: isCredit ? (acc.credit_limit || 0) - credit_used : 0,
        month_invoice,
        banricompras_used,
        banricompras_available: Math.max(0, (acc.banricompras_limit || 0) - banricompras_used),
        available_balance: (acc.balance || 0) + (acc.overdraft_limit || 0),
        ...forecast
      };
    });
  }

  /** Séries do gráfico da conta: 12 meses (periodMode 'year') ou as semanas do mês. */
  getAccountAnalytics(accountId, periodMode = 'month', month = null, year = null) {
    const now = new Date();
    const [curMonth, curYear] = monthParams(month || now.getMonth() + 1, year || now.getFullYear());

    const acc = this.db.prepare('SELECT type, closing_day, due_day FROM accounts WHERE id = ?').get(accountId);
    const isCredit = !!acc && acc.type === 'credit';
    const byYear = periodMode === 'year';

    const periods = byYear
      ? MONTH_LABELS.map((label, i) => {
        if (!isCredit) return { label, filter: inMonthSql(), params: monthParams(i + 1, curYear) };
        const cycle = getCardBillingCycle(acc.closing_day, acc.due_day, i + 1, curYear);
        return { label, filter: DATE_RANGE_SQL, params: [cycle.start, cycle.end] };
      })
      : WEEKS.map(({ label, start, end }) => ({
        label,
        filter: DATE_RANGE_SQL,
        params: [`${curYear}-${curMonth}-${start}`, `${curYear}-${curMonth}-${end}`]
      }));

    const totalsOf = (type) => periods.map(p => this._sumAccountTransactions(accountId, `type = '${type}' AND ${p.filter}`, p.params));
    const incomes = isCredit ? periods.map(() => 0) : totalsOf('income');
    const expenses = totalsOf('expense');

    return {
      periodMode: byYear ? 'year' : 'month',
      ...(byYear ? {} : { month: curMonth }),
      year: curYear,
      labels: periods.map(p => p.label),
      incomes,
      expenses,
      // No cartão não há entradas: o fluxo mostrado é o próprio gasto, positivo
      netFlow: expenses.map((exp, i) => (isCredit ? exp : incomes[i] - exp)),
      totalIncome: sum(incomes),
      totalExpense: sum(expenses)
    };
  }

  getAccountTransactions(accountId, month = null, year = null) {
    let periodSql = '';
    let periodParams = [];
    if (month && year) {
      periodSql = `AND ${inMonthSql('t.date')}`;
      periodParams = monthParams(month, year);
    } else if (year) {
      periodSql = "AND strftime('%Y', t.date) = ?";
      periodParams = [String(year)];
    }

    return this.db.prepare(`
      SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color,
             u.name as user_name, u.avatar_color as user_avatar_color
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE ${notDeletedSql('t')} AND t.account_id = ? ${periodSql}
      ORDER BY t.date DESC, t.id DESC LIMIT 100
    `).all(accountId, ...periodParams);
  }

  createAccount(data) {
    const user = this.db.prepare('SELECT family_id FROM users WHERE id = ?').get(data.user_id);
    const familyId = user ? user.family_id : null;
    const fam = familyId ? this.db.prepare('SELECT quota_accounts FROM families WHERE id = ?').get(familyId) : null;
    if (fam) {
      const { count } = this.db.prepare('SELECT COUNT(*) as count FROM accounts a JOIN users u ON a.user_id = u.id WHERE u.family_id = ? AND a.is_active = 1').get(familyId);
      if (count >= fam.quota_accounts) {
        throw new Error(`Quota de contas excedida para esta família (Máximo: ${fam.quota_accounts}). Fale com o administrador!`);
      }
    }

    const payload = { ...ACCOUNT_DEFAULTS, ...data };
    if (payload.agency) payload.agency = encryptField(payload.agency);
    if (payload.account_number) payload.account_number = encryptField(payload.account_number);

    const r = this.db.prepare(`
      INSERT INTO accounts (user_id, name, type, bank, balance, color, credit_limit, closing_day, due_day, agency, account_number, overdraft_limit, banricompras_limit, credit_minuto_limit, benefit_type, benefit_monthly_credit, benefit_credit_day, card_last_digits, asset_class)
      VALUES (@user_id, @name, @type, @bank, @balance, @color, @credit_limit, @closing_day, @due_day, @agency, @account_number, @overdraft_limit, @banricompras_limit, @credit_minuto_limit, @benefit_type, @benefit_monthly_credit, @benefit_credit_day, @card_last_digits, @asset_class)
    `).run(payload);
    this.logEvent('account:create', `Conta bancária "${data.name}" criada (Saldo inicial: R$ ${data.balance || 0}).`, familyId);
    this.logAudit({
      userId: data.user_id,
      familyId,
      action: 'ACCOUNT_CREATE',
      entityType: 'account',
      entityId: r.lastInsertRowid,
      description: `Criou conta: "${data.name}" (${data.type}, Saldo: R$ ${data.balance || 0})`,
      newValues: { name: data.name, type: data.type, bank: data.bank, balance: data.balance, credit_limit: data.credit_limit, asset_class: payload.asset_class }
    });
    return { success: true, id: r.lastInsertRowid };
  }

  updateAccount(data) {
    const old = this.db.prepare('SELECT * FROM accounts WHERE id = ?').get(data.id);
    const payload = { ...ACCOUNT_DEFAULTS, ...old, ...data };
    // Só criptografa o que veio do formulário: os valores de `old` já estão criptografados
    if (data.agency !== undefined) {
      payload.agency = data.agency ? encryptField(data.agency) : null;
    }
    if (data.account_number !== undefined) {
      payload.account_number = data.account_number ? encryptField(data.account_number) : null;
    }
    this.db.prepare(`
      UPDATE accounts SET user_id=@user_id, name=@name, type=@type, bank=@bank, balance=@balance, color=@color,
      credit_limit=@credit_limit, closing_day=@closing_day, due_day=@due_day,
      agency=@agency, account_number=@account_number,
      overdraft_limit=@overdraft_limit, banricompras_limit=@banricompras_limit, credit_minuto_limit=@credit_minuto_limit,
      benefit_type=@benefit_type, benefit_monthly_credit=@benefit_monthly_credit, benefit_credit_day=@benefit_credit_day, card_last_digits=@card_last_digits,
      asset_class=@asset_class
      WHERE id=@id
    `).run(payload);

    if (old) {
      this.logAudit({
        userId: data.user_id || old.user_id,
        action: 'ACCOUNT_UPDATE',
        entityType: 'account',
        entityId: data.id,
        description: `Alterou conta: "${old.name}" ➔ "${data.name}"`,
        oldValues: { name: old.name, balance: old.balance, credit_limit: old.credit_limit, asset_class: old.asset_class },
        newValues: { name: data.name, balance: data.balance, credit_limit: data.credit_limit, asset_class: payload.asset_class }
      });
    }

    return { success: true };
  }

  deleteAccount(id) {
    const acc = this.db.prepare('SELECT a.name, a.user_id, u.family_id FROM accounts a JOIN users u ON a.user_id = u.id WHERE a.id = ?').get(id);
    this.db.transaction(() => {
      this.db.prepare('UPDATE accounts SET is_active = 0 WHERE id = ?').run(id);
      this.db.prepare(`
        UPDATE transactions SET invoice_id = NULL
        WHERE invoice_id IN (
          SELECT id FROM invoices
          WHERE card_account_id = ? AND is_paid = 0 AND COALESCE(is_renegotiated, 0) = 0 AND COALESCE(amount, 0) <= 0
        )
      `).run(id);
      this.db.prepare(`
        DELETE FROM invoices
        WHERE card_account_id = ? AND is_paid = 0 AND COALESCE(is_renegotiated, 0) = 0 AND COALESCE(amount, 0) <= 0
      `).run(id);
      this.db.prepare(`
        UPDATE recurring_items SET account_id = NULL WHERE account_id = ? AND is_active = 1
      `).run(id);
    })();
    if (acc) {
      this.logEvent('account:delete', `Conta bancária "${acc.name}" foi arquivada.`, acc.family_id);
      this.logAudit({
        userId: acc.user_id,
        familyId: acc.family_id,
        action: 'ACCOUNT_DELETE',
        entityType: 'account',
        entityId: id,
        description: `Arquivou conta bancária: "${acc.name}"`,
        oldValues: { name: acc.name, is_active: 1 },
        newValues: { is_active: 0 }
      });
    }
    return { success: true };
  }

  transferBetweenAccounts({ from_account_id, to_account_id, amount, date, description, user_id }) {
    amount = roundMoney(Number(amount));
    if (!(amount > 0)) return { success: false, error: 'Valor de transferência inválido.' };
    if (!from_account_id || !to_account_id || Number(from_account_id) === Number(to_account_id)) {
      return { success: false, error: 'Contas de origem e destino devem ser diferentes.' };
    }
    this.db.transaction(() => {
      // Uma única linha registra os dois lados: account_id = origem, transfer_to_account_id = destino.
      // Exclusão/edição/quitação revertem e aplicam ambos os lados (ver _txBalanceEffects).
      this.db.prepare(`
        INSERT INTO transactions (user_id, account_id, transfer_to_account_id, type, amount, description, date, payment_date, is_paid, is_avulso)
        VALUES (?, ?, ?, 'transfer', ?, ?, ?, ?, 1, 1)
      `).run(user_id, from_account_id, to_account_id, amount, description || 'Transferência', date, date);
      this._applyBalanceEffects(this._txBalanceEffects({
        type: 'transfer', account_id: from_account_id, transfer_to_account_id: to_account_id, amount, is_paid: 1
      }), 1);
    })();

    const nameOf = (id) => {
      const acc = this.db.prepare('SELECT name FROM accounts WHERE id = ?').get(id);
      return acc ? acc.name : id;
    };
    this.logAudit({
      userId: user_id,
      action: 'ACCOUNT_TRANSFER',
      entityType: 'account',
      description: `Transferência de R$ ${amount} de "${nameOf(from_account_id)}" para "${nameOf(to_account_id)}"`,
      newValues: { from_account_id, to_account_id, amount, date, description }
    });

    return { success: true };
  }
};
