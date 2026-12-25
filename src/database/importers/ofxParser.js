/**
 * OFX (Open Financial Exchange) PARSER
 * Lê extratos bancários .ofx de qualquer instituição bancária brasileira.
 */

/**
 * Converte string monetária em número JS suportando padrões BR ("1.250,50", "-50,00", "R$ 100,00", "50,00D")
 * e US ("1,250.50", "-50.00", "(150.00)"). Retorna NaN se inválida.
 */
function parseMonetaryNumber(raw) {
  if (raw === null || raw === undefined) return NaN;
  let s = String(raw).trim();
  if (!s) return NaN;

  let forceNegative = false;
  let forcePositive = false;

  // Parênteses contábeis: (150,00) -> -150.00
  if (s.startsWith('(') && s.endsWith(')')) {
    forceNegative = true;
    s = s.slice(1, -1).trim();
  }
  // Sufixo D/C (Débito/Crédito) comum em extratos brasileiros
  if (/[dD]$/.test(s) && !/[a-ce-zA-CE-Z]$/.test(s.slice(0, -1))) {
    forceNegative = true;
    s = s.slice(0, -1).trim();
  } else if (/[cC]$/.test(s) && !/[a-bd-zA-BD-Z]$/.test(s.slice(0, -1))) {
    forcePositive = true;
    s = s.slice(0, -1).trim();
  }

  s = s.replace(/R\$/gi, '').replace(/\$/g, '').replace(/\s+/g, '');
  if (!s) return NaN;

  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma !== -1 && lastDot !== -1) {
    // O último separador é o decimal
    if (lastComma > lastDot) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (lastComma !== -1) {
    // Apenas vírgula: se houver 1-2 dígitos após a última vírgula -> decimal BR; senão milhar US
    const decPart = s.slice(lastComma + 1);
    if (decPart.length === 3 && /^\d{1,3}(,\d{3})+$/.test(s.replace(/^[+-]/, ''))) {
      s = s.replace(/,/g, '');
    } else {
      s = s.replace(',', '.');
    }
  } else if (lastDot !== -1) {
    // Apenas ponto: se houver padrão de milhar BR (ex: 1.000 ou 1.250.000) sem centavos
    if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
  }

  let num = Number(s);
  if (!Number.isFinite(num)) return NaN;
  if (forceNegative) num = -Math.abs(num);
  else if (forcePositive) num = Math.abs(num);
  return Math.round(num * 100) / 100;
}

function isValidIsoDate(yyyy, mm, dd) {
  const y = parseInt(yyyy, 10);
  const m = parseInt(mm, 10);
  const d = parseInt(dd, 10);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return false;
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && (dt.getUTCMonth() + 1) === m && dt.getUTCDate() === d;
}

/** Valor de uma tag OFX; em SGML a tag não é fechada e o valor vai até o fim da linha. */
function readTag(text, tag, fallback = '') {
  const match = text.match(new RegExp(`<${tag}>([^<\\n]+)`, 'i'));
  return match ? match[1].trim() : fallback;
}

function parseOfx(ofxString) {
  if (!ofxString || typeof ofxString !== 'string') {
    throw new Error('Arquivo OFX vazio ou formato inválido.');
  }

  // Normaliza quebras de linha
  const content = ofxString.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Extrai informações da conta
  const bankId = readTag(content, 'BANKID');
  const acctId = readTag(content, 'ACCTID');
  const bankName = readTag(content, 'ORG');

  // Extrai transações <STMTTRN> ... </STMTTRN> ou sem tag de fechamento (SGML)
  const transactions = [];
  const trnRegex = /<STMTTRN>([\s\S]*?)(?:<\/STMTTRN>|(?=<STMTTRN>)|(?=<\/BANKTRANLIST>))/gi;
  let match;

  while ((match = trnRegex.exec(content)) !== null) {
    const trnBlock = match[1];

    const description = readTag(trnBlock, 'MEMO', readTag(trnBlock, 'NAME', 'Lançamento Bancário')).replace(/\s+/g, ' ');

    // Formata e valida a data (YYYYMMDD... -> YYYY-MM-DD)
    const [, yyyy, mm, dd] = readTag(trnBlock, 'DTPOSTED').replace(/\D/g, '').match(/^(\d{4})(\d{2})(\d{2})/) || [];
    if (!isValidIsoDate(yyyy, mm, dd)) continue;

    const amountNum = parseMonetaryNumber(readTag(trnBlock, 'TRNAMT'));
    if (!Number.isFinite(amountNum) || amountNum === 0) continue;

    transactions.push({
      fitid: readTag(trnBlock, 'FITID'),
      date: `${yyyy}-${mm}-${dd}`,
      amount: Math.abs(amountNum),
      rawAmount: amountNum,
      type: amountNum > 0 ? 'income' : 'expense',
      rawType: readTag(trnBlock, 'TRNTYPE', 'OTHER').toUpperCase(),
      description,
      suggestedCategory: guessCategory(description)
    });
  }

  return {
    bankId,
    acctId,
    bankName,
    totalTransactions: transactions.length,
    transactions
  };
}

/**
 * Heurística de auto-categorização inteligente baseada em palavras-chave bancárias
 */
function guessCategory(description) {
  const desc = (description || '').toLowerCase();

  if (/uber|99app|posto|combust|gasolina|estaciona|sem parar|pedagio/i.test(desc)) {
    return 'Transporte';
  }
  if (/mercado|supermercado|carrefour|pao de acucar|assai|atacad|hortifruti|padaria|acougue|ifood|restaurante|lanchonete|burger|pizza/i.test(desc)) {
    return 'Alimentação';
  }
  if (/farmacia|droga|drogaria|panvel|raia|medico|consulta|laboratorio|hospital|dentista|odont/i.test(desc)) {
    return 'Saúde';
  }
  if (/netflix|spotify|cinema|amazon prime|disney|steam|playstation|xbox|show|ingresso/i.test(desc)) {
    return 'Lazer / Assinaturas';
  }
  if (/copel|enel|cemig|light|energia|sabesp|sanepar|corsan|agua|internet|claro|vivo|tim|aluguel|condominio/i.test(desc)) {
    return 'Moradia / Contas Básicas';
  }
  if (/escola|colegio|faculdade|universidade|curso|livraria|udemy|idiomas/i.test(desc)) {
    return 'Educação';
  }
  if (/salario|remuneracao|folha|ted recebida|pix recebido|pro-labore|honorarios/i.test(desc)) {
    return 'Salário / Renda';
  }

  return 'Outros';
}

module.exports = { parseOfx, guessCategory, parseMonetaryNumber, isValidIsoDate };
