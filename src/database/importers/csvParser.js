/**
 * CSV BANK STATEMENT PARSER
 * Processa extratos em arquivo .csv emitidos por bancos brasileiros.
 */

const { guessCategory, parseMonetaryNumber, isValidIsoDate } = require('./ofxParser');

/**
 * Divide uma linha CSV seguindo RFC 4180 (suporta aspas com delimitador interno e aspas escapadas "").
 */
function splitCsvLine(line, delimiter) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

function parseCsvDate(rawDate) {
  const s = String(rawDate || '').trim();
  if (!s) return null;
  const br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (br) {
    const dd = br[1].padStart(2, '0');
    const mm = br[2].padStart(2, '0');
    const yyyy = br[3].length === 2 ? `20${br[3]}` : br[3];
    return isValidIsoDate(yyyy, mm, dd) ? `${yyyy}-${mm}-${dd}` : null;
  }
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return isValidIsoDate(iso[1], iso[2], iso[3]) ? `${iso[1]}-${iso[2]}-${iso[3]}` : null;
  }
  return null;
}

function parseCsv(csvString) {
  if (!csvString || typeof csvString !== 'string') {
    throw new Error('Arquivo CSV vazio ou formato inválido.');
  }

  const lines = csvString.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) {
    return { totalTransactions: 0, transactions: [] };
  }

  // Identifica delimitador (, ou ;)
  const headerLine = lines[0];
  const delimiter = headerLine.includes(';') ? ';' : ',';

  const headers = splitCsvLine(headerLine, delimiter).map(h => h.toLowerCase());

  // Identifica colunas
  let dateIdx = headers.findIndex(h => h.includes('data') || h.includes('date'));
  let descIdx = headers.findIndex(h => h.includes('descri') || h.includes('memo') || h.includes('historico') || h.includes('title') || h.includes('estabelecimento'));
  let amountIdx = headers.findIndex(h => h.includes('valor') || h.includes('amount') || h.includes('real'));
  if (amountIdx === -1) amountIdx = headers.findIndex(h => h.includes('saldo'));
  let dcIdx = headers.findIndex(h => h === 'd/c' || h === 'dc' || h.includes('debito/credito') || h.includes('natureza'));
  let catIdx = headers.findIndex(h => h.includes('categ') || (h.includes('tipo') && h !== headers[dcIdx]));

  if (dateIdx === -1) dateIdx = 0;
  if (descIdx === -1) descIdx = 1;
  if (amountIdx === -1) amountIdx = 2;

  const transactions = [];

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i];
    const parts = splitCsvLine(rawLine, delimiter);
    if (parts.length < 2) continue;

    const rawDate = parts[dateIdx] || '';
    const formattedDate = parseCsvDate(rawDate);
    if (!formattedDate) continue; // Rejeita datas inválidas em vez de substituir por hoje

    const description = parts[descIdx] || 'Lançamento CSV';
    const rawAmount = parts[amountIdx] || '';
    const bankCategory = catIdx !== -1 ? (parts[catIdx] || '') : '';
    const dcFlag = dcIdx !== -1 ? (parts[dcIdx] || '').trim().toUpperCase() : '';

    let amountNum = parseMonetaryNumber(rawAmount);
    if (!Number.isFinite(amountNum) || amountNum === 0) continue;

    if (dcFlag === 'D' || dcFlag === 'DEBITO' || dcFlag === 'DÉBITO') {
      amountNum = -Math.abs(amountNum);
    } else if (dcFlag === 'C' || dcFlag === 'CREDITO' || dcFlag === 'CRÉDITO') {
      amountNum = Math.abs(amountNum);
    }

    const type = amountNum >= 0 ? 'income' : 'expense';
    const absoluteAmount = Math.abs(amountNum);

    transactions.push({
      date: formattedDate,
      amount: absoluteAmount,
      rawAmount: amountNum,
      type,
      description,
      suggestedCategory: bankCategory || guessCategory(description)
    });
  }

  return {
    totalTransactions: transactions.length,
    transactions
  };
}

module.exports = { parseCsv };
