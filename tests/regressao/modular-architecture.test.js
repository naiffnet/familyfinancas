const { test, describe } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const AppDatabase = require('../../src/database/db');
const { CLIENT_RPC_MANIFEST, buildClientApiFromManifest } = require('../../src/shared/rpc-manifest');
const { createRpcRegistry } = require('../../src/server/rpc-registry');
const { exportFinancialWorkbook } = require('../../src/domains/exports/excel-exporter');
const { testBackupIntegrityPayload } = require('../../src/domains/backup/backup-manager');

describe('Arquitetura Modular v6.0 — Governança, Code-Splitting e Domínios', () => {
  test('Manifesto RPC unificado deve gerar a mesma árvore de namespaces e métodos para Electron e Web', () => {
    const calls = [];
    const clientApi = buildClientApiFromManifest((channel, ...args) => {
      calls.push({ channel, args });
      return Promise.resolve({ ok: true });
    });

    for (const [ns, methods] of Object.entries(CLIENT_RPC_MANIFEST)) {
      assert.ok(clientApi[ns], `Namespace ${ns} deve existir na API gerada`);
      for (const methodName of Object.keys(methods)) {
        assert.strictEqual(typeof clientApi[ns][methodName], 'function', `${ns}.${methodName} deve ser função`);
      }
    }

    clientApi.settings.set(7, 'theme', 'dark-emerald');
    assert.deepStrictEqual(calls[0], {
      channel: 'settings:set',
      args: [{ userId: 7, key: 'theme', value: 'dark-emerald' }],
    });

    clientApi.recurring.delete(42, '2026-11-01');
    assert.deepStrictEqual(calls[1], {
      channel: 'recurring:delete',
      args: [{ id: 42, fromDate: '2026-11-01' }],
    });
  });

  test('Todos os arquivos-fonte modulares em src/ devem respeitar o teto arquitetural (< 1000 linhas)', () => {
    const EXCLUDED_FILES = new Set([
      path.normalize(path.join(ROOT, 'src', 'renderer', 'app.bundle.js')),
      path.normalize(path.join(ROOT, 'src', 'renderer', 'style.css')),
      path.normalize(path.join(ROOT, 'src', 'desktop', 'preload.js')),
    ]);

    function walkSourceFiles(dir, acc = []) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.normalize(path.join(dir, entry.name));
        if (entry.isDirectory()) {
          if (entry.name === 'vendor' || entry.name === 'chunks') continue;
          walkSourceFiles(full, acc);
        } else if (entry.name.endsWith('.js') || entry.name.endsWith('.css')) {
          if (!EXCLUDED_FILES.has(full)) acc.push(full);
        }
      }
      return acc;
    }

    const srcFiles = walkSourceFiles(path.join(ROOT, 'src'));
    assert.ok(srcFiles.length >= 45, `Deve haver estrutura modular rica (encontrados: ${srcFiles.length})`);

    const violations = [];
    for (const f of srcFiles) {
      const lines = fs.readFileSync(f, 'utf8').split('\n').length;
      if (lines > 1000) {
        violations.push(`${path.relative(ROOT, f)} (${lines} linhas)`);
      }
    }
    assert.deepStrictEqual(violations, [], `God files acima de 1000 linhas encontrados: ${violations.join(', ')}`);
  });

  test('Bundle Core e todos os 8 Lazy Chunks devem existir, ter sintaxe JS válida e registrar exports', () => {
    const coreBundlePath = path.join(ROOT, 'src', 'renderer', 'app.bundle.js');
    assert.ok(fs.existsSync(coreBundlePath), 'app.bundle.js deve existir');
    const coreSizeKb = fs.statSync(coreBundlePath).size / 1024;
    assert.ok(coreSizeKb < 400, `Core bundle deve ser enxuto (<400 KB), atual: ${coreSizeKb.toFixed(1)} KB`);

    // Validação sintática via vm.Script (sem executar DOM)
    assert.doesNotThrow(() => new vm.Script(fs.readFileSync(coreBundlePath, 'utf8'), { filename: 'app.bundle.js' }));

    const expectedChunks = [
      'planning', 'accounts', 'budget-goals', 'reports',
      'settings', 'scanner', 'manual', 'admin-dedup',
    ];

    const registered = {};
    const sandbox = {
      window: {
        ChunkLoader: {
          registerChunkExports(name, exp) {
            registered[name] = exp;
          },
        },
        __FF_EXPORTS__: {},
      },
      document: { getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} },
      localStorage: { getItem: () => null, setItem: () => {} },
      navigator: {},
      console,
      setTimeout,
      clearTimeout,
    };
    sandbox.globalThis = sandbox.window;

    for (const chunkName of expectedChunks) {
      const chunkPath = path.join(ROOT, 'src', 'renderer', 'chunks', `${chunkName}.chunk.js`);
      assert.ok(fs.existsSync(chunkPath), `Chunk ${chunkName}.chunk.js deve existir`);
      const code = fs.readFileSync(chunkPath, 'utf8');
      assert.doesNotThrow(() => vm.runInNewContext(code, sandbox, { filename: `${chunkName}.chunk.js` }));
      assert.ok(registered[chunkName], `Chunk ${chunkName} deve registrar seus exports no ChunkLoader`);
      const exportedFns = Object.values(registered[chunkName]).filter(v => v !== undefined);
      assert.ok(exportedFns.length >= 1, `Chunk ${chunkName} deve exportar ao menos 1 ponto de entrada`);
    }
  });

  test('AppDatabase, ExcelExporter e BackupManager devem operar integrados por domínio', async () => {
    const tmpPath = path.join(ROOT, 'scratch', `test-mod-${Date.now()}.db`);
    const db = new AppDatabase(tmpPath);
    db.initialize();

    try {
      const reg = db.register({
        name: 'Usuária Modular',
        username: 'mod_user',
        password: 'password123',
        familyName: 'Família Modular',
      });
      assert.strictEqual(reg.success, true);

      const acc = db.createAccount({
        user_id: reg.userId,
        name: 'Conta Principal',
        type: 'checking',
        bank: 'nubank',
        balance: 2500,
      });
      assert.strictEqual(acc.success, true);

      const excelRes = await exportFinancialWorkbook(db, {
        userId: reg.userId,
        month: 11,
        year: 2026,
        type: 'monthly',
      });
      assert.strictEqual(excelRes.success, true);
      assert.ok(excelRes.content && excelRes.content.length > 50);

      const integrity = testBackupIntegrityPayload(db, { filePath: tmpPath });
      assert.strictEqual(integrity.success, true);
      assert.strictEqual(integrity.isClean, true);

      const registry = createRpcRegistry(db);
      assert.ok(Object.keys(registry.handlers).length >= 80);
    } finally {
      try {
        db.db.close();
        for (const ext of ['', '-wal', '-shm']) {
          if (fs.existsSync(tmpPath + ext)) fs.unlinkSync(tmpPath + ext);
        }
      } catch (e) {}
    }
  });
});
