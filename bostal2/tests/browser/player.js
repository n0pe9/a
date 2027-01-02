// Jogador automático: move, mira e usa o jogo pelos mesmos comandos de uma pessoa.
window.installPlayer = () => {
  const b = __bostal, { g, player, keys } = b;
  Sfx.state.voice = false; // sem voz, as falas andam só pelo tempo da legenda
  document.getElementById('lids').style.display = 'none';
  document.getElementById('flash').style.display = 'none';
  document.getElementById('pause').style.display = 'none';

  const tick = () => {
    if (g.mode === 'read') b.closePaper();
    if (g.mode === 'pause') g.mode = 'play';
    b.update(1 / 60);
  };
  // Espera a conversa acabar, como uma pessoa esperaria; se houver pergunta, responde com calma.
  const drain = () => {
    for (let i = 0; i < 60 * 150 && b.cine.active; i++) { if (b.temper.talking) b.temper.choose(0); tick(); }
  };

  const h = window.h = {
    drain,
    // Roda o jogo por um tempo. O tempo parado em conversa não conta.
    run(seconds, each) {
      for (let i = 0, n = 0; i < seconds * 60 && n < 60 * 400; n++) {
        each?.();
        if (!b.cine.active || b.temper.talking) i++;
        tick();
      }
    },
    at(x, y, z, t = 0.3) { drain(); player.pos.set(x, y, z); player.vel.set(0, 0, 0); this.run(t); },
    aim(x, y, z) {
      drain();
      const dx = x - player.pos.x, dy = y - player.pos.y - 1.6, dz = z - player.pos.z;
      g.yaw = Math.atan2(-dx, -dz); g.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    },
    shoot(i, x, y, z) {
      const before = b.portals.list[i].pos.clone(), was = b.portals.list[i].active;
      this.aim(x, y, z); b.shoot(i);
      const p = b.portals.list[i];
      return p.active && (!was || p.pos.distanceTo(before) > 0.01) ? p.pos.toArray().map((v) => +v.toFixed(1)) : 'FALHOU';
    },
    // Anda em direção a um ponto até chegar (ou atravessar um portal).
    go(x, z, max = 6, run = true) {
      drain(); keys.KeyW = true; keys.ShiftLeft = run;
      let t = 0, last = null;
      while (t < max && Math.hypot(player.pos.x - x, player.pos.z - z) > 0.35) {
        this.aim(x, player.pos.y + 1.6, z); this.run(1 / 60); t += 1 / 60;
        if (last && last.distanceTo(player.pos) > 2) break;
        last = player.pos.clone();
      }
      keys.KeyW = keys.ShiftLeft = false;
      return +t.toFixed(1);
    },
    walk(s, run) { drain(); keys.KeyW = true; keys.ShiftLeft = !!run; this.run(s); keys.KeyW = keys.ShiftLeft = false; },
    use() { drain(); const t = b.target()?.text; b.use(); if (g.mode === 'read') b.closePaper(); return t; },
    kick() { drain(); b.freeKick(); this.run(0.7); },
    rage() { b.temper.add(100); },
    pos: () => player.pos.toArray().map((v) => +v.toFixed(2)),
    R: (k) => b.chapter.rooms.find((r) => r.def.key === k),
    how: (k) => [g.how[k], !!h.R(k).door.open],
    letter(id) {
      const l = b.level.letters.find((q) => q.data.id === id);
      if (['l7', 'l8', 'l9', 'l10'].includes(id)) this.at(l.pos.x, l.pos.y, l.pos.z + 0.4);
      else {
        const y = l.pos.y > 2 ? l.pos.y : 0;
        this.at(l.pos.x + (id === 'l1' ? 1 : 0), y, l.pos.z + (id === 'l4' ? 1 : 0));
        this.aim(l.pos.x, y + 1, l.pos.z);
      }
      return [this.use(), l.got];
    },
  };
};
