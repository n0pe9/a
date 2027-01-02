// Zera o jogo inteiro. Uso: node tests/full.test.js certo|bostal|demissao
const { open, checker } = require('./game');

const mode = process.argv[2] || 'certo';
const route = mode === 'certo' ? 'certo' : 'bostal';
const ENDING = { certo: 'greve', bostal: 'promocao', demissao: 'demissao' }[mode];

(async () => {
  const game = await open();
  const t = checker('full-' + mode);
  const { page } = game;
  await page.click('#btn-start');
  await game.install();

  const story = (step, arg = route) => page.evaluate(([k, a]) => STORY[k](a), [step, arg]);

  // ---------- prólogo ----------
  await page.evaluate(() => h.run(1));
  t.check((await story('cela')).talk, 'cela: a porta cai e a conversa começa');
  t.check((await story('saguao')).room === 2, 'saguão: termo, arma e porta');
  let r = await story('teste1');
  t.check(r.how === route && r.door, 'teste do cubo', r);
  r = await story('vao');
  t.check(r.how === route && r.door, 'teste do vão', r);
  await story('carta3');
  await story('reuniao');
  r = await story('reuniaoFim');
  t.check(r[0] === route && r[1], 'reunião', r);
  r = await story('fila');
  t.check(r.q[1] === route && r.door, 'fila', r);
  r = await story('reparticao');
  t.check(r.how === route && r.door, 'repartição', r);
  await story('clima');
  r = await story('clima2');
  t.check(r.how === route && r.door, 'clima organizacional', r);

  // ---------- capítulo 1 ----------
  const phases = await page.evaluate(() => Object.keys(CHAPTER));
  for (const k of phases) {
    await page.evaluate((key) => {
      const R = h.R(key);
      h.at(0, 0, R.at(-1.5)); h.go(0, R.at(1.6), 3); h.run(1);
      for (let i = 0; i < 60 && !__bostal.temper.talking; i++) h.run(0.5);
      if (__bostal.temper.talking) __bostal.temper.choose(0);
    }, k);
    const res = await page.evaluate(([key, a]) => CHAPTER[key](a), [k, route]);
    t.check(res.how[0] === route && res.how[1], 'fase ' + k, res);

    // Salva no meio e no fim do capítulo, recarrega e continua.
    if (k === 'career' || k === 'boss') {
      await page.evaluate((z) => { h.at(0, 0, z); h.run(1); }, k === 'boss' ? -361.5 : -237.5);
      const before = await page.evaluate(() => [__bostal.g.room, __bostal.g.letters.size, Object.keys(__bostal.g.how).length]);
      await page.reload();
      await page.click('#btn-continue');
      await game.install();
      const after = await page.evaluate(() => { h.run(0.5); return [__bostal.g.room, __bostal.g.letters.size, Object.keys(__bostal.g.how).length]; });
      t.check(JSON.stringify(before) === JSON.stringify(after), 'continuar depois de ' + k, { before, after });
    }
  }

  // ---------- Dóris e final ----------
  r = await story('doris');
  t.check(r.talk && r.ops.length === 3, 'Dóris oferece três saídas', r);
  r = await story('final', mode);
  t.check(r.e === ENDING && r.fora, 'final ' + ENDING, r);
  r = await story('fim');
  t.check(r[0] === 'end', 'tela de fim', r);
  await t.done(game);
})().catch((e) => { console.error(e); process.exit(1); });
