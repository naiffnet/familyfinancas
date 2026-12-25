/** Leitor de nota fiscal, PIX, boleto e texto de PDF. */
const { test, describe } = require('node:test');
const assert = require('node:assert');
const { computeEmvCrc16, parseSingleCode, extractInfoFromText, mergeScanResults } = require('../../src/renderer/features/scanner/nfce-parser');

const tlv = (tag, v) => tag + String(v.length).padStart(2, '0') + v;
const semCrc = `${tlv('00', '01')}${tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', 'chave@exemplo.test'))}${tlv('54', '45.90')}${tlv('59', 'PADARIA TESTE')}6304`;
const PIX = semCrc + computeEmvCrc16(semCrc);
// UF 43 (RS), ano/mês 2603, CNPJ fictício, modelo 65, série 001, número 123
const CHAVE = `4326031122233300018165001000000123${'1234567890'}`;

describe('Leitor de códigos', () => {
  test('PIX vira despesa com valor e recebedor; código adulterado não', () => {
    const r = parseSingleCode(PIX);
    assert.deepStrictEqual([r.isPix, r.amount, r.description], [true, 45.9, 'PIX para PADARIA TESTE']);
    assert.strictEqual(parseSingleCode(PIX.replace('45.90', '95.90')).isPix, false);
    assert.strictEqual(parseSingleCode(''), null);
  });

  test('boleto bancário e conta de concessionária trazem o valor', () => {
    const boleto = parseSingleCode(`${'1'.repeat(37)}0000012345`);
    assert.deepStrictEqual([boleto.isBoleto, boleto.amount, boleto.docType], [true, 123.45, 'Boleto Bancário']);
    const luz = parseSingleCode(`8360${'00000009876'}${'1'.repeat(33)}`);
    assert.deepStrictEqual([luz.amount, luz.description], [98.76, 'Fatura de Concessionária']);
  });

  test('nota fiscal: chave, estado, número, competência, valor e data', () => {
    const r = parseSingleCode(`https://www.sefaz.rs.gov.br/NFCE?chNFe=${CHAVE}&vNF=87,40&dhEmi=2026-03-15`);
    assert.deepStrictEqual([r.accessKey, r.uf, r.nNF, r.model, r.amount, r.date, r.competence], [CHAVE, 'RS', '123', '65', 87.4, '2026-03-15', '2026-03']);
    const comBarras = parseSingleCode(`https://nfce.exemplo.test/?p=${CHAVE}|2|1|1|33.50|${Buffer.from('2026-03-09').toString('hex')}`);
    assert.deepStrictEqual([comBarras.amount, comBarras.date], [33.5, '2026-03-09']);
    assert.strictEqual(parseSingleCode(CHAVE).date, '2026-03-01', 'sem data, usa o mês da chave');
  });

  test('texto de PDF: vencimento, referência, valor e emissor', () => {
    const r = extractInfoFromText('Beneficiário: Escola Exemplo\nReferência: 02/2026\nVencimento: 10/03/2026\nTotal a pagar: R$ 1.234,56');
    assert.deepStrictEqual([r.description, r.date, r.competence, r.amount], ['Escola Exemplo', '2026-03-10', '2026-02', 1234.56]);
  });

  test('nota e PIX da mesma compra viram um lançamento só', () => {
    const r = mergeScanResults([CHAVE, PIX, PIX], extractInfoFromText('Vencimento: 20/03/2026'));
    assert.deepStrictEqual([r.accessKey, r.isPix, r.amount, r.date], [CHAVE, true, 45.9, '2026-03-20']);
    assert.match(r.notes, /Chave NF: .*\nPIX Copia e Cola: /);
    assert.strictEqual(mergeScanResults([]), null);
  });
});
