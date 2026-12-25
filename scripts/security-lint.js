/**
 * scripts/security-lint.js
 * Verificação estática leve de segurança (Etapa 0.6 do RELATORIO_TECNICO_CORRECOES.md).
 * Falha com exit code 1 se encontrar padrões de risco crítico em src/.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');

const IGNORE_DIRS = new Set(['vendor', 'chunks', 'node_modules']);
const IGNORE_FILES = new Set(['app.bundle.js', 'preload.js', 'style.css']);

const CRITICAL_RULES = [
  {
    id: 'no-eval',
    pattern: /\beval\s*\(/,
    message: 'Uso proibido de eval()',
  },
  {
    id: 'no-new-function',
    pattern: /\bnew\s+Function\s*\(/,
    message: 'Uso proibido de new Function()',
  },
  {
    id: 'electron-node-integration',
    pattern: /nodeIntegration\s*:\s*true/,
    message: 'Electron BrowserWindow não pode habilitar nodeIntegration: true',
  },
  {
    id: 'electron-context-isolation-off',
    pattern: /contextIsolation\s*:\s*false/,
    message: 'Electron BrowserWindow não pode desabilitar contextIsolation',
  },
  {
    id: 'electron-web-security-off',
    pattern: /webSecurity\s*:\s*false/,
    message: 'Electron BrowserWindow não pode desabilitar webSecurity',
  },
  {
    id: 'hardcoded-adm-password',
    pattern: /hashSync\(\s*['"]adm['"]/,
    message: 'Senha padrão "adm" hardcoded proibida',
  },
  {
    id: 'no-inline-onclick',
    pattern: /\bonclick\s*=\s*["']/,
    message: 'Handler inline onclick= proibido (use delegação data-action para manter CSP estrita)',
  },
  {
    id: 'no-google-fonts-leak',
    pattern: /fonts\.googleapis\.com|fonts\.gstatic\.com/,
    message: 'Requisição externa ao Google Fonts proibida (conformidade LGPD Etapa 2.8)',
  },
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, files);
    } else if (entry.name.endsWith('.js') && !IGNORE_FILES.has(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function main() {
  const files = walk(SRC);
  const findings = [];

  for (const file of files) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
      for (const rule of CRITICAL_RULES) {
        if (rule.pattern.test(line)) {
          findings.push({ file: rel, line: idx + 1, rule: rule.id, message: rule.message });
        }
      }
    });
  }

  if (findings.length > 0) {
    console.error(`[security-lint] FALHOU — ${findings.length} violação(ões) encontrada(s):`);
    for (const f of findings) {
      console.error(`  - ${f.file}:${f.line} [${f.rule}] ${f.message}`);
    }
    process.exit(1);
  }

  console.log(`[security-lint] OK — ${files.length} arquivos auditados, 0 violações críticas.`);
}

main();
