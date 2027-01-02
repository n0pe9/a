// Roda todos os testes em paralelo. Uso: npm test
const { spawn } = require('child_process');
const path = require('path');

const SUITES = [['dialogue.test.js'], ['mobile.test.js'], ['controls.test.js'], ['full.test.js', 'certo'], ['full.test.js', 'bostal'], ['full.test.js', 'demissao']];

Promise.all(SUITES.map(([file, ...args]) => new Promise((resolve) => {
  let out = '';
  const p = spawn(process.execPath, [path.join(__dirname, file), ...args], { timeout: 9 * 60000 });
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => { console.log(`\n== ${[file, ...args].join(' ')}\n${out.trimEnd()}`); resolve(code === 0); });
}))).then((results) => {
  const bad = results.filter((ok) => !ok).length;
  console.log(bad ? `\n${bad} conjunto(s) com falha` : '\nTudo passou');
  process.exit(bad ? 1 : 0);
});
