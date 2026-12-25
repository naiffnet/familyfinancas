/**
 * scripts/start-web-dev.js
 * Inicia o servidor web (server.js) usando o runtime Node do Electron (compatível com better-sqlite3),
 * mantendo stdout/stderr visíveis no terminal Windows.
 */
const { spawn } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const electronBin = require('electron');

const child = spawn(electronBin, [path.join(ROOT, 'server.js')], {
  cwd: ROOT,
  stdio: 'inherit',
  shell: false,
  env: {
    ...process.env,
    ELECTRON_RUN_AS_NODE: '1',
  },
});

process.on('SIGINT', () => { try { child.kill(); } catch (_) {} process.exit(0); });
process.on('SIGTERM', () => { try { child.kill(); } catch (_) {} process.exit(0); });
child.on('exit', (code) => process.exit(code ?? 0));
