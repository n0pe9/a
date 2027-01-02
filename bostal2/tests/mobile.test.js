// Tela de celular: responder por toque, segurar Respirar e abrir a mochila.
const { open, checker } = require('./game');

(async () => {
  const game = await open({ device: 'iPhone 13 landscape' });
  const t = checker('mobile');
  const { page } = game;
  await page.tap('#btn-start');
  await game.install();
  await page.evaluate(() => {
    const q = __bostal;
    q.g.wake = 0; q.speech.queue.length = 0; q.speech.cur = null;
    q.player.pos.set(0, 0, 5);
    q.temper.converse('wake');
    for (let i = 0; i < 60 * 12 && !q.temper.talking; i++) q.update(1 / 60);
    for (let i = 0; i < 10; i++) q.draw(1 / 30);
  });
  await game.shot('mobile-conversa');
  await page.tap('#talk-options button:nth-child(3)');
  t.check(await page.evaluate(() => !__bostal.temper.talking && __bostal.temper.st.tones.rage === 1), 'toque responde a pergunta');

  await page.evaluate(() => { h.drain(); __bostal.temper.add(40); });
  const before = await page.evaluate(() => __bostal.temper.st.value);
  const box = await page.locator('[data-pad=breathe]').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + 20, y: box.y + 20 }] });
  await page.evaluate(() => h.run(2));
  const held = await page.evaluate(() => [__bostal.g.breathing, __bostal.temper.st.value]);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  t.check(held[0] && held[1] < before, 'segurar Respirar abaixa o pavio', { before, held });

  await page.tap('[data-act=bag]');
  t.check(await page.isVisible('#bag .sheet'), 'o botão Mochila mostra a folha');
  await game.shot('mobile-mochila');
  await page.tap('#btn-bag-close');
  t.check(await page.evaluate(() => __bostal.g.mode === 'play'), 'a folha fecha e o jogo volta');
  await t.done(game);
})().catch((e) => { console.error(e); process.exit(1); });
