process.env.NODE_ENV = 'test';
const path = require('path');
const fs = require('fs');
const { run } = require('node:test');
const { spec } = require('node:test/reporters');

async function main() {
  console.log('🧪 ========================================================');
  console.log('   SUÍTE DE TESTES AUTOMATIZADOS (FINANÇAS FAMÍLIA)');
  console.log('========================================================\n');

  const testsDir = path.join(__dirname, '..', 'tests');
  // `npm test -- cartao sync` roda só os arquivos cujo nome contém um dos textos
  const wanted = process.argv.slice(2);
  const files = fs.readdirSync(testsDir, { recursive: true })
    .filter(f => f.endsWith('.test.js') && (wanted.length === 0 || wanted.some(w => f.includes(w))))
    .sort()
    .map(f => path.join(testsDir, f));

  let failed = 0;
  let passed = 0;

  const stream = run({ files, concurrency: 4 });
  stream.on('test:fail', (t) => { if (t.todo === undefined) failed++; }); // `todo` = falha conhecida, ainda não corrigida
  stream.on('test:pass', () => { passed++; });

  stream.compose(new spec()).pipe(process.stdout);

  await new Promise((resolve, reject) => {
    stream.on('end', resolve);
    stream.on('error', reject);
  });

  if (failed > 0) {
    console.error(`\n❌ Suíte finalizada com ${failed} falha(s) (${passed} passaram).`);
    process.exit(1);
  }

  console.log(`\n🏁 Suíte de testes finalizada com sucesso! (${passed} verificações passaram)`);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Erro fatal ao executar testes:', err);
  process.exit(1);
});
