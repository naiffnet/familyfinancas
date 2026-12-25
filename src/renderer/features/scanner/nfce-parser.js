/**
 * src/renderer/features/scanner/nfce-parser.js
 * Interpreta o que o leitor captura: QR de NFC-e/NF-e/NF3e, PIX (BR Code), boleto e texto de PDF.
 * Puro, sem DOM nem globais do core: os testes carregam este arquivo por require no Node.
 */

const DOC_NF3E = 'Fatura de Energia (NF3e)';
const DOC_NFCE = 'Cupom Fiscal (NFC-e)';
const DOC_BY_NF_MODEL = { '55': 'Nota Fiscal (NF-e)', '65': DOC_NFCE, '66': DOC_NF3E };

const UF_BY_IBGE_CODE = {
  '11': 'RO', '12': 'AC', '13': 'AM', '14': 'RR', '15': 'PA', '16': 'AP', '17': 'TO', '21': 'MA', '22': 'PI',
  '23': 'CE', '24': 'RN', '25': 'PB', '26': 'PE', '27': 'AL', '28': 'SE', '29': 'BA', '31': 'MG', '32': 'ES',
  '33': 'RJ', '35': 'SP', '41': 'PR', '42': 'SC', '43': 'RS', '50': 'MS', '51': 'MT', '52': 'GO', '53': 'DF',
};

/** Raiz do CNPJ (8 primeiros dígitos) -> { name, cat, docType }. Agrupado por categoria e tipo de documento. */
const MERCHANTS_BY_CNPJ_ROOT = Object.fromEntries([
  ['Moradia', DOC_NF3E, {
    '08467115': 'CEEE Equatorial Energia', '02016440': 'RGE - Rio Grande Energia',
  }],
  ['Moradia', 'Fatura de Energia', {
    '61695227': 'Enel Distribuição', '04172213': 'Copel Energia', '02998611': 'Cemig Distribuição',
    '03378521': 'CPFL Paulista / Energia', '07526557': 'Neoenergia', '04895728': 'Energisa', '04423567': 'Light Energia',
  }],
  ['Moradia', 'Fatura de Água', {
    '92802784': 'Corsan - Água e Saneamento', '02429919': 'DMAE - Água e Esgotos', '43776517': 'Sabesp',
    '33352394': 'Cedae', '00628286': 'Sanepar', '17281106': 'Copasa',
  }],
  ['Moradia', 'Fatura Telecom', {
    '02558157': 'Telefônica / Vivo', '33000118': 'Telefônica Brasil (Vivo)', '40432544': 'Claro / NET',
    '04206050': 'TIM Brasil', '05423963': 'Oi Telecomunicações',
  }],
  ['Moradia', DOC_NFCE, {
    '00776574': 'Cassol Centerlar', '01438784': 'Leroy Merlin',
  }],
  ['Alimentação', DOC_NFCE, {
    '94896792': 'Supermercados Rissul', '92754738': 'Supermercado Zaffari', '45543915': 'Carrefour Supermercado',
    '01545822': 'Supermercados Asun', '07170938': 'Stok Center Atacado', '06057223': 'Assaí Atacadista',
    '47508411': 'Pão de Açúcar / Extra', '75315333': 'Bistek Supermercados', '83646984': 'Fort Atacadista',
    '02502844': 'Angeloni Supermercados', '42591651': 'McDonald\'s', '13574594': 'Burger King',
  }],
  ['Saúde', DOC_NFCE, {
    '92999999': 'Farmácia Panvel', '92999704': 'Farmácia Panvel', '92665611': 'Farmácia Panvel',
    '61585865': 'Droga Raia / Drogasil', '88212147': 'Farmácias São João', '05493015': 'Farmácia Pague Menos',
  }],
  ['Transporte', DOC_NFCE, {
    '33000167': 'Posto Petrobras', '33453598': 'Posto Shell', '33337122': 'Posto Ipiranga',
  }],
  ['Vestuário', DOC_NFCE, {
    '92798735': 'Lojas Renner', '61099966': 'Lojas Riachuelo', '45242914': 'Lojas C&A',
  }],
].flatMap(([cat, docType, names]) => Object.entries(names).map(([root, name]) => [root, { name, cat, docType }])));

