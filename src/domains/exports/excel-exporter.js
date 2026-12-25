/**
 * src/domains/exports/excel-exporter.js
 * Serviço isolado de geração de planilhas financeiras (.xlsx) mensais e anuais.
 */
const XLSX = require('xlsx');
const { pad2 } = require('../../database/helpers/dates');
const { round2, netAmount } = require('../../database/helpers/money');

const MONTHS_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const ofType = (txs, type) => txs.filter(t => t.type === type);
const inPeriod = (txs, prefix) => txs.filter(t => String(t.date || '').startsWith(prefix));
const sumNet = (txs) => round2(txs.reduce((sum, t) => sum + round2(netAmount(t)), 0));

function formatTxType(type) {
  if (type === 'income') return 'Receita';
  if (type === 'transfer') return 'Transferência';
  return 'Despesa';
}

function formatTxRow(t) {
  return {
    'Data': String(t.date || '').split('-').reverse().join('/'),
    'Descrição': t.description,
    'Categoria': (t.category_icon || '') + ' ' + (t.category_name || ''),
    'Conta/Cartão': t.account_name || '',
    'Tipo': formatTxType(t.type),
    'Valor (R$)': round2(netAmount(t)),
    'Status': t.is_paid === 1 ? 'Pago' : 'Pendente'
  };
}

function formatRecurringRow(r) {
  return {
    'Nome': r.name,
    'Categoria': (r.cat_icon || '') + ' ' + (r.category_name || ''),
    'Tipo': r.type === 'income' ? 'Receita' : 'Despesa',
    'Valor (R$)': r.amount,
    'Dia de Vencimento': r.due_day,
    'Conta Vinculada': r.account_name || '',
    'Prioridade': r.is_priority === 1 ? 'Sim ⭐' : 'Não'
  };
}

function buildMonthlySheets(addRows, addObjects, txs, recurringItems, year, month) {
  const expenses = ofType(txs, 'expense');
  const totalIncome = sumNet(ofType(txs, 'income'));
  const totalExpense = sumNet(expenses);

  addRows('Resumo', [
    ['RESUMO MENSAL', `${pad2(month)}/${year}`],
    [],
    ['Indicador', 'Valor (R$)'],
    ['Total de Receitas', totalIncome],
    ['Total de Despesas', totalExpense],
    ['Saldo Líquido', round2(totalIncome - totalExpense)],
    [],
    ['STATUS DAS DESPESAS', ''],
    ['Despesas Pagas', sumNet(expenses.filter(t => t.is_paid === 1))],
    ['Despesas Pendentes', sumNet(expenses.filter(t => t.is_paid === 0))],
  ]);
  addObjects('Lançamentos', txs.map(formatTxRow));
  addObjects('Planejamento', recurringItems.map(formatRecurringRow));
}

function buildAnnualSheets(addRows, addObjects, txs, recurringItems, year) {
  const months = MONTHS_NAMES.map((name, i) => ({ name, txs: inPeriod(txs, `${year}-${pad2(i + 1)}-`) }));
  const summary = [
    ['RESUMO ANUAL', String(year)],
    [],
    ['Mês', 'Receitas (R$)', 'Despesas (R$)', 'Saldo (R$)']
  ];

  let yearlyIncome = 0;
  let yearlyExpense = 0;
  for (const m of months) {
    const income = sumNet(ofType(m.txs, 'income'));
    const expense = sumNet(ofType(m.txs, 'expense'));
    yearlyIncome += income;
    yearlyExpense += expense;
    summary.push([m.name, income, expense, income - expense]);
  }
  summary.push([], ['TOTAL ANUAL', yearlyIncome, yearlyExpense, yearlyIncome - yearlyExpense]);

  addRows('Resumo Anual', summary);
  for (const m of months) addObjects(m.name, m.txs.map(formatTxRow));
  addObjects('Planejamento Recorrente', recurringItems.map(formatRecurringRow));
}

async function exportFinancialWorkbook(db, { userId, month, year, type }) {
  try {
    const isMonthly = type === 'monthly';
    const period = isMonthly ? `${year}-${pad2(month)}` : `${year}`;
    const txs = inPeriod(db.getTransactions({ userId }), `${period}-`);
    const recurringItems = db.getRecurringItems(userId);

    const wb = XLSX.utils.book_new();
    const addRows = (name, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), name);
    const addObjects = (name, objects) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(objects), name);
    (isMonthly ? buildMonthlySheets : buildAnnualSheets)(addRows, addObjects, txs, recurringItems, year, month);

    return {
      success: true,
      filename: `relatorio-${isMonthly ? 'mensal' : 'anual'}-${period}.xlsx`,
      content: XLSX.write(wb, { type: 'base64', bookType: 'xlsx' }),
      isWebDownload: true
    };
  } catch (err) {
    console.error('Erro na exportação Excel:', err);
    return { success: false, error: err.message };
  }
}

module.exports = { exportFinancialWorkbook };
