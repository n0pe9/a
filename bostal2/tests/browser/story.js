// Roteiro do prólogo e do final. Cada passo recebe a rota ('certo' ou 'bostal').
window.STORY = {
  cela: () => { h.run(4); const l = h.letter('l1'); h.at(0, 0, 1.5); h.aim(0, 1, 0); for (let i = 0; i < 3; i++) { h.use(); h.run(0.8); } let talk = 0; for (let i = 0; i < 60 && !talk; i++) { h.run(0.5); talk = __bostal.temper.talking; } return { l, talk }; },
  saguao: (r) => {
    h.at(0, 0, -2); h.aim(0, 1.8, -8); h.run(4);
    return (() => { __bostal.temper.choose(0); h.at(-2.5, 0, -2.5); h.use(); document.getElementById('btn-sign').click(); h.at(2.4, 0, -2.5); h.use(); h.at(0, 0, -8); h.aim(0, 1.6, -12); h.walk(1.2); return { room: __bostal.g.room, p: h.pos() }; })(r);
  },
  teste1: (r) => { const b = __bostal; const l = h.letter('l2'); const it = b.level.items[r === 'certo' ? 0 : 1]; h.at(it.pos.x, it.pos.y, it.pos.z); const t = b.target().text; b.use(); h.at(0, 0, -24.3); h.aim(0, 1.6, -30); b.use(); h.run(1.5); h.at(-5, 4, -23.6); h.use(); return { l, t, how: b.g.how.cube, door: b.level.testDoor.open }; },
  vao: (r) => {
    const b = __bostal; h.at(0, 0, -31.5); h.run(25); h.drain(); const o = { room: b.g.room, talk: b.temper.talking }; b.temper.choose(0);
    if (r === 'certo') {
      h.at(0, 0, -34); h.aim(0, 1.6, -40); h.walk(1.6); o.cafe = h.pos(); // cair no café devolve
      h.at(7.5, 0, -34); o.a = h.shoot(0, -8, 11.2, -31.5); h.at(0, 0, -33); o.b = h.shoot(1, 8, 1.2, -32.5); h.aim(8, 1.6, -32.5); h.walk(2.4); o.varanda = h.pos();
      h.at(-3, 0, -33); o.c = h.shoot(1, -6.7, 0, -33.95);
      h.at(0, 0, -34.5); o.d = h.shoot(0, 2.8, 8, -30.25);
      h.at(-6.7, 9, -32.6); h.aim(-6.7, 10.6, -40); h.walk(0.25); h.run(3); o.p = h.pos();
    } else { h.at(4, 0, -33.4); h.aim(4, 1, -36); h.kick(); o.fraco = b.trials.st.totem; h.rage(); h.kick(); h.run(2); h.at(4, 0, -34.2); h.aim(4, 1.6, -50); h.walk(3.2); o.p = h.pos(); }
    h.run(0.5); o.how = b.g.how.pit; o.door = b.level.pitDoor.open; return o; },
  carta3: () => h.letter('l3'),
  reuniao: (r) => {
    h.at(0, 0, -52); if (r === 'certo') { h.aim(7, 1.3, -54); __bostal.shoot(0); h.at(0, 0, -61); } h.run(1);
    return ((r) => { const b = __bostal, o = {}; if (r === 'certo') { h.at(-3, 0, -53); o.a = h.shoot(0, 7, 1.3, -54); h.at(0, 0, -63); o.b = h.shoot(1, 7, 3.9, -62); h.run(0.3); o.lit = b.trials.st.lit; } else { h.at(2, 0, -61); o.a = h.shoot(0, 4, 0, -63.5); o.b = h.shoot(1, -7, 2, -58); h.run(1.5); } return o; })(r);
  },
  reuniaoFim: () => { h.run(3); return [__bostal.g.how.meet, __bostal.level.meetDoor.open, h.letter('l4')]; },
  fila: (r) => { const b = __bostal, o = {}; h.at(0, 0, -68.3); h.run(20); o.talk = b.temper.talking; b.temper.choose(1); if (r === 'certo') { h.at(3.2, 0, -69); h.aim(3.2, 1, -67.8); o.t = h.use(); h.run(21); } else { h.at(0, 0, -69.2); h.aim(0, 1.6, -75); h.rage(); h.kick(); } o.q = [b.g.queueDone, b.g.how.queue]; h.at(-1.9, 0, -75.5); h.aim(-1.9, 1.6, -78); o.d = h.use(); h.run(1); o.door = b.level.exitDoor.open; return o; },
  reparticao: (r) => { const b = __bostal, c = b.level.counters, o = {}; const go = (k) => { h.at(c[k].x, c[k].y, c[k].z); return h.use(); }; h.at(0, 0, -82); o.room = b.g.room; if (r === 'certo') { o.t = ['A', 'C', 'B', 'C', 'A'].map(go); } else { h.at(7.5, 4, -101.3); o.t = h.use(); o.t2 = go('A'); } o.n = b.office.stamps.size; o.how = b.g.how.office; o.door = b.level.officeDoor.open; o.l5 = h.letter('l5'); h.run(14); o.talk = b.temper.talking; b.temper.choose(0); return o; },
  clima: (r) => { const b = __bostal, o = {}; h.at(0, 0, -106); h.run(6); o.room = b.g.room; o.temper = +b.temper.st.value.toFixed(1); return o; },
  clima2: (r) => { const b = __bostal, o = {}; if (r === 'certo') { o.t = b.level.speakers.map((s) => { h.at(s.pos.x * 0.85, s.pos.y < 0.5 ? 0 : 3.2, s.pos.z); return h.use(); }); o.l6 = h.letter('l6'); h.at(0, 0, -116); b.keys.KeyC = true; h.run(7); b.keys.KeyC = false; } else { h.rage(); h.at(-3, 0, -116.5); h.aim(-5, 1, -116.5); h.kick(); o.vidro = b.level.solids.filter((s) => s.glass && s.mesh && !s.on).length; h.rage(); h.at(0, 0, -116); } h.run(0.5); o.how = b.g.how.mood; o.door = b.level.moodDoor.open; return o; },
  doris: (r) => {
    h.at(0, 0, -368); h.aim(0, 2.2, -372); h.run(1);
    return ((r) => { const b = __bostal, o = {}; h.at(0, 0, -369.3); h.aim(0, 2, -372); o.t = h.use(); h.run(6); o.talk = b.temper.talking; o.ops = [...document.querySelectorAll('#talk-options button')].map((q) => q.textContent); return o; })(r);
  },
  final: (r) => { const b = __bostal; h.run(0.1); b.temper.choose(2); const bloqueado = b.g.ending; if (!b.g.ending) b.temper.choose(r === 'demissao' ? 0 : 1); h.run(2); h.at(2.5, 0, -374.5); h.aim(0, 1.6, -375); h.at(0, 0, -375); h.aim(0, 1.6, -390); h.walk(1.5); return { bloqueado, e: b.g.ending, p: h.pos(), fora: b.g.outside }; },
  fim: (r) => {
    h.at(0, 0, -381); h.aim(0, 1.6, -390);
    return (() => { h.walk(4); return [__bostal.g.mode, document.getElementById('end').innerText]; })(r);
  },
};
