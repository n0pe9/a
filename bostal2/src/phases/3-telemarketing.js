// Capítulo 1, fase 3: Telemarketing.
(() => {
  const T = THREE;

  // ---------- 3. Telemarketing: atravessar sem ser atendido ----------
  Chapter.defs.push({
    key: 'calls', name: 'TELEMARKETING', tag: 'Não faça contato visual', from: -168, to: -200, half: 10, h: 6,
    goal: (R) => `Desligar as centrais telefônicas (${R.state.off || 0}/3) sem ser atendido`,
    hints: ['Os cones no chão mostram para onde eles olham. Atrás das baias ninguém vende nada. Use as paredes brancas para pular trechos com portais.',
      'Um atendente não atende enquanto cai. Portal no chão embaixo dele, com o outro aberto em qualquer lugar. Ou chute em surto.'],
    intro: [['IA', 'Telemarketing. Se eles virem você, vão oferecer um plano. Se oferecerem, você volta para o começo. É o plano.'],
      ['VALDIR', 'Eu já fui cobrado pela minha mãe. Não tenho medo de robô.']],
    build(k, R) {
      k.lamp(0, 5.3, 6, 0xdfe9ff, 0.42, 18); k.lamp(0, 5.3, 16, 0xdfe9ff, 0.42, 18); k.lamp(0, 5.3, 27, 0xdfe9ff, 0.42, 18);
      const wall = (x0, x1, d) => k.slab(x0, 0, d - 0.15, x1, 2.2, d + 0.15, 'dark');
      wall(-10, -2, 7); wall(2, 7, 7); wall(-6, 6, 13.5); wall(-10, -4, 20); wall(0.5, 10, 20); wall(-5, 5, 26);
      k.slab(6.5, 0, 14.5, 10, 3, 19.85, 'dark');
      const bot = (x, d, phase, spin) => {
        const m = Models.bot();
        const cone = new T.Mesh(new T.CircleGeometry(8, 20, Math.PI / 2 - 0.42, 0.84), k.glow(0xff5a36, { transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }));
        // O setor nasce apontando para +y; deitado, aponta para a frente (+z) do robô.
        cone.rotation.x = Math.PI / 2; cone.position.y = 0.04; m.add(cone);
        k.actor(m, x, 0, d, phase);
        return { m, cone, spin, alive: true, fall: 0 };
      };
      R.bots = [bot(0, 10.2, 0, 0.75), bot(-7.5, 16.8, 2, -0.7), bot(2.5, 17, 4, 0.8), bot(-2, 23, 1, -0.85), bot(7, 23.2, 3, 0.7)];
      R.boxes = [[-9, 0, 11], [8.6, 3, 17.2], [0, 0, 29]].map(([x, y, d], i) => {
        k.mesh(new T.BoxGeometry(0.8, 1.3, 0.5), k.mat(0x556070), x, y + 0.65, d);
        const lampM = k.mesh(new T.SphereGeometry(0.12, 12, 10), k.glow(0xff3030), x, y + 1.45, d);
        k.sign([`CENTRAL ${i + 1}`], x, y + 1, d - 0.27, 0.7, 0.28);
        return { pos: new T.Vector3(x, y, k.at(d)), lamp: lampM, on: true };
      });
    },
    logic(c, R) {
      const st = R.state; st.off = 0; st.call = 0; let broken = 0;
      const pitch = ['Senhor Valdir? Falo com o titular da sua alma?', 'O senhor foi PRÉ-APROVADO para uma dívida!', 'Não desligue! Eu também tenho família em comissão!', 'Essa ligação está sendo gravada para nos divertir.'];
      const head = new T.Vector3(), body = new T.Vector3();
      function kill(b) {
        if (!b.alive) return;
        b.alive = false; b.cone.visible = false; broken++;
        c.burst(b.m.position.clone().setY(1.2), 0xff9a3c, 22);
        if (broken >= 4) c.solve(R, 'bostal', [['IA', 'Quatro atendentes fora do ar. A empresa chama isso de "instabilidade momentânea". Desde 2003.'], ['VALDIR', 'Não, obrigado. Não, obrigado. NÃO, OBRIGADO.']]);
        else c.say(['Um a menos. A meta dele passa para os colegas.', 'Dois. O silêncio começa a dar medo.', 'Três. O próximo derruba o setor.'][broken - 1], 'IA', { now: true });
      }
      return {
        always(dt) {
          for (const b of R.bots) {
            if (b.alive && !c.g.how.calls) { b.m.rotation.y += b.spin * dt; continue; }
            b.cone.visible = false;
            if (b.fall) { b.fall += dt; b.m.position.y -= dt * b.fall * 14; b.m.visible = b.m.position.y > -6; } else b.m.rotation.x = Math.min(0.5, b.m.rotation.x + dt);
          }
          R.boxes.forEach((q) => q.lamp.material.color.setHex(q.on && !c.g.how.calls ? 0xff3030 : 0x30ff70));
        },
        update(dt) {
          let seen = false;
          body.copy(c.player.pos); body.y += 1.2;
          for (const b of R.bots) {
            if (!b.alive) continue;
            if (c.floorPortal(b.m.position.x, b.m.position.z, 0.95)) { b.fall = 0.1; Sfx.play.scream(); kill(b); continue; }
            head.copy(b.m.position); head.y = 1.4;
            const dx = body.x - head.x, dz = body.z - head.z, dist = Math.hypot(dx, dz);
            let a = Math.atan2(dx, dz) - b.m.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a));
            const spot = dist < 8 && Math.abs(a) < 0.42 && Math.abs(c.player.pos.y) < 1.6 && c.sees(head, body);
            b.cone.material.opacity = spot ? 0.5 : 0.2; seen = seen || spot;
          }
          if (c.g.how.calls) return;
          st.call = Math.max(0, Math.min(1, st.call + (seen ? dt * 1.15 : -dt * 0.6)));
          c.meter('LIGAÇÃO', st.call);
          if (st.call >= 1) {
            st.call = 0; c.portals.clear(); c.toSpawn(); c.flash('#ffb060', 0.8); Sfx.play.coach(); c.temper.add(12);
            c.say(pitch[Math.floor(c.g.time) % pitch.length], 'ATENDENTE', { now: true });
            c.temper.react('call', 0, { every: 20 });
          }
        },
        target(near, done) {
          const q = !done && R.boxes.find((b) => b.on && near(b.pos, 1.9));
          return q && { text: 'desligar a central', run: () => {
            q.on = false; st.off++; Sfx.play.clang(); c.drawTasks();
            if (st.off === 3) c.solve(R, 'certo', [['IA', 'Três centrais mudas. Pela primeira vez em trinta anos, ninguém está oferecendo nada a ninguém.'], ['VALDIR', 'Escuta só. É isso. É o silêncio. É lindo.']]);
            else c.say(`Central desligada. ${3 - st.off === 1 ? 'Falta uma' : 'Faltam duas'}. Eles começaram a ligar uns para os outros.`, 'IA', { now: true });
          } };
        },
        kickables: () => R.bots.filter((b) => b.alive).map((b) => ({ x: b.m.position.x, z: b.m.position.z, r: 1.9, run: (surge) => {
          if (surge) { Sfx.play.clang(); kill(b); } else { c.temper.add(10); c.say('Agradecemos o seu contato!', 'ATENDENTE', { now: true }); }
        } })),
      };
    },
  });
})();
