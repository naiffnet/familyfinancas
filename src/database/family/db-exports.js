/**
 * src/database/family/db-exports.js
 * Exportações dos dados do usuário e da família: portabilidade LGPD, backup JSON e CSV.
 */
const { decryptField } = require('../core/crypto-utils');
const { pad2 } = require('../helpers/dates');
const { getViewerScope, hidePrivateSql } = require('../helpers/queries');
const { maskCpf, maskEmail, maskPhone } = require('../../shared/pii-mask');

const PII_MASKS = { cpf: maskCpf, email: maskEmail, phone: maskPhone, birth_date: () => null };

/** LGPD: só administrador (perfil 1 ou de sistema) e responsável (perfil 2) veem o PII dos outros membros. */
function canSeeMembersPii(user) {
  return [1, 2].includes(Number(user.profile_type)) || Number(user.is_system_admin) === 1;
}

/** Os dados pessoais ficam cifrados no banco: devolve-os legíveis ou mascarados, na própria linha. */
function exposePii(row, fullAccess) {
  for (const [field, mask] of Object.entries(PII_MASKS)) {
    if (!(field in row)) continue;
    const plain = row[field] ? decryptField(row[field]) : null;
    row[field] = fullAccess ? plain : mask(plain);
  }
}

/** Agência e número da conta ficam cifrados em repouso; nas exportações saem legíveis. */
function decryptBankFields(account) {
  return {
    ...account,
    agency: account.agency ? decryptField(account.agency) : account.agency,
    account_number: account.account_number ? decryptField(account.account_number) : account.account_number,
  };
}

/** Texto que começa com = + - @ vira fórmula ao abrir no Excel: um apóstrofo na frente o mantém texto. */
const safeCell = (text) => String(text || '').replace(/^(?=[\s]*[=+\-@])/, "'");
const csvQuoted = (text) => `"${safeCell(text).replace(/"/g, '""')}"`;

module.exports = (Base) => class extends Base {
  exportMyData(userId) {
    try {
      const user = this.getUserById(userId);
      if (!user) return { success: false, error: 'Usuário não encontrado' };

      // A família inteira só sai para quem pode ver tudo; os demais levam apenas os próprios dados
      const viewer = getViewerScope(this, userId);
      const familyId = viewer.kind === 'own' ? null : user.family_id;
      const members = this.db.prepare('SELECT id, name, first_name, last_name, email, phone, cpf, birth_date, username, profile_type FROM users WHERE family_id = ? OR id = ?').all(familyId, userId);
      const seesAll = canSeeMembersPii(user);
      for (const m of members) exposePii(m, seesAll || Number(m.id) === Number(user.id));

      const familyRows = (table, columns) => this.db.prepare(
        `SELECT ${columns} FROM ${table} WHERE user_id = ? OR user_id IN (SELECT u.id FROM users u WHERE u.family_id = ?${hidePrivateSql('u', userId, 'u.id')})`
      ).all(userId, familyId);

      return {
        success: true,
        data: {
          export_timestamp: new Date().toISOString(),
          personal_info: {
            id: user.id,
            name: user.name,
            first_name: user.first_name,
            last_name: user.last_name,
            // getUserById só decifra o CPF e a data de nascimento
            email: decryptField(user.email),
            phone: decryptField(user.phone),
            cpf: user.cpf,
            birth_date: user.birth_date,
            username: user.username,
            profile_type: user.profile_type
          },
          family_members: members,
          accounts: familyRows('accounts', 'id, name, type, bank, balance, agency, account_number').map(decryptBankFields),
          transactions: familyRows('transactions', 'id, account_id, category_id, type, amount, description, date, is_paid, is_avulso'),
          categories: this.db.prepare('SELECT id, name, type, color, icon, is_default FROM categories WHERE user_id = ? OR user_id IS NULL').all(userId),
          budgets: familyRows('budgets', 'id, category_id, amount, month, year'),
          house_contributions: this.db.prepare('SELECT kind, amount, description, date, status, note FROM house_contributions WHERE user_id = ?').all(userId),
          goals: familyRows('goals', 'id, name, target_amount, current_amount, deadline, color'),
          recurring: familyRows('recurring_items', 'id, name, amount, type, due_day, account_id, category_id')
        }
      };
    } catch (err) {
      console.error('Error exporting my data:', err);
      return { success: false, error: 'Não foi possível exportar seus dados.' };
    }
  }

  exportFullJson(userId) {
    try {
      const requester = this.db.prepare('SELECT family_id, profile_type, is_system_admin FROM users WHERE id = ?').get(userId);
      const familyId = requester && getViewerScope(this, userId).kind !== 'own' ? requester.family_id : null;

      const users = this.db.prepare(
        `SELECT id, name, username, email, phone, avatar_color, profile_type, created_at FROM users WHERE ${familyId ? 'family_id' : 'id'} = ?`
      ).all(familyId || userId);
      const seesAll = !!requester && canSeeMembersPii(requester);
      for (const u of users) exposePii(u, seesAll || Number(u.id) === Number(userId));

      // O espaço reservado de um filho não sai na cópia de outra pessoa
      const userIds = this.db.prepare(`SELECT u.id FROM users u WHERE u.${familyId ? 'family_id' : 'id'} = ?${hidePrivateSql('u', userId, 'u.id')}`)
        .all(familyId || userId).map(u => u.id);
      const placeholders = userIds.map(() => '?').join(',');
      const rowsOf = (table) => this.db.prepare(`SELECT * FROM ${table} WHERE user_id IN (${placeholders})`).all(...userIds);

      return {
        export_date: new Date().toISOString(),
        version: '1.0.0',
        family_id: familyId,
        users,
        accounts: rowsOf('accounts').map(decryptBankFields),
        categories: rowsOf('categories'),
        recurringItems: rowsOf('recurring_items'),
        transactions: rowsOf('transactions'),
        budgets: rowsOf('budgets'),
        goals: rowsOf('goals')
      };
    } catch (err) {
      console.error('Erro ao exportar JSON:', err);
      throw err;
    }
  }

  exportTransactionsCsv({ userId, month, year, type }) {
    try {
      const datePrefix = type === 'monthly' ? `${year}-${pad2(month)}-` : `${year}-`;

      let csv = '\uFEFFData;Descrição;Categoria;Conta/Cartão;Tipo;Valor (R$);Status;Mês Referência;Observações\n';
      for (const t of this.getTransactions({ userId })) {
        if (!t.date.startsWith(datePrefix)) continue;
        csv += [
          t.date.split('-').reverse().join('/'),
          csvQuoted(t.description),
          csvQuoted(t.category_name),
          csvQuoted(t.account_name),
          t.type === 'income' ? 'Receita' : 'Despesa',
          t.amount.toFixed(2).replace('.', ','),
          t.is_paid === 1 ? 'Pago' : 'Pendente',
          t.competence_date ? `Ref: ${t.competence_date}` : '',
          csvQuoted(t.notes),
        ].join(';') + '\n';
      }
      return csv;
    } catch (err) {
      console.error('Erro ao gerar CSV:', err);
      throw err;
    }
  }
};
