/**
 * src/database/helpers/money.js
 * Arredondamento e valor líquido. Funções puras.
 */

/** Arredonda dinheiro que será GRAVADO: corrige o meio centavo binário (1.005 → 1.01) e troca NaN/Infinity por 0. */
function roundMoney(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Arredondamento simples dos relatórios. NÃO é intercambiável com roundMoney: aqui 1.005 → 1
 * e NaN continua NaN. Trocar um pelo outro muda valores na tela.
 */
const round2 = (n) => Math.round(n * 100) / 100;

/** Uma casa decimal (percentuais e meses dos relatórios). */
const round1 = (n) => Math.round(n * 10) / 10;

/** Valor líquido = valor + multa/juros − desconto, SEM arredondar (equivale a netAmountSql em SQL). */
function netAmount(row) {
  return Number(row.amount || 0) + Number(row.penalty_amount || 0) - Number(row.discount_amount || 0);
}

module.exports = { roundMoney, round2, round1, netAmount };