/** Plano B para QR sem chave de acesso: reconhece a loja pelo próprio link. */
const MERCHANTS_BY_URL = [
  { pattern: /zaffari|bourbon/i, name: 'Supermercado Zaffari', cat: 'Alimentação' },
  { pattern: /carrefour/i, name: 'Carrefour', cat: 'Alimentação' },
  { pattern: /rissul|unidasul|macromix/i, name: 'Supermercados Rissul', cat: 'Alimentação' },
  { pattern: /pao.*acucar|extra|assai/i, name: 'Supermercado', cat: 'Alimentação' },
  { pattern: /panvel/i, name: 'Farmácia Panvel', cat: 'Saúde' },
  { pattern: /raia|drogasil/i, name: 'Droga Raia / Drogasil', cat: 'Saúde' },
  { pattern: /sao.*joao/i, name: 'Farmácia São João', cat: 'Saúde' },
  { pattern: /pague.*menos/i, name: 'Farmácia Pague Menos', cat: 'Saúde' },
  { pattern: /ipiranga/i, name: 'Posto Ipiranga', cat: 'Transporte' },
  { pattern: /shell/i, name: 'Posto Shell', cat: 'Transporte' },
  { pattern: /petrobras|vibra/i, name: 'Posto Petrobras', cat: 'Transporte' },
  { pattern: /mcdonald/i, name: 'McDonald\'s', cat: 'Alimentação' },
  { pattern: /burger.*king/i, name: 'Burger King', cat: 'Alimentação' },
  { pattern: /renner/i, name: 'Lojas Renner', cat: 'Vestuário' },
  { pattern: /riachuelo/i, name: 'Lojas Riachuelo', cat: 'Vestuário' },
];

/** Concessionárias reconhecidas pelo texto da fatura quando o CNPJ não ajuda. */
const UTILITIES_BY_TEXT = [
  { pattern: /COMPANHIA ESTADUAL DE DISTRIBUI[ÇC][AÃ]O|CEEE/i, name: 'CEEE Equatorial Energia', docType: DOC_NF3E },
  { pattern: /RGE SUL|RIO GRANDE ENERGIA/i, name: 'RGE - Rio Grande Energia', docType: DOC_NF3E },
  { pattern: /CORSAN|COMPANHIA RIOGRANDENSE DE SANEAMENTO/i, name: 'Corsan - Água e Saneamento', docType: 'Fatura de Água' },
  { pattern: /DMAE/i, name: 'DMAE - Água e Esgotos', docType: 'Fatura de Água' },
];

/** Rótulos de documento que o texto do PDF costuma trazer no lugar do nome da loja. */
const NOT_MERCHANT_TERMS = ['UNIDADE CONSUMIDORA', 'REFERÊNCIA', 'REFERENCIA', 'AGÊNCIA', 'AGENCIA', 'CÓDIGO', 'CODIGO', 'NOTA FISCAL', 'DANFE', 'DOCUMENTO AUXILIAR', 'EXTRATO', 'CONSUMIDOR', 'VALOR A PAGAR', 'TOTAL A PAGAR', 'FATURA DE ENERGIA', 'VIA DO CONSUMIDOR', 'EMISSÃO', 'EMISSAO', 'CHAVE DE ACESSO', 'CHAVE DE CONSULTA', 'PROTOCOLO', 'INFORMAÇÕES FISCAIS', 'ESTADO DO RIO GRANDE DO SUL', 'SECRETARIA DA FAZENDA'];

