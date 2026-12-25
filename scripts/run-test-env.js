/**
 * scripts/run-test-env.js
 * Launcher multiplataforma para `npm test` (Windows + Linux + CI).
 * Define ELECTRON_RUN_AS_NODE=1 sem depender de shell POSIX ou cross-env,
 * evitando travamento do Electron GUI quando stdout/stderr são redirecionados.
 */
const { spawn } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..');
// require('electron') retorna o caminho exato do executável (electron.exe / electron),
// dispensando shell:true e evitando quebra em caminhos com espaços.
const electronBin = require('electron');
const runner = path.join(__dirname, 'run-tests.js');

const child = spawn(electronBin, [runner, ...process.argv.slice(2)], {
  cwd: ROOT,
  stdio: 'inherit',
  shell: false,
  env: {
    ...process.env,
    ELECTRON_RUN_AS_NODE: '1',
    NODE_ENV: 'test',
  },
});

const HARD_TIMEOUT_MS = 180_000;
const timer = setTimeout(() => {
  console.error(`\n❌ Timeout global de ${HARD_TIMEOUT_MS / 1000}s excedido na suíte de testes.`);
  try { child.kill('SIGKILL'); } catch (e) {}
  process.exit(124);
}, HARD_TIMEOUT_MS);
timer.unref();

child.on('exit', (code, signal) => {
  clearTimeout(timer);
  if (signal) process.exit(1);
  process.exit(code ?? 1);
});
