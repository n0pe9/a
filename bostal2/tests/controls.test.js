// Teclado, mouse, menus e o laço de quadros de verdade, como uma pessoa usaria.
const { open, checker } = require('./game');

(async () => {
  const game = await open({ viewport: { width: 900, height: 540 }, realFrames: true });
  const t = checker('controls');
  const { page } = game;
  const mode = () => page.evaluate(() => __bostal.g.mode);
  await page.click('#btn-start');
  await page.evaluate(() => { Sfx.state.voice = false; });
  await page.waitForTimeout(1500);
  t.check(await page.evaluate(() => __bostal.g.time > 0.3), 'o laço de quadros roda');

  await page.keyboard.press('Tab');
  t.check(await mode() === 'bag', 'Tab abre a mochila');
  await page.keyboard.press('Escape');
  t.check(await mode() === 'play', 'Esc fecha a mochila');
  // Soltar o mouse da mira pausa o jogo. Daqui em diante a captura fica desligada, para os botões receberem clique.
  const locked = await page.evaluate(() => !!document.pointerLockElement);
  await page.evaluate(() => { HTMLCanvasElement.prototype.requestPointerLock = () => {}; document.exitPointerLock(); });
  await page.waitForTimeout(300);
  if (locked) {
    t.check(await mode() === 'pause', 'soltar o mouse pausa');
    await page.click('#btn-resume');
  }
  await page.click('[data-act=mute]');
  await page.click('[data-act=voice]');
  await page.click('[data-act=voice]');
  await page.keyboard.press('Escape');
  t.check(await mode() === 'pause', 'Esc pausa');
  await page.click('#btn-resume');
  t.check(await mode() === 'play', 'o menu de pausa volta ao jogo');

  // Pula a abertura para testar os comandos soltos.
  await page.evaluate(() => {
    const q = __bostal;
    q.speech.queue.length = 0; q.speech.cur = null; q.g.wake = 0;
    for (let i = 0; i < 120; i++) q.update(1 / 60);
    document.getElementById('lids').hidden = true;
    q.player.pos.set(2, 0, 5);
  });
  const z = () => page.evaluate(() => __bostal.player.pos.z);
  const z0 = await z();
  await page.keyboard.down('KeyW'); await page.waitForTimeout(700); await page.keyboard.up('KeyW');
  t.check(await z() < z0 - 0.3, 'W anda', [z0, await z()]);
  for (const key of ['Space', 'KeyE', 'KeyV', 'KeyQ', 'KeyF', 'KeyR', 'Digit1']) { await page.keyboard.press(key); await page.waitForTimeout(150); }
  await page.mouse.click(450, 270);
  await page.mouse.click(450, 270, { button: 'right' });
  await page.mouse.move(450, 270); await page.mouse.down(); await page.mouse.move(520, 300, { steps: 5 }); await page.mouse.up();
  await page.waitForTimeout(600);

  const paths = await page.evaluate(() => {
    const q = __bostal, { g, player, level } = q, out = {};
    const run = (s) => { for (let i = 0; i < s * 60; i++) { if (g.mode === 'read') q.closePaper(); if (g.mode === 'pause') g.mode = 'play'; if (q.temper.talking) q.temper.choose(0); q.update(1 / 60); } };
    g.mode = 'play'; run(30);
    // Arma na mão, portais, café e objetos.
    g.gun = true; player.pos.set(0, -3, -38); run(1); out.coffee = player.pos.y > -1;
    player.pos.set(0, 0, -15); run(20);
    const cube = level.items[0];
    player.pos.set(cube.pos.x, cube.pos.y, cube.pos.z + 0.5); run(0.1);
    q.target()?.run(); out.carry = !!g.held; q.shoot(0); out.drop = !g.held;
    const inc = level.incinerator; cube.pos.set(inc.x, 0.05, inc.z); cube.vel.set(0, 0, 0); run(0.5); out.burn = cube.pos.distanceTo(cube.home) < 0.6;
    player.pos.set(cube.pos.x, cube.pos.y, cube.pos.z + 0.5); run(0.1); q.target()?.run();
    player.pos.set(0, 0, -32); run(1); out.confiscated = !g.held && g.room === 3;
    run(40);
    // Carinho no gato e reclamação do contribuinte.
    player.pos.set(level.cat.position.x, 0, level.cat.position.z + 0.8); run(0.1); out.cat = q.target()?.text; q.target()?.run(); q.freeKick(); run(1);
    player.pos.set(level.npc.position.x, 0, level.npc.position.z + 1.2); run(0.1); out.npc = q.target()?.text; q.target()?.run(); q.freeKick(); run(1);
    // Senha da fila.
    player.pos.set(level.ticket.x, 0, level.ticket.z); g.room = 5; run(0.1); out.ticket = q.target()?.text; q.target()?.run(); for (let i = 0; i < 300 && !g.queueDone; i++) run(1); out.queue = g.queueDone;
    return out;
  });
  t.check(paths.coffee, 'cair no café devolve ao ponto de retorno', paths);
  t.check(paths.carry && paths.drop, 'pegar um objeto e soltar ao atirar', paths);
  t.check(paths.burn, 'o incinerador devolve o cubo', paths);
  t.check(paths.confiscated, 'o detector da porta confisca o objeto', paths);
  t.check(paths.cat === 'fazer carinho no gato' && paths.npc === 'ouvir reclamação', 'gato e contribuinte', paths);
  t.check(paths.ticket === 'retirar senha' && paths.queue, 'a senha da fila anda até o sistema cair', paths);

  await page.keyboard.press('Escape');
  await page.click('#btn-checkpoint');
  t.check(await mode() === 'play', 'voltar ao ponto de retorno');
  await page.keyboard.press('Escape');
  await Promise.all([page.waitForEvent('load'), page.click('#btn-restart')]);
  t.check(await page.isVisible('#btn-start') && !(await page.isVisible('#btn-continue')), 'recomeçar apaga o salvamento');
  await t.done(game);
})().catch((e) => { console.error(e); process.exit(1); });
