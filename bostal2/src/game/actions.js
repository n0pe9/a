// O que o jogador faz: atirar portal, usar, chutar, pegar e soltar.
(() => {
  const { level, portals, handGun, leg, player, g, done, say, once, bostal, drawTasks, burst, shake, eye, look, overlaps,
    temper, trials, chapter, office, readLetter, openTerm, takeGun, kickHit, rant, takeTicket, clearQueue, deliver } = Game;

  function shoot(i) {
    if (g.mode !== 'play' || !g.gun || g.wake > 0 || Game.cine.active) return;
    if (g.held) { say('Uma mão na caixa, outra no gatilho. O RH chama isso de acúmulo de função.', 'IA', { now: true }); drop(); return; }
    const dir = look();
    const hit = Portals.raycast(level.solids, eye(), dir, { passGlass: true });
    const cat = level.cat.position.clone(); cat.y += 0.3;
    const along = cat.sub(eye()).dot(dir), miss = level.cat.position.clone().setY(level.cat.position.y + 0.3).sub(eye()).addScaledVector(dir, -along).length();
    if (along > 0 && miss < 0.4 && (!hit || hit.dist > along)) {
      Sfx.play.fail(); bostal(); temper.add(5);
      say('O ADESIVO. Está escrito no ADESIVO. Peça desculpas ao gato.', 'IA', { now: true });
      return;
    }
    const pos = hit && Portals.fit(level.solids, hit);
    handGun.position.z = -0.38;
    handGun.tip.material.color.setHex(i ? 0xff8a1e : 0x27a7ff);
    if (!pos || !portals.place(i, pos, hit.normal, dir, hit.solid)) {
      Sfx.play.fail();
      if (hit) burst(hit.point, 0x777777, 6);
      temper.react('fail', 4, { every: 12 });
      if (++g.fails === 5) { bostal(); say('Cinco portais recusados. Igual ao seu currículo. Mire nas paredes brancas.'); }
      return;
    }
    Sfx.play[i ? 'orange' : 'blue']();
    burst(pos.clone().addScaledVector(hit.normal, 0.1), i ? 0xff8a1e : 0x27a7ff);
    once('first', 'Um portal. Que emocionante. Agora o outro, antes que o jurídico perceba.');
  }

  // O que a tecla de uso faria agora.
  function target() {
    const p = player.pos;
    const near = (v, d = 2.2) => Math.hypot(p.x - v.x, p.z - v.z) < d && Math.abs(p.y - v.y) < 1.8;
    const counter = office.target();
    if (g.held?.id === 'stamp' && counter) return counter;
    const task = chapter.target(near);
    if (task) return task;
    if (g.held) return { text: `soltar ${g.held.name}`, run: drop };
    if (counter) return counter;
    const trial = trials.target(near);
    if (trial) return trial;
    const letter = level.letters.find((l) => !l.got && near(l.pos, 1.7));
    if (letter) return { text: 'ler carta extraviada', run: () => readLetter(letter) };
    if (!level.cellDoor.open && near({ x: 0, y: 0, z: 0 })) return { text: `chutar a porta emperrada (${g.kicks}/3)`, run: kick };
    if (!g.signed && near(level.consent)) return { text: 'ver o termo', run: openTerm };
    if (!g.gun && near(level.gun.position)) return { text: 'pegar a Arma de Portais', run: takeGun };
    // Com vários objetos por perto, vale o que está mais no centro do olhar.
    const dir = look(), from = eye();
    const aimed = (o) => o.pos.clone().setY(o.pos.y + o.h / 2).sub(from).normalize().dot(dir);
    const it = level.items.filter((o) => !o.gone && near(o.pos, 1.9) && Math.abs(p.y - o.pos.y) < 1.2).sort((a, b) => aimed(b) - aimed(a))[0];
    if (it) return { text: it.id === 'milk' ? 'pegar o leite' : `carregar ${it.name}`, run: () => pick(it) };
    if (near(level.npc.position, 1.8) && !g.loop) return { text: 'ouvir reclamação', run: () => rant() };
    if (g.ticket < 0 && !g.queueDone && near(level.ticket)) return { text: 'retirar senha', run: takeTicket };
    if (!g.petition && near({ x: -1.9, y: 0, z: -77 })) return { text: 'entregar o abaixo-assinado', run: deliver };
    if (near(level.cat.position, 1.6)) return { text: 'fazer carinho no gato', run: petCat };
    if (near(level.dog.position)) return { text: 'fazer carinho no cachorro', run: () => { temper.add(-30); Sfx.play.bark(); say('Au. (Tradução: o aluguel também subiu para mim.)', 'CACHORRO', { now: true }); } };
    return null;
  }

  function kick() {
    if (leg.start(kickHit)) { g.kickDoor = true; Sfx.play.swoosh(); }
  }

  // Chute livre: acerta gente, caixa, vidro e, na falta de tudo isso, a parede.
  function freeKick() {
    if (g.mode !== 'play' || g.wake > 0 || Game.cine.active) return;
    if (!level.cellDoor.open && Math.hypot(player.pos.x, player.pos.z) < 2.2) { kick(); return; }
    if (leg.start(freeKickHit)) { g.kickDoor = false; Sfx.play.swoosh(); }
  }
  function freeKickHit() {
    const dir = look().setY(0).normalize(), surge = temper.st.surge, p = player.pos;
    const front = (x, z, r) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); return d < r && (d < 0.5 || (dx * dir.x + dz * dir.z) / d > 0.45); };
    const thud = (v = 0.15) => { Sfx.play.kick(); shake(v); };
    const hit = [...trials.kickables(), ...chapter.kickables(), ...queueKick()].find((k) => front(k.x, k.z, k.r));
    if (hit) { thud(0.25); hit.run(surge); return; }
    const it = level.items.find((i) => !i.gone && !i.held && Math.abs(i.pos.y - p.y) < 1.2 && front(i.pos.x, i.pos.z, 1.9));
    if (it) { thud(); it.vel.copy(dir).multiplyScalar(surge ? 14 : 8); it.vel.y = surge ? 6 : 3.5; it.pos.y += 0.05; if (it.id === 'cube') say('O cubo sentiu isso. O cubo sente tudo.', 'IA', { now: true }); return; }
    if (front(level.npc.position.x, level.npc.position.z, 1.8) && !g.loop) { thud(); temper.add(5); say('Agressão! Isso é dedutível?', 'CONTRIBUINTE', { now: true }); return; }
    const from = p.clone(); from.y += 0.9;
    const wall = Portals.raycast(level.solids, from, dir);
    if (!wall || wall.dist > 1.7) return;
    if (wall.solid.glass && wall.solid.mesh && surge) {
      wall.solid.on = false; wall.solid.mesh.visible = false;
      for (let i = 0; i < 4; i++) burst(wall.point.clone().setY(p.y + 0.4 + i * 0.5), 0xbfe8ff, 12);
      Sfx.play.glass(); shake(0.35); bostal();
      say('Divisória de vidro: R$ 4.000. Transparência na gestão: não tem preço, porque não existe.', 'IA', { now: true });
      return;
    }
    thud(0.2); burst(wall.point, 0x999999, 5); temper.react('toe', 11, { every: 4 });
  }
  function queueKick() {
    if (g.room !== 5 || g.queueDone) return [];
    return level.queue.map((q) => ({ x: q.mesh.position.x, z: q.mesh.position.z, r: 1.9, run: (surge) => {
      if (!surge) { temper.add(9); say('Ei! O fim da fila é lá atrás, e a boa educação também!', 'SENHORA DA FILA', { now: true }); return; }
      g.how.queue = 'bostal'; bostal(3); clearQueue(true);
    } }));
  }

  function petCat() {
    Sfx.play.purr(); temper.react('cat', -25, { now: true, every: 3 });
    once('cat', 'Esse é o Protocolo. Ninguém sabe como ele anda entre as salas. Nós perguntamos. Ele piscou.');
  }

  function pick(it) {
    Sfx.play.pick();
    if (it.id === 'milk') {
      it.gone = true; it.mesh.visible = false; done.milk = true; drawTasks();
      say('Leite obtido. Vencido em 1997. A missão nunca disse que era bom.', 'IA', { now: true });
      return;
    }
    g.held = it; it.held = true;
    if (it.id === 'cube') once('cube', 'Esse é o Cubo de Companhia. Ele não fala, não vota e mesmo assim tem mais benefícios que você.');
    else if (it.clue) say(it.clue, 'ETIQUETA', { now: true });
    else if (it.id === 'stamp') once('stamp', 'O Carimbo do Chefe. Quem carimba a si mesmo tem advogado ou não tem vergonha. Vá até um guichê.');
    else once('ext', 'Isso é propriedade do RH. Roubo? Não. "Realocação informal de ativos".');
  }
  function drop() {
    const it = g.held; if (!it) return;
    const dir = look().setY(0).normalize();
    it.pos.copy(player.pos).addScaledVector(dir, player.hw + it.hw + 0.12);
    it.pos.y = player.pos.y + 0.7;
    const probe = { pos: it.pos, hw: it.hw, h: it.h };
    if (level.solids.some((s) => overlaps(probe, s))) it.pos.copy(player.pos);
    it.vel.copy(dir).multiplyScalar(1.5);
    it.held = false; g.held = null;
    Sfx.play.pick();
  }
  function respawn(it) { it.pos.copy(it.home); it.vel.set(0, 0, 0); }

  Object.assign(Game, { shoot, target, freeKick, pick, drop, respawn });
})();
