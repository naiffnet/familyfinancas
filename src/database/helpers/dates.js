/**
 * src/database/helpers/dates.js
 * Datas locais, mês/ano e ciclo de fatura. Funções puras e sem dependências: podem ser
 * usadas inclusive pelos módulos que o próprio db-core carrega (seeds, serviços, autoBackup).
 */
const pad2 = (n) => String(n).padStart(2, '0');

/** Data local no formato YYYY-MM-DD (nunca UTC: toISOString() vira o dia após 21h em BRT). */
function toLocalDateString(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** Data/hora local no formato YYYY-MM-DD HH:MM:SS (mesmo formato de datetime('now') do SQLite). */
function toLocalDateTimeString(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return `${toLocalDateString(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

/** Último dia do mês (month 1-12). */
function lastDayOfMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

/** YYYY-MM-DD com o dia limitado ao fim do mês (vencimento 31 em fevereiro vira 28/29). */
function clampedDateString(year, month, day) {
  return `${year}-${pad2(month)}-${pad2(Math.min(day, lastDayOfMonth(year, month)))}`;
}

/** Parâmetros ['MM', 'YYYY'] para inMonthSql() (ver helpers/queries.js). */
function monthParams(month, year) {
  return [pad2(month), String(year)];
}

/** Mês/ano deslocado em `offset` meses (positivo ou negativo), com virada de ano. */
function shiftMonth(year, month, offset = 1) {
  const m = month + offset;
  return {
    year: year + Math.floor((m - 1) / 12),
    month: ((m - 1) % 12 + 12) % 12 + 1,
  };
}

/** Ano/mês de um created_at ("YYYY-MM..."); sem data gravada, assume o mês atual. */
function createdYearMonth(createdAt, now = new Date()) {
  if (!createdAt) return { year: now.getFullYear(), month: now.getMonth() + 1 };
  const parts = createdAt.split('-');
  return { year: parseInt(parts[0], 10), month: parseInt(parts[1], 10) };
}

/** Meses entre a criação e o mês informado (0 = mês de criação, negativo = antes dela). */
function monthsSinceCreation(createdAt, year, month, now = new Date()) {
  const created = createdYearMonth(createdAt, now);
  return (year - created.year) * 12 + (month - created.month);
}

/** Dia de fechamento do cartão; sem ele, 10 dias antes do vencimento. */
function cardClosingDay(closingDay, dueDay) {
  const cDay = parseInt(closingDay, 10);
  if (cDay > 0) return cDay;
  const estimated = (parseInt(dueDay, 10) || 10) - 10;
  return estimated > 0 ? estimated : 30 + estimated;
}

/**
 * Ciclo de fatura do mês/ano informado.
 * Regra: o fim de cada ciclo é min(dia de fechamento, último dia daquele mês) e o início é
 * o dia seguinte ao fim do ciclo anterior. Assim os ciclos são contíguos e nunca se sobrepõem
 * (ex.: fechamento 31 → abril termina 30/04 e maio começa 01/05; fechamento 30 → fevereiro
 * termina 28/02 e março começa 01/03).
 */
function getCardBillingCycle(closingDay, dueDay, month, year) {
  const cDay = cardClosingDay(closingDay, dueDay);
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);

  const prev = shiftMonth(y, m, -1);
  const prevEndDay = Math.min(cDay, lastDayOfMonth(prev.year, prev.month));

  // Dia seguinte ao fim do ciclo anterior (Date normaliza a virada de mês/ano)
  return {
    start: toLocalDateString(new Date(prev.year, prev.month - 1, prevEndDay + 1)),
    end: clampedDateString(y, m, cDay),
  };
}

/**
 * Vencimento da fatura do mês/ano: o primeiro dia de vencimento DEPOIS do fechamento.
 * Fecha 10 e vence 20 → mesmo mês; fecha 28 e vence 5 → dia 5 do mês seguinte.
 */
function cardInvoiceDueDate(closingDay, dueDay, month, year) {
  const due = Math.max(1, parseInt(dueDay, 10) || 10);
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  const at = due > cardClosingDay(closingDay, dueDay) ? { year: y, month: m } : shiftMonth(y, m);
  return clampedDateString(at.year, at.month, due);
}

/** Mês/ano da fatura em que entra uma compra feita na data informada (YYYY-MM-DD). */
function cardInvoiceMonthOf(closingDay, dueDay, dateStr) {
  const day = String(dateStr).slice(0, 10);
  const [y, m] = day.split('-').map(n => parseInt(n, 10));
  return day > getCardBillingCycle(closingDay, dueDay, m, y).end ? shiftMonth(y, m) : { year: y, month: m };
}

/** Vencimento dessa fatura. */
function cardPurchaseDueDate(closingDay, dueDay, dateStr) {
  const ref = cardInvoiceMonthOf(closingDay, dueDay, dateStr);
  return cardInvoiceDueDate(closingDay, dueDay, ref.month, ref.year);
}

module.exports = {
  pad2,
  toLocalDateString,
  toLocalDateTimeString,
  lastDayOfMonth,
  clampedDateString,
  monthParams,
  shiftMonth,
  createdYearMonth,
  monthsSinceCreation,
  cardClosingDay,
  getCardBillingCycle,
  cardInvoiceDueDate,
  cardInvoiceMonthOf,
  cardPurchaseDueDate,
};
