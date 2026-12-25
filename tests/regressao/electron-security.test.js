const { test, describe } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { pathToFileURL } = require('url');
const {
  isTrustedRendererUrl,
  isTrustedSender,
  isHttpUrl,
  isAllowedRendererRequest,
  normalizeReleaseNotes,
  isSecurityRelease,
  pickLatestSnapshot,
} = require('../../src/desktop/electron-security');

const RENDERER_DIR = path.join(__dirname, '..', '..', 'src', 'renderer');
const appHtmlUrl = pathToFileURL(path.join(RENDERER_DIR, 'app.html')).href;

describe('electron-security: remetente/navegação confiável', () => {
  test('aceita file:// dentro do diretório do renderer (com query/hash)', () => {
    assert.strictEqual(isTrustedRendererUrl(appHtmlUrl, RENDERER_DIR), true);
    assert.strictEqual(isTrustedRendererUrl(appHtmlUrl + '?v=1#dash', RENDERER_DIR), true);
    const nested = pathToFileURL(path.join(RENDERER_DIR, 'chunks', 'x.html')).href;
    assert.strictEqual(isTrustedRendererUrl(nested, RENDERER_DIR), true);
  });

  test('rejeita file:// fora do renderer, path traversal e diretório irmão com prefixo igual', () => {
    const outside = pathToFileURL(path.join(RENDERER_DIR, '..', 'main.js')).href;
    assert.strictEqual(isTrustedRendererUrl(outside, RENDERER_DIR), false);
    const traversal = appHtmlUrl.replace('/app.html', '/../../package.json');
    assert.strictEqual(isTrustedRendererUrl(traversal, RENDERER_DIR), false);
    const sibling = pathToFileURL(RENDERER_DIR + '-evil' + path.sep + 'a.html').href;
    assert.strictEqual(isTrustedRendererUrl(sibling, RENDERER_DIR), false);
    // O próprio diretório (sem arquivo) não conta
    assert.strictEqual(isTrustedRendererUrl(pathToFileURL(RENDERER_DIR).href, RENDERER_DIR), false);
  });

  test('rejeita esquemas não-file, host UNC e entradas inválidas', () => {
    for (const u of ['https://evil.com/app.html', 'http://localhost:3000/', 'data:text/html,x', 'about:blank',
      'file://evil-host/share/app.html', '', null, undefined, 'nota url']) {
      assert.strictEqual(isTrustedRendererUrl(u, RENDERER_DIR), false, String(u));
    }
  });

  test('isTrustedSender valida event.senderFrame.url e falha fechado', () => {
    assert.strictEqual(isTrustedSender({ senderFrame: { url: appHtmlUrl } }, RENDERER_DIR), true);
    assert.strictEqual(isTrustedSender({ senderFrame: { url: 'https://evil.com' } }, RENDERER_DIR), false);
    assert.strictEqual(isTrustedSender({ senderFrame: null }, RENDERER_DIR), false);
    assert.strictEqual(isTrustedSender({}, RENDERER_DIR), false);
    assert.strictEqual(isTrustedSender(null, RENDERER_DIR), false);
  });

  test('isHttpUrl', () => {
    assert.strictEqual(isHttpUrl('https://pag.ae/x'), true);
    assert.strictEqual(isHttpUrl('http://example.com'), true);
    assert.strictEqual(isHttpUrl('file:///c:/x'), false);
    assert.strictEqual(isHttpUrl('javascript:alert(1)'), false);
    assert.strictEqual(isHttpUrl('mailto:a@b.c'), false);
  });
});

describe('electron-security: allowlist de requisições do renderer', () => {
  test('permite apenas recursos locais (sem saída externa para Google Fonts — LGPD Etapa 2.8)', () => {
    for (const u of [appHtmlUrl, 'devtools://devtools/bundled/x.html', 'data:image/png;base64,AA==', 'blob:file:///abc']) {
      assert.strictEqual(isAllowedRendererRequest(u), true, u);
    }
  });

  test('bloqueia qualquer destino externo (inclusive Google Fonts)', () => {
    for (const u of ['https://evil.com/?d=1', 'https://fonts.googleapis.com/css2?family=Inter',
      'https://fonts.gstatic.com/s/inter/v1/x.woff2', 'http://localhost:3000/api/rpc',
      'http://127.0.0.1:3000/', 'ws://evil.com', 'ftp://x', 'lixo', '']) {
      assert.strictEqual(isAllowedRendererRequest(u), false, u);
    }
  });
});

describe('electron-security: releaseNotes e snapshots', () => {
  test('normalizeReleaseNotes aceita string, array e nulo', () => {
    assert.strictEqual(normalizeReleaseNotes('abc'), 'abc');
    assert.strictEqual(normalizeReleaseNotes([{ version: '1', note: 'a' }, { version: '2', note: 'b' }, null, { note: null }]), 'a\nb');
    assert.strictEqual(normalizeReleaseNotes(null), '');
    assert.strictEqual(normalizeReleaseNotes(undefined), '');
    assert.strictEqual(normalizeReleaseNotes({}), '');
  });

  test('isSecurityRelease não lança com array e detecta palavras-chave', () => {
    assert.strictEqual(isSecurityRelease([{ note: 'Correção de Segurança LGPD' }]), true);
    assert.strictEqual(isSecurityRelease('Security fix'), true);
    assert.strictEqual(isSecurityRelease([{ note: 'Novo gráfico' }]), false);
    assert.strictEqual(isSecurityRelease(null), false);
  });

  test('pickLatestSnapshot ordena por mtime e prefere a versão anterior', () => {
    const entries = [
      { name: 'pre_update_v1.9.0_to_v2.0.0_z.db', mtimeMs: 100 },
      { name: 'pre_update_v2.0.0_to_v2.1.0_a.db', mtimeMs: 300 },
      { name: 'pre_update_v2.0.0_to_v2.1.0_b.db', mtimeMs: 200 },
      { name: 'pre_rollback_v2.1.0_x.db', mtimeMs: 999 },
      { name: 'outro.txt', mtimeMs: 1000 },
    ];
    assert.strictEqual(pickLatestSnapshot(entries, '2.0.0').name, 'pre_update_v2.0.0_to_v2.1.0_a.db');
    // Sem correspondência para a versão: o mais recente por mtime (não alfabético)
    assert.strictEqual(pickLatestSnapshot(entries, '0.1.0').name, 'pre_update_v2.0.0_to_v2.1.0_a.db');
    assert.strictEqual(pickLatestSnapshot([{ name: 'pre_rollback_v1.db', mtimeMs: 1 }], '1'), null);
    assert.strictEqual(pickLatestSnapshot([], '1'), null);
  });

  test('pickLatestSnapshot não confunde 2.0.0 com 2.0.01', () => {
    const entries = [
      { name: 'pre_update_v2.0.01_to_v3_a.db', mtimeMs: 500 },
      { name: 'pre_update_v2.0.0_to_v3_b.db', mtimeMs: 100 },
    ];
    assert.strictEqual(pickLatestSnapshot(entries, '2.0.0').name, 'pre_update_v2.0.0_to_v3_b.db');
  });
});
