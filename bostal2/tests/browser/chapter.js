// Como resolver cada fase do Capítulo 1, pelo jeito certo e pelo jeito Bostal.
window.CHAPTER = {
    sort: (r) => { const b = __bostal, R = h.R('sort'), z = (d) => R.at(d), o = {}; 
      const take = (i) => { const q = R.parcels[i].pos; h.at(q.x, 0, q.z + 0.95); h.aim(q.x, 1, q.z); return h.use(); };
      if (r === 'bostal') { for (let i = 0; i < 6; i++) { take(i); h.at(7.5, 0, z(20.6)); h.aim(7.5, 1, z(22)); b.use(); h.run(2); } o.l = h.R('sort').state.lost; return { ...o, how: h.how('sort') }; }
      take(1); h.at(7.5, 0, z(7)); h.at(-7.5, 0, z(6.8)); h.aim(-7.5, 1, z(8)); b.use(); h.run(1.5); o.aq = R.state.done;
      o.a = h.shoot(0, 10, 5.6, z(13)); h.at(0, 0, z(6)); o.b = h.shoot(1, -10, 1.2, z(5)); take(0); h.go(-11, z(5), 4); o.p = h.pos(); h.at(h.pos()[0], 4, h.pos()[2]); h.aim(7.8, 4.8, z(13)); b.use(); h.run(1.5); o.liq = R.state.done;
      b.portals.clear(); h.at(9, 0, z(18)); o.c = h.shoot(0, -10, 7.6, z(19.5)); h.at(0, 0, z(6)); o.d = h.shoot(1, -10, 1.2, z(5)); take(2); h.go(-11, z(5), 4); o.p2 = h.pos(); h.aim(-7.8, 7, z(20.5)); b.use(); h.run(1.5);
      o.n1 = R.state.done; const put = (i, x, y, d) => { take(i); h.at(x, y, z(d - 1.2)); h.aim(x, y + 1, z(d)); b.use(); h.run(1.5); return R.state.done; };
      o.velha = put(3, 7.8, 4, 13); o.n = [put(3, -7.8, 6, 20.5), put(4, 7.8, 4, 13), put(5, -7.5, 0, 8)];
      if (!b.g.how.sort) { const t = R.parcels[2]; o.t = t.pos.toArray(); } o.l7 = h.letter('l7'); return { ...o, how: h.how('sort') }; },
    audit: (r) => { const b = __bostal, R = h.R('audit'), z = (d) => R.at(d), o = {}; 
      if (r === 'bostal') { h.at(6, 0, z(16.5)); h.aim(8, 1, z(16.5)); h.kick(); o.calmo = b.g.how.audit || null; h.rage(); h.kick(); return { ...o, how: h.how('audit') }; }
      h.at(0, 0, z(6)); o.a = h.shoot(0, 9, 1.3, z(4)); h.at(-3, 0, z(12)); o.b = h.shoot(1, 9, 4.7, z(10.05)); h.run(8); o.n1 = R.state.lit;
      h.at(5.7, 0, z(12)); o.c = h.shoot(1, 5.75, 4.9, z(0)); h.run(8); o.n2 = R.state.lit;
      h.at(-2, 0, z(18)); o.d = h.shoot(1, -4, 0, z(15)); h.run(8); o.n3 = R.state.lit; return { ...o, how: h.how('audit') }; },
    calls: (r) => { const b = __bostal, R = h.R('calls'), z = (d) => R.at(d), o = {};
      if (r === 'bostal') { const bots = R.bots; h.at(-9, 0, z(3)); b.portals.place(0, b.player.pos.clone().set(9.99, 1.06, z(3)), b.player.pos.clone().set(-1, 0, 0), b.player.pos.clone().set(0, 1, 0), b.level.solids[0]); const p = bots[0].m.position; h.at(p.x + 2.5, 0, p.z, 0.02); o.s = h.shoot(1, p.x, 0, p.z); h.run(0.1); o.v1 = bots[0].alive; for (const q of bots.slice(1, 4)) { h.rage(); h.at(q.m.position.x, 0, q.m.position.z + 1.4, 0.02); h.aim(q.m.position.x, 1, q.m.position.z); h.kick(); } o.v = bots.map((q) => q.alive); return { ...o, how: h.how('calls') }; }
      // ser visto devolve ao início
      h.at(0, 0, z(13)); h.run(6); o.pego = h.pos(); for (const q of R.boxes) { h.at(q.pos.x, q.pos.y, q.pos.z + 1.1, 0.05); (o.t ||= []).push(h.use()); } h.run(0.2); o.l8 = h.letter('l8'); return { ...o, how: h.how('calls') }; },
    career: (r) => { const b = __bostal, R = h.R('career'), z = (d) => R.at(d), o = {}, mid = (s) => [(s.min.x + s.max.x) / 2, s.max.y, (s.min.z + s.max.z) / 2];
      if (r === 'bostal') { h.at(6.6, 0, z(3.6)); h.aim(6.6, 1, z(2)); h.rage(); h.kick(); h.at(6.4, 0, z(5)); h.go(6.4, z(33), 9); o.p = h.pos(); return { ...o, how: h.how('career') }; }
      const wait = (f) => { let t = 0; while (!f() && t++ < 1500) h.run(1 / 60); return +(t / 60).toFixed(1); };
      const hop = (x, zz, n = 2) => { h.aim(x, b.player.pos.y + 1.6, zz); b.keys.KeyW = b.keys.Space = b.keys.ShiftLeft = true; h.run(0.1); b.keys.Space = false; let t = 0; while (t++ < n * 60 && Math.hypot(b.player.pos.x - x, b.player.pos.z - zz) > 0.5) { h.aim(x, b.player.pos.y + 1.6, zz); h.run(1 / 60); } b.keys.KeyW = b.keys.ShiftLeft = false; h.run(0.6); };
      h.at(-4, 0, z(5.5)); o.w1 = wait(() => R.p1.max.z > z(6.6)); let m = mid(R.p1); hop(m[0], m[2]); o.a = h.pos();
      o.w2 = wait(() => R.p1.min.z < z(13.1) && R.p2.max.y < 0.15); m = mid(R.p2); hop(m[0], m[2]); o.b = h.pos(); o.w3 = wait(() => R.p2.max.y > 3.95); o.b2 = h.pos(); hop(-5, z(18.5)); o.c = h.pos();
      h.at(-6.6, 4, z(19)); o.s1 = h.use(); h.at(-4.5, 4, z(19)); o.q = h.shoot(0, 8, 9.9, z(19)); o.q2 = h.shoot(1, -8, 5.3, z(18.5)); h.go(-9, z(18.5), 3); o.d = h.pos();
      h.at(3.6, 8, z(20)); o.s2 = h.use(); h.at(5, 8, z(22)); o.w4 = wait(() => R.p3.max.z > z(23.2)); m = mid(R.p3); hop(m[0], m[2]); o.e = h.pos(); o.w5 = wait(() => R.p3.min.z < z(31.5)); hop(4, z(33.5)); h.run(1.5); o.f = h.pos();
      const keep = b.g.spawn; h.at(0, -1, z(15)); h.run(1.5); o.cafe = [h.pos(), keep]; h.at(-3.6, 0, z(33)); o.s3 = h.use(); return { ...o, how: h.how('career') }; },
    hub: (r) => { const b = __bostal, R = h.R('hub'), z = (d) => R.at(d), o = {};
      const take = (q) => { h.at(q.pos.x, q.pos.y, q.pos.z + 0.9); return h.use(); };
      if (r === 'bostal') { R.parcels.forEach((q, i) => { take(q); if (i < 4) { h.at(9.6, 0, z(15.5)); h.use(); } else { const p = R.people.find((w) => w.want === q.id); h.at(p.pos.x, p.pos.y, p.pos.z + 1); h.use(); } }); return { n: R.state.done, how: h.how('hub') }; }
      // pilar: pular de verdade do andar do Tio do Café
      h.at(9, 7, z(29)); h.aim(3.6, 6, z(29)); b.keys.KeyW = b.keys.ShiftLeft = true; h.run(0.12); b.keys.Space = true; h.run(0.1); b.keys.Space = false; h.run(0.62); b.keys.KeyW = b.keys.ShiftLeft = false; h.run(1); o.pilar = h.pos();
      // portais até a estante e a cabine
      h.at(8, 0, z(20)); o.est = h.shoot(0, -14, 9.8, z(32.5)); o.cab = h.shoot(1, -14, 3.3, z(13)); h.at(-7, 0, z(13)); 
      for (const q of R.parcels) { const wrong = R.people.find((w) => w.want !== q.id && !w.done); take(q); if (q.id === 'refund') { h.at(wrong.pos.x, wrong.pos.y, wrong.pos.z + 1); h.use(); o.errado = R.state.done; } const p = R.people.find((w) => w.want === q.id); h.at(p.pos.x, p.pos.y, p.pos.z + 1); (o.t ||= []).push(h.use()); }
      o.l9 = h.letter('l9'); return { ...o, n: R.state.done, how: h.how('hub') }; },
    clock: (r) => { const b = __bostal, R = h.R('clock'), z = (d) => R.at(d), o = {};
      if (r === 'bostal') { h.at(0, 0, z(11)); h.aim(0, 1, z(13)); h.rage(); h.kick(); return { how: h.how('clock') }; }
      h.at(9, 0, z(15)); o.a = h.shoot(0, -10, 6.6, z(15)); h.at(4, 0, z(5)); o.b = h.shoot(1, 10, 1.2, z(8)); h.at(8, 0, z(6)); const t0 = b.g.time; o.u1 = h.use();
      h.go(11, z(8), 3); o.p = h.pos(); h.go(-8, z(15.6), 3); o.u2 = h.use(); h.go(-6, z(15), 2); o.c = h.shoot(1, 10, 1.9, z(20)); o.g1 = h.go(-11, z(15), 3); o.p2 = h.pos(); h.go(8.2, z(21.5), 3); o.u3 = h.use(); o.tempo = +(b.g.time - t0).toFixed(1); o.r = R.state.round;
      const t1 = b.g.time; h.use(); h.go(11, z(20), 3); o.p3 = h.pos(); h.go(-8, z(15.6), 3); h.use(); h.go(-4, z(9), 3); h.go(8, z(6), 4); h.use(); o.tempo2 = +(b.g.time - t1).toFixed(1); return { ...o, how: h.how('clock') }; },
    sac: (r) => { const b = __bostal, R = h.R('sac'), z = (d) => R.at(d), o = {};
      if (r === 'bostal') { h.at(5, 0, z(24.6)); h.aim(5, 1, z(26.2)); h.rage(); h.kick(); return { how: h.how('sac') }; }
      h.at(0, 0, z(3)); h.aim(3.4, 3.9, z(0.3)); h.run(0.1); h.at(-6, 0, z(4)); h.go(-6, z(8), 2); o.errado = h.pos();
      const gate = [0, 6, -6]; gate.forEach((x, i) => { h.at(x, 0, z(i * 6 + 4)); h.go(x, z(i * 6 + 8.2), 3, false); h.aim(...R.boards[i + 1].pos.toArray()); h.run(0.1); (o.p ||= []).push(h.pos()[2]); }); o.vistos = R.state.seen;
      R.dials.forEach((d, i) => { h.at(d.pos.x, 0, z(25)); for (let n = 0; n < R.code[i]; n++) h.use(); }); o.l10 = h.letter('l10'); return { ...o, how: h.how('sac') }; },
    boss: (r) => { const b = __bostal, R = h.R('boss'), z = (d) => R.at(d), st = R.state, o = {};
      if (r === 'bostal') { for (const q of R.plugs) { h.rage(); h.at(q.x * 0.9, 0, q.z, 0.05); h.aim(q.x, 1, q.z); h.kick(); } } else {
        // parado e levando: perde a paciência e volta
        h.at(0, 0, z(10)); let t = 0; while (st.hp > 0 && t++ < 120 && !o.volta) { h.run(0.5); if (Math.abs(h.pos()[2] - z(1.3)) < 0.2 && t > 5) o.volta = h.pos(); } o.hp = st.hp;
        // joga de verdade: placa embaixo dele, portal na sombra, sai de cima
        h.at(0, 0, z(12)); const t0 = b.g.time; let armed = null, n = 0;
        while (!st.down && b.g.time - t0 < 400) {
          if (b.cine.active) { if (b.temper.talking) b.temper.choose(0); b.keys.KeyW = b.keys.Space = false; h.run(1 / 60); continue; } const s = R.stations[st.station], sh = R.shadow;
          if (b.g.mode !== 'play') b.g.mode = 'play';
          if (armed !== st.station) { h.aim(s.x, 0, s.z); b.shoot(0); armed = st.station; }
          if (sh.visible && st.warn < 1.1 && n !== st.warn) { if (Math.hypot(b.player.pos.x - sh.position.x, b.player.pos.z - sh.position.z) < 2.2) { const side = sh.position.x > 0.5 ? -1 : 1; h.aim(b.player.pos.x + side * 5, 1.6, b.player.pos.z); b.keys.KeyW = b.keys.ShiftLeft = true; } else { b.keys.KeyW = b.keys.ShiftLeft = false; const a = b.portals.list[1]; if (!a.active || Math.hypot(a.pos.x - sh.position.x, a.pos.z - sh.position.z) > 0.6) { h.aim(sh.position.x, 0, sh.position.z); b.shoot(1); } } } else if (!sh.visible) b.keys.KeyW = b.keys.ShiftLeft = false;
          if (R.ring.visible && st.ringT > 1) { const d = Math.hypot(b.player.pos.x - R.ring.position.x, b.player.pos.z - R.ring.position.z); b.keys.Space = d - st.ringT < 1.6 && d > st.ringT - 0.5; } else b.keys.Space = false;
          h.run(1 / 60);
        }
        b.keys.Space = b.keys.KeyW = b.keys.ShiftLeft = false; o.tempo = +(b.g.time - t0).toFixed(0); o.total = st.total; o.hpFim = st.hp; }
      o.down = st.down; h.run(3); h.at(R.boss.position.x, 0, R.boss.position.z + 3); o.k = h.use(); h.run(1); return { ...o, how: h.how('boss') }; },
  };