// ── Utilitários ────────────────────────
// Data do próprio aparelho (em UTC viraria o dia seguinte depois das 21h)
const todayLocalDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const onlyDigits = (str) => str.replace(/[^0-9]/g, '');
const withInvoiceNumber = (name, nNF) => `${name}${nNF ? ` (#${nNF})` : ''}`;
const merchantByCnpj = (cnpj) => MERCHANTS_BY_CNPJ_ROOT[onlyDigits(cnpj).substring(0, 8)];

function isInvalidMerchantName(str) {
  if (!str) return true;
  const s = str.trim().toUpperCase();
  return NOT_MERCHANT_TERMS.some(term => s.includes(term)) || s.length < 3;
}

/** Primeira data AAAA-MM-DD do texto. */
function isoDateIn(str) {
  const m = str.match(/\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : null;
}

/** Primeira data DD/MM/AAAA do texto, já em AAAA-MM-DD. */
function brDateIn(str) {
  const m = str.match(/(\d{2})\/(\d{2})\/(\d{4})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

/** 'DD?MM?AAAA' ou 'AAAA?MM?DD', com ponto, barra ou hífen, em AAAA-MM-DD. */
function toIsoDate(dateStr) {
  const parts = dateStr.split(/[./-]/);
  return parts[0].length === 4 ? parts.join('-') : parts.reverse().join('-');
}

function decodeHexAscii(str) {
  if (!/^(?:[0-9a-fA-F]{2}){2,}$/.test(str)) return null;
  const decoded = str.replace(/../g, hex => String.fromCharCode(parseInt(hex, 16)));
  return /^[\x20-\x7e]+$/.test(decoded) ? decoded : null;
}

/** Preenche em `entry` o que a chave de acesso de 44 dígitos informa: CNPJ, modelo, número e competência. */
function applyAccessKey(entry, key) {
  entry.accessKey = key;
  entry.cnpj = key.substring(6, 20).replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
  entry.model = key.substring(20, 22);
  entry.nNF = parseInt(key.substring(25, 34), 10).toString();
  entry.competence = `${parseInt(key.substring(2, 4), 10) + 2000}-${key.substring(4, 6)}`;
  entry.docType = DOC_BY_NF_MODEL[entry.model] || entry.docType;
  if (entry.model === '66') entry.suggestedCategory = 'Moradia';
}

/** Sem data no documento: usa o vencimento, o dia 1º da competência ou, na competência atual, hoje. */
function fillMissingDate(entry) {
  if (entry.date) return;
  const today = todayLocalDate();
  const thisMonth = today.slice(0, 7);
  entry.date = entry.dueDate || (entry.competence && entry.competence !== thisMonth ? `${entry.competence}-01` : today);
  entry.competence = entry.competence || thisMonth;
}

// ── PIX (EMVCo / BR Code) ──────────────
/**
 * Calcula CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF) usado pelo padrão EMVCo / BR Code PIX.
 */
function computeEmvCrc16(payloadWithoutCrc) {
  let crc = 0xFFFF;
  for (let i = 0; i < payloadWithoutCrc.length; i++) {
    crc ^= (payloadWithoutCrc.charCodeAt(i) << 8);
    for (let b = 0; b < 8; b++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
      } else {
        crc = (crc << 1) & 0xFFFF;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Parser TLV (Tag-Length-Value) estrito para EMVCo / BR Code.
 * Retorna um mapa `{ tag: value }` ou `null` se a estrutura estiver truncada/malformada.
 */
function parseEmvTlv(str) {
  const fields = {};
  let pos = 0;
  while (pos < str.length) {
    if (pos + 4 > str.length) return null;
    const tag = str.substring(pos, pos + 2);
    const lenStr = str.substring(pos + 2, pos + 4);
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(lenStr)) return null;
    const len = parseInt(lenStr, 10);
    const valStart = pos + 4;
    const valEnd = valStart + len;
    if (valEnd > str.length) return null;
    fields[tag] = str.substring(valStart, valEnd);
    pos = valEnd;
  }
  return fields;
}

function parsePixPayload(text) {
  if (!text || typeof text !== 'string') return null;
  const clean = text.trim();
  // Padrão EMV QRCPS / BR Code: limite máximo de 512 caracteres (Etapa 2.4)
  if (!clean.startsWith('000201') || clean.length > 512) return null;

  const tlv = parseEmvTlv(clean);
  if (!tlv) return null;

  // Valida Merchant Account Info (tag 26) contendo GUI br.gov.bcb.pix
  const mai = tlv['26'] ? parseEmvTlv(tlv['26']) : null;
  const gui = mai && mai['00'] ? mai['00'].toLowerCase() : '';
  if (!gui.includes('br.gov.bcb.pix')) return null;

  // CRC16 (tag 63) é obrigatório no BR Code e precisa ser o último campo.
  // Código sem CRC ou com CRC divergente foi truncado ou adulterado: não é aceito como PIX.
  let crcValid = false;
  if (tlv['63'] && tlv['63'].length === 4) {
    const idxCrc = clean.lastIndexOf('6304');
    if (idxCrc >= 0 && idxCrc + 8 === clean.length) {
      const expected = computeEmvCrc16(clean.substring(0, idxCrc + 4));
      crcValid = expected === tlv['63'].toUpperCase();
    }
  }
  if (!crcValid) return null;

  const amount = Number(tlv['54']);
  const addData = tlv['62'] ? parseEmvTlv(tlv['62']) : null;
  return {
    isPix: true,
    pixCode: clean,
    amount: Number.isFinite(amount) && amount > 0 ? amount : null,
    receiver: (tlv['59'] || '').trim(),
    txid: ((addData && addData['05']) || '').trim(),
    city: (tlv['60'] || '').trim(),
    pixKey: mai['01'] || mai['25'] || '',
    crcValid,
  };
}

/** Localiza um BR Code válido (TLV + CRC16) dentro de um texto livre (OCR, colado, PDF). */
function findPixInText(fullText) {
  const compact = fullText.replace(/[\r\n]+/g, '');
  let start = compact.indexOf('000201');
  while (start !== -1) {
    const crcRe = /6304[0-9A-Fa-f]{4}/g;
    crcRe.lastIndex = start;
    let m;
    while ((m = crcRe.exec(compact)) !== null && m.index - start <= 512) {
      const parsed = parsePixPayload(compact.substring(start, m.index + 8));
      if (parsed) return parsed;
    }
    start = compact.indexOf('000201', start + 1);
  }
  return null;
}

// ── Um código lido ou colado -> sugestão de lançamento ──
function parsePixCode(text) {
  const pix = parsePixPayload(text);
  if (!pix) return null;
  const today = todayLocalDate();
  return {
    type: 'expense', amount: pix.amount, date: today, competence: today.slice(0, 7),
    description: pix.receiver ? `PIX para ${pix.receiver}` : 'Pagamento PIX', suggestedCategory: 'Moradia',
    docType: 'Pagamento PIX', accessKey: '', cnpj: '', nNF: '', uf: '', rawUrl: text, isPix: true, isBoleto: false,
    pixCode: pix.pixCode, pixReceiver: pix.receiver,
    notes: `PIX Copia e Cola: ${pix.pixCode}`
  };
}

/** Boleto bancário (47 dígitos) ou arrecadação de concessionária (48 dígitos, começando em 8). */
function parseBoletoCode(text) {
  const digits = onlyDigits(text);
  if ((digits.length !== 47 && digits.length !== 48) || text.includes('http')) return null;

  const isUtility = digits.startsWith('8');
  let amount = null;
  if (digits.length === 47) {
    const cents = parseInt(digits.slice(-10), 10);
    if (cents > 0) amount = cents / 100;
  } else if (isUtility) {
    const cents = parseInt(digits.substring(4, 15), 10);
    if (cents > 0 && cents < 99999999) amount = cents / 100;
  }
  const today = todayLocalDate();
  return {
    type: 'expense', amount, date: today, competence: today.slice(0, 7),
    description: isUtility ? 'Fatura de Concessionária' : 'Pagamento de Boleto',
    suggestedCategory: 'Moradia', docType: isUtility ? 'Fatura / Arrecadação' : 'Boleto Bancário',
    accessKey: '', cnpj: '', nNF: '', uf: '', rawUrl: text, isPix: false, isBoleto: true,
    boletoCode: digits, notes: `Código de Barras: ${text}`
  };
}

/** NFC-e / NF-e / NF3e: link da SEFAZ ou chave de acesso. */
function parseFiscalCode(text) {
  const result = {
    type: 'expense', amount: null, date: null, dueDate: null, competence: null, description: '',
    suggestedCategory: '', docType: DOC_NFCE, accessKey: '', cnpj: '', nNF: '', model: '',
    uf: '', rawUrl: text, isPix: false, isBoleto: false
  };
  const setDate = (date) => {
    if (!date) return;
    result.date = date;
    result.competence = date.slice(0, 7);
  };

  const keyMatch = text.match(/[?&](?:p|chNFe|chNF3e|chNFCe|chave|ch)=([0-9]{44})/i) || text.match(/\b([0-9]{44})\b/);
  if (keyMatch) {
    applyAccessKey(result, keyMatch[1]);
    result.uf = UF_BY_IBGE_CODE[keyMatch[1].substring(0, 2)] || 'BR';
  }

  const dateParam = text.match(/[?&](?:dhEmi|dEmi|data|date)=([^&|]+)/i);
  if (dateParam) {
    const rawDate = decodeURIComponent(dateParam[1]);
    setDate(brDateIn(rawDate) || isoDateIn(rawDate));
  }

  // Campos do QR separados por "|": valor e data podem vir em claro ou em hexadecimal.
  text.split('|').slice(1).forEach((part, idx) => {
    const token = part.trim();
    if (/^\d+[.,]\d+$/.test(token)) {
      const val = parseFloat(token.replace(',', '.'));
      // 1 e 2 nos três primeiros campos são versão/ambiente do QR, não valor
      if (val > 0 && !(idx < 3 && (val === 1 || val === 2)) && !result.amount) result.amount = val;
    }
    if (!result.date) setDate(isoDateIn(token) || brDateIn(token));

    const decoded = decodeHexAscii(token);
    if (!decoded) return;
    if (/^\d+[.,]\d+$/.test(decoded)) {
      const val = parseFloat(decoded.replace(',', '.'));
      if (val > 0 && !result.amount) result.amount = val;
    }
    if (!result.date) setDate(isoDateIn(decoded) || brDateIn(decoded));
  });

  if (!result.amount) {
    const valMatch = text.match(/[?&](?:vTot|vNF|valor|total|amount)=([0-9.,]+)/i);
    if (valMatch) result.amount = parseFloat(valMatch[1].replace(',', '.'));
  }

  fillMissingDate(result);

  const known = merchantByCnpj(result.cnpj);
  const merchant = known || MERCHANTS_BY_URL.find(m => m.pattern.test(text));
  if (merchant) {
    result.description = withInvoiceNumber(merchant.name, result.nNF);
    result.suggestedCategory = merchant.cat;
    if (known) result.docType = known.docType;
  } else {
    result.description = result.nNF ? `Nota Fiscal #${result.nNF}` : `Nota Fiscal (${result.uf || 'SEFAZ'})`;
    result.suggestedCategory = result.model === '66' ? 'Moradia' : 'Alimentação';
  }

  if (result.accessKey) result.notes = `Chave: ${result.accessKey}`;
  return result;
}

function parseSingleCode(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const text = raw.trim();
  return parsePixCode(text) || parseBoletoCode(text) || parseFiscalCode(text);
}

// ── Texto de PDF -> sugestão de lançamento ──
function extractInfoFromText(fullText) {
  if (!fullText || typeof fullText !== 'string') return null;
  const res = {
    type: 'expense', amount: null, date: null, dueDate: null, competence: null,
    description: '', suggestedCategory: 'Alimentação', docType: 'Fatura / Nota Fiscal',
    accessKey: '', cnpj: '', nNF: '', model: '', pixCode: null, boletoCode: null,
    notes: '', isPix: false, isBoleto: false
  };

  // 1. PIX Copia e Cola: cada "000201" candidato vai até o CRC ("6304" + 4 hex)
  //    e só é aceito se passar no parser TLV com CRC16 válido (nada de regex adivinhando o fim).
  const pix = findPixInText(fullText);
  if (pix) {
    res.pixCode = pix.pixCode;
    res.isPix = true;
    res.amount = pix.amount;
    res.description = pix.receiver;
  }

  // 2. Chave de Acesso NF (44 dígitos)
  const keyMatch = fullText.match(/\b(\d{4}(?:[.\s]?\d{4}){10})\b/) || fullText.match(/([0-9]{44})/);
  if (keyMatch) applyAccessKey(res, onlyDigits(keyMatch[1]));

  // 3. Código de Arrecadação Concessionária (48 dig) ou Boleto Bancário (47 dig)
  const bankSlip = fullText.match(/\b(\d{5}[.\s]?\d{5}\s+\d{5}[.\s]?\d{6}\s+\d{5}[.\s]?\d{6}\s+\d\s+\d{14})\b/);
  const utilitySlip = fullText.match(/\b(8\d{10}[-\s]?\d\s*\d{11}[-\s]?\d\s*\d{11}[-\s]?\d\s*\d{11}[-\s]?\d)\b/) || fullText.match(/\b(8\d{47})\b/);
  if (bankSlip || utilitySlip) {
    res.boletoCode = onlyDigits((bankSlip || utilitySlip)[0]);
    res.isBoleto = true;
    res.docType = bankSlip ? 'Boleto Bancário' : 'Fatura de Concessionária';
    res.suggestedCategory = 'Moradia';
  }

  // 4. Quem emitiu: CNPJ conhecido e, se faltar nome, o texto da concessionária
  if (!res.cnpj) {
    const cnpjMatch = fullText.match(/\b(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})\b/);
    if (cnpjMatch) res.cnpj = cnpjMatch[1];
  }
  const known = merchantByCnpj(res.cnpj);
  if (known) {
    res.description = known.name;
    res.suggestedCategory = known.cat;
    res.docType = known.docType;
  }
  if (isInvalidMerchantName(res.description)) {
    const utility = UTILITIES_BY_TEXT.find(u => u.pattern.test(fullText));
    if (utility) {
      res.description = utility.name;
      res.suggestedCategory = 'Moradia';
      res.docType = utility.docType;
    }
  }

  // 5. Vencimento, competência e emissão
  const dueMatch = fullText.match(/(?:data\s+de\s+vencimento|data\s+vencimento|vencimento|venc|vence\s+em|pagar\s+at[eé]|validade|data\s+limite)\s*[:\s]*(\d{2}[./-]\d{2}[./-]\d{4})/i) ||
                   fullText.match(/VENCIMENTO[\s\S]{1,80}?\b(\d{2}[./-]\d{2}[./-]\d{4})\b/i) ||
                   fullText.match(/R\$\s*[\d.,]+\s+(\d{2}[./-]\d{2}[./-]\d{4})/i) ||
                   fullText.match(/(\d{2}[./-]\d{2}[./-]\d{4})\s+\d{1,3}\.\d{3}\.\d{3}\.\d{3}/) ||
                   fullText.match(/(\d{2}[./-]\d{2}[./-]\d{4})\s*(?:data\s+de\s+vencimento|vencimento|venc)/i);
  if (dueMatch) {
    res.dueDate = toIsoDate(dueMatch[1]);
    res.date = res.dueDate;
  }

  const compMatch = fullText.match(/(?:m[eê]s\/ano|refer[eê]ncia|ref\.?|compet[eê]ncia)\s*[:\s]*(\d{2})\/(\d{4})/i) ||
                    fullText.match(/(\d{2})\/(\d{4})\s*(?:refer[eê]ncia|m[eê]s\/ano)/i) ||
                    fullText.match(/(?<!\d[\/-])(0[1-9]|1[0-2])\/(20\d{2})\b/);
  if (compMatch) {
    res.competence = `${compMatch[2]}-${compMatch[1]}`;
  } else if (res.dueDate && !res.competence) {
    res.competence = res.dueDate.slice(0, 7);
  }

  if (!res.date) {
    const emiMatch = fullText.match(/(?:emiss[aã]o|data\s+da\s+emiss[aã]o|emitido\s+em|data\s+de\s+emiss[aã]o)\s*[:\s]*(\d{2}[./-]\d{2}[./-]\d{4})/i) || fullText.match(/(?:emiss[aã]o)\s*[:\s]*(\d{4}[./-]\d{2}[./-]\d{2})/i);
    if (emiMatch) {
      res.date = toIsoDate(emiMatch[1]);
      if (!res.competence) res.competence = res.date.slice(0, 7);
    }
  }

  // 6. Valor e unidade consumidora
  if (!res.amount) {
    const valMatch = fullText.match(/(?:total\s+a\s+pagar|valor\s+a\s+pagar|valor\s+total|total\s+da\s+fatura|total\s+fatura|valor\s+do\s+documento|valor\s+cobrado|valor\s+l[ií]quido|total\s+da\s+nota|total\s+nota|total\s+geral|valor\s+fatura)\s*[:\s]*R?\$?\s*([\d.]+,\d{2})/i) ||
                     fullText.match(/R\$\s*([\d.]+,\d{2})\s*(?:total\s+a\s+pagar|vencimento|\d{2}[./-]\d{2})/i) ||
                     fullText.match(/R\$\s*([\d.]+,\d{2})/i);
    if (valMatch) {
      const amount = parseFloat(valMatch[1].replace(/\./g, '').replace(',', '.'));
      if (amount > 0) res.amount = amount;
    }
  }

  const ucMatch = fullText.match(/(?:unidade\s+consumidora|c[oó]digo\s+do\s+cliente|uc)\s*[:\s]*(\d{1,3}(?:\.\d{3})+(?:-\d+)?|\d{5,15})/i) || fullText.match(/(\d{1,3}\.\d{3}\.\d{3}\.\d{3}-\d{2})/);
  if (ucMatch) res.consumerUnit = ucMatch[1];

  // 7. Ainda sem nome: rótulo "Beneficiário/Razão social" e, por fim, descrição genérica
  if (isInvalidMerchantName(res.description)) {
    const merchantMatch = fullText.match(/(?:benefici[aá]rio|raz[aã]o\s+social|nome\s+empresarial|cedente|prestador|emitente|estabelecimento)\s*[:\s]*([^\n\r,;]{3,50})/i);
    if (merchantMatch && !isInvalidMerchantName(merchantMatch[1])) res.description = merchantMatch[1].trim();
  }
  if (isInvalidMerchantName(res.description)) {
    if (res.model === '66') res.description = 'Conta de Energia Elétrica';
    else if (res.isBoleto) res.description = 'Fatura / Boleto';
    else if (res.nNF) res.description = `Nota Fiscal #${res.nNF}`;
    else res.description = 'Despesa / Fatura';
  }
  return res;
}

// ── Junta os QR Codes lidos e o texto do PDF num só resultado ──
/** Nota fiscal + PIX da mesma conta viram um lançamento só, com os dados da nota e o código PIX. */
function mergeCodes(codes) {
  const uniqueCodes = [...new Set(codes.map(c => c.trim()).filter(Boolean))];
  if (!uniqueCodes.length) return null;

  let fiscal = null;
  let pix = null;
  for (const code of uniqueCodes) {
    const p = parseSingleCode(code);
    if (p.isPix) pix = p;
    else if (p.accessKey || p.rawUrl.includes('sefaz') || p.rawUrl.includes('nfce') || p.rawUrl.includes('nfe')) fiscal = p;
  }
  if (!fiscal || !pix) return fiscal || pix || parseSingleCode(uniqueCodes[0]);

  const merged = { ...fiscal, isPix: true, pixCode: pix.pixCode };
  if (!merged.amount && pix.amount) merged.amount = pix.amount;
  if (pix.pixReceiver && isInvalidMerchantName(merged.description)) {
    merged.description = withInvoiceNumber(pix.pixReceiver, merged.nNF);
  }
  return merged;
}

function mergeScanResults(codes, textData = null) {
  const fromCodes = mergeCodes(codes || []);
  const result = fromCodes || textData;
  if (!result) return null;

  if (fromCodes && textData) {
    if (textData.dueDate) {
      result.dueDate = textData.dueDate;
      result.date = textData.dueDate;
    }
    if (textData.competence) result.competence = textData.competence;
    if (textData.amount && !result.amount) result.amount = textData.amount;
    if (textData.pixCode && !result.pixCode) { result.pixCode = textData.pixCode; result.isPix = true; }
    if (textData.boletoCode && !result.boletoCode) { result.boletoCode = textData.boletoCode; result.isBoleto = true; }
    if (textData.accessKey && !result.accessKey) {
      const { accessKey, cnpj, nNF, model } = textData;
      Object.assign(result, { accessKey, cnpj, nNF, model });
    }
    if (result.docType === DOC_NFCE) result.docType = textData.docType;
    if (isInvalidMerchantName(result.description)) result.description = textData.description;
  }

  const known = merchantByCnpj(result.cnpj);
  if (known) {
    result.description = withInvoiceNumber(known.name, result.nNF);
    result.suggestedCategory = known.cat;
    result.docType = known.docType;
  }

  if (result.model === '66') {
    result.suggestedCategory = 'Moradia';
    result.docType = DOC_NF3E;
    if (isInvalidMerchantName(result.description)) result.description = 'Conta de Energia Elétrica';
  }

  fillMissingDate(result);
  if (isInvalidMerchantName(result.description)) {
    result.description = result.nNF ? `Nota Fiscal #${result.nNF}` : (result.isPix ? 'Pagamento PIX' : 'Despesa / Fatura');
  }

  const notesParts = [];
  if (result.accessKey) notesParts.push(`Chave NF: ${result.accessKey}`);
  if (result.pixCode) notesParts.push(`PIX Copia e Cola: ${result.pixCode}`);
  if (result.boletoCode) notesParts.push(`Linha Digitável: ${result.boletoCode}`);
  result.notes = notesParts.join('\n');
  return result;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { computeEmvCrc16, parseEmvTlv, parsePixPayload, parseSingleCode, extractInfoFromText, mergeScanResults };
}
