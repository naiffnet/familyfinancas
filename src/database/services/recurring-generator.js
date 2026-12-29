/**
 * src/database/services/recurring-generator.js
 * Motor mensal de geração de lançamentos recorrentes e autorreparo de competência/taxas.
 * As regras de parcela, descrição e competência são as mesmas usadas por db-recurring.js.
 */
const { clampedDateString, monthParams, monthsSinceCreation, pad2, shiftMonth } = require('../helpers/dates');
const { inMonthSql } = require('../helpers/queries');

/**
 * Número da parcela do item no mês informado, ou null fora da vigência (antes da criação
 * ou depois da última parcela). repeat_months 0/NULL = recorrência sem fim.
 */
function installmentAt(item, year, month, now) {
  const monthsDiff = monthsSinceCreation(item.created_at, year, month, now);
  if (monthsDiff < 0) return null;
  const installment = monthsDiff + (item.start_installment || 1);
  return item.repeat_months > 0 && installment > item.repeat_months ? null : installment;
}

/** Descrição do lançamento gerado: nome do item, com " k/n" quando é parcelado. */
function occurrenceDescription(item, installment) {
  return item.repeat_months > 0 ? `${item.name} ${installment}/${item.repeat_months}` : item.name;
}

/** Competência (dia 1º) do lançamento do mês, deslocada por competence_offset. */
function competenceDate(item, year, month) {
  const comp = shiftMonth(year, month, item.competence_offset || 0);
  return `${comp.year}-${pad2(comp.month)}-01`;
}

function generateMonthlyRecurrences(db, month, year) {
  const now = new Date();
  const targetMonth = month !== undefined ? month : now.getMonth() + 1;
  const targetYear = year !== undefined ? year : now.getFullYear();

  const activeItems = db.prepare(`
    SELECT ri.*
    FROM recurring_items ri
    LEFT JOIN accounts a ON ri.account_id = a.id
    WHERE ri.is_active = 1 AND (ri.account_id IS NULL OR a.is_active = 1)
  `).all();

  db.transaction(() => {
    for (const item of activeItems) {
      if (!item.account_id) {
        console.warn(`[Recorrência] Pulando item "${item.name}" (ID ${item.id}) pois não possui conta associada.`);
        continue;
      }

      // Numeração fixa por mês: a parcela do mês é (meses desde o início + parcela inicial).
      // Linhas is_avulso = 2 (postergadas, canceladas no mês ou estornadas) NÃO deslocam a
      // numeração nem estendem a série:
      //  - cancelada/estornada: a parcela k é consumida e não volta a ser cobrada;
      //  - postergada: postponeRecurringInstallment cria uma cobrança avulsa da parcela k
      //    no mês seguinte; as demais parcelas seguem nos seus meses originais.
      // Assim um 3x nunca vira 4 cobranças. A linha is_avulso = 2 do mês continua impedindo
      // que o mês seja regenerado (ver "exists" abaixo).
      const installment = installmentAt(item, targetYear, targetMonth, now);
      if (installment === null) continue;

      const exists = db.prepare(`
        SELECT id, is_paid, is_avulso FROM transactions
        WHERE recurring_item_id = ? AND ${inMonthSql()}
      `).get(item.id, ...monthParams(targetMonth, targetYear));

      const compDateStr = competenceDate(item, targetYear, targetMonth);

      if (!exists) {
        const dateStr = clampedDateString(targetYear, targetMonth, item.due_day || 1);

        db.prepare(`
          INSERT INTO transactions (user_id, account_id, category_id, recurring_item_id, type, amount, description, date, competence_date, interest_rate, interest_type, penalty_fixed_rate, is_paid, is_avulso)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
        `).run(item.user_id, item.account_id, item.category_id, item.id, item.type, item.amount, occurrenceDescription(item, installment), dateStr, compDateStr, item.interest_rate || 0, item.interest_type || 'daily', item.penalty_fixed_rate || 0);
      } else if (exists.is_paid === 0 && exists.is_avulso !== 2) {
        db.prepare(`
          UPDATE transactions
          SET competence_date = COALESCE(competence_date, ?),
              interest_rate = CASE WHEN interest_rate IS NULL OR interest_rate = 0 THEN ? ELSE interest_rate END,
              interest_type = COALESCE(interest_type, ?),
              penalty_fixed_rate = CASE WHEN penalty_fixed_rate IS NULL OR penalty_fixed_rate = 0 THEN ? ELSE penalty_fixed_rate END
          WHERE id = ?
        `).run(compDateStr, item.interest_rate || 0, item.interest_type || 'daily', item.penalty_fixed_rate || 0, exists.id);
      }
    }
  })();
}

module.exports = { generateMonthlyRecurrences, installmentAt, occurrenceDescription, competenceDate };
