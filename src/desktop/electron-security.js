/**
 * electron-security.js — Helpers puros de segurança do processo principal do Electron.
 * Sem dependência de 'electron' para permitir testes unitários em Node puro.
 */

const path = require('path');
const { fileURLToPath } = require('url');

function parseUrl(rawUrl) {
  try {
    return new URL(rawUrl);
  } catch (e) {
    return null;
  }
}

// Converte uma URL file:// em caminho absoluto; retorna null para qualquer outra coisa.
function fileUrlToPathSafe(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl) return null;
  const parsed = parseUrl(rawUrl);
  if (!parsed || parsed.protocol !== 'file:') return null;
  // file://host/... vira caminho UNC no Windows — nunca é confiável.
  if (parsed.host) return null;
  try {
    return fileURLToPath(parsed);
  } catch (e) {
    return null;
  }
}

function normalizeForCompare(p, platform) {
  const resolved = path.resolve(p);
  return (platform || process.platform) === 'win32' ? resolved.toLowerCase() : resolved;
}

// true se a URL for file:// apontando para um arquivo DENTRO do diretório do renderer.
function isTrustedRendererUrl(rawUrl, rendererDir, platform) {
  const filePath = fileUrlToPathSafe(rawUrl);
  if (!filePath || !rendererDir) return false;
  const base = normalizeForCompare(rendererDir, platform);
  const target = normalizeForCompare(filePath, platform);
  return target.startsWith(base + path.sep);
}

// Valida o remetente de uma chamada IPC (event.senderFrame).
function isTrustedSender(event, rendererDir, platform) {
  if (!event) return false;
  const frame = event.senderFrame;
  if (!frame || typeof frame.url !== 'string') return false;
  return isTrustedRendererUrl(frame.url, rendererDir, platform);
}

function isHttpUrl(rawUrl) {
  const parsed = parseUrl(rawUrl);
  return !!parsed && (parsed.protocol === 'http:' || parsed.protocol === 'https:');
}

// Links que podem abrir no navegador do sistema SEM confirmação (https, sem porta/credenciais).
// Qualquer outro http(s) exige confirmação do usuário: um XSS não consegue exfiltrar dados
// abrindo silenciosamente https://atacante/?dados=... no navegador.
const TRUSTED_EXTERNAL_HOSTS = new Set(['github.com', 'www.github.com', 'pag.ae']);

function isTrustedExternalUrl(rawUrl) {
  const parsed = parseUrl(rawUrl);
  return !!parsed && parsed.protocol === 'https:'
    && TRUSTED_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase())
    && !parsed.port && !parsed.username && !parsed.password;
}

// Esquemas locais que o renderer pode requisitar (zero saída externa: elimina vazamento de IP/LGPD e exfiltração via XSS).
const ALLOWED_SCHEMES = new Set(['file:', 'devtools:', 'data:', 'blob:', 'about:', 'chrome-extension:']);

function isAllowedRendererRequest(rawUrl) {
  const parsed = parseUrl(rawUrl);
  return !!parsed && ALLOWED_SCHEMES.has(parsed.protocol);
}

// electron-updater entrega releaseNotes como string, array de { version, note } ou null.
function normalizeReleaseNotes(notes) {
  if (typeof notes === 'string') return notes;
  if (Array.isArray(notes)) {
    return notes
      .map(n => (n && typeof n === 'object' ? n.note : n))
      .filter(n => typeof n === 'string' && n)
      .join('\n');
  }
  return '';
}

function isSecurityRelease(notes) {
  const text = normalizeReleaseNotes(notes).toLowerCase();
  return text.includes('security') || text.includes('lgpd') || text.includes('segurança');
}

// Escolhe o snapshot pré-update mais recente (por mtime) entre { name, mtimeMs }.
// Prefere snapshots criados a partir da versão anterior; se não houver, usa o mais recente de todos.
function pickLatestSnapshot(entries, prevVersion) {
  const list = (entries || []).filter(e => e && typeof e.name === 'string' && e.name.startsWith('pre_update_v') && e.name.endsWith('.db'));
  if (list.length === 0) return null;
  const byMtimeDesc = (a, b) => (b.mtimeMs || 0) - (a.mtimeMs || 0);
  if (prevVersion) {
    const fromPrev = list.filter(e => e.name.startsWith(`pre_update_v${prevVersion}_to_v`)).sort(byMtimeDesc);
    if (fromPrev.length > 0) return fromPrev[0];
  }
  return list.slice().sort(byMtimeDesc)[0];
}

module.exports = {
  fileUrlToPathSafe,
  isTrustedRendererUrl,
  isTrustedSender,
  isHttpUrl,
  isTrustedExternalUrl,
  isAllowedRendererRequest,
  normalizeReleaseNotes,
  isSecurityRelease,
  pickLatestSnapshot,
};
