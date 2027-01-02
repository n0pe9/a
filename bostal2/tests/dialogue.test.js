// Conversas: nenhuma fala é cortada, o mundo espera, a câmera vai à tela e a mochila abre.
const { open, checker } = require('./game');

(async () => {
  const game = await open({ viewport: { width: 800, height: 480 } });
  const t = checker('dialogue');
  const { page } = game;
  await page.click('#btn-start');
  await game.install();
  await page.addStyleTag({ content: '#lids,#flash{display:none!important}' });

  // Abertura inteira, com o jogador tentando andar e interromper.
  const intro = await page.evaluate(() => {
    const q = __bostal, seen = [];
    let start = null, moved = 0;
    q.keys.KeyW = true;
    for (let i = 0; i < 60 * 60; i++) {
      const line = q.speech.cur?.text;
      if (line && seen.at(-1) !== line) seen.push(line);
      if (q.cine.active && !start) { start = true; moved = q.player.pos.z; }
      if (q.cine.active) { q.use(); q.freeKick(); }
      if (start && !q.cine.active) break;
      q.update(1 / 60);
    }
    q.keys.KeyW = false;
    return { lines: seen.length, still: Math.abs(q.player.pos.z - moved) < 0.01, ended: !q.cine.active, rooms: new Set(q.cine.screens.map((s) => s.room)).size, total: q.ROOMS.length };
  });
  t.check(intro.lines === 4 && intro.ended, 'as quatro falas da abertura tocam em ordem', intro);
  t.check(intro.still, 'o jogador não anda durante a conversa');
  t.check(intro.rooms === intro.total, 'há uma tela em cada sala', intro);

  const ask = await page.evaluate(() => {
    const q = __bostal;
    q.player.pos.set(0, 0, 5); q.g.yaw = 0.4;
    q.temper.converse('wake');
    h.run(0.1);
    for (let i = 0; i < 60 * 12 && !q.temper.talking; i++) q.update(1 / 60);
    return { asking: q.temper.talking, focus: !!q.cine.focus, yaw: q.g.yaw };
  });
  t.check(ask.asking && ask.focus && Math.abs(ask.yaw - 0.4) > 0.3, 'a câmera vira para a tela e espera a resposta', ask);
  await page.evaluate(() => { for (let i = 0; i < 10; i++) __bostal.draw(1 / 30); });
  await game.shot('dialogue');

  const after = await page.evaluate(() => {
    const q = __bostal, seen = [];
    q.temper.choose(0);
    for (let i = 0; i < 60 * 30 && q.cine.active; i++) {
      const line = q.speech.cur?.text;
      if (line && seen.at(-1) !== line) seen.push(line);
      q.update(1 / 60);
    }
    return { seen: seen.length, active: q.cine.active, yaw: +q.g.yaw.toFixed(2) };
  });
  t.check(after.seen === 2 && !after.active && after.yaw === 0.4, 'resposta, réplica e a câmera volta', after);

  const bag = await page.evaluate(() => {
    const q = __bostal;
    q.bag(true);
    const opened = q.g.mode, sheet = document.getElementById('tasks').textContent;
    q.bag(false);
    return { opened, closed: q.g.mode, sheet };
  });
  t.check(bag.opened === 'bag' && bag.closed === 'play' && bag.sheet.includes('termo'), 'a mochila abre a folha de afazeres', bag);
  await t.done(game);
})().catch((e) => { console.error(e); process.exit(1); });
