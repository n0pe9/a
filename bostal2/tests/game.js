// Abre o jogo num Chromium sem janela, com o relógio controlado pelo teste.
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'out');
const ARGS = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'];

async function open({ device, viewport = { width: 1000, height: 600 }, realFrames = false } = {}) {
  const browser = await chromium.launch({ args: ARGS });
  const context = await browser.newContext(device ? { ...devices[device], deviceScaleFactor: 1 } : { viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.stack));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  // Sem quadros automáticos, o teste anda no relógio dele e termina mais rápido.
  if (!realFrames) await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto('file://' + path.join(ROOT, 'index.html'));

  // Depois de cada (re)carregamento: instala o jogador automático e os roteiros.
  const install = async () => {
    for (const f of ['player', 'story', 'chapter']) await page.addScriptTag({ path: path.join(__dirname, 'browser', f + '.js') });
    await page.evaluate(() => installPlayer());
  };
  const shot = (name) => page.screenshot({ path: path.join(OUT, name + '.png') });
  return { browser, page, errors, install, shot };
}

// Junta as verificações e termina o processo com o resultado.
function checker(name) {
  const failures = [];
  return {
    check(ok, what, seen) {
      if (ok) console.log('  ok    ' + what);
      else { failures.push(what); console.log('  FALHA ' + what + (seen === undefined ? '' : ' -> ' + JSON.stringify(seen))); }
    },
    async done(game) {
      this.check(!game.errors.length, 'sem erros no console', game.errors.slice(0, 3));
      if (failures.length) await game.shot(name + '-falha').catch(() => {});
      await game.browser.close();
      console.log(failures.length ? `${name}: ${failures.length} falha(s)` : `${name}: passou`);
      process.exit(failures.length ? 1 : 0);
    },
  };
}

module.exports = { open, checker };
