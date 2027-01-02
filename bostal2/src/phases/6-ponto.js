// Capítulo 1, fase 6: Ponto Eletrônico.
(() => {
  const T = THREE;

  // ---------- 6. Relógio de ponto: três batidas quase juntas ----------
  Chapter.defs.push({
    key: 'clock', name: 'PONTO ELETRÔNICO', tag: 'Chegue em três lugares ao mesmo tempo', from: -272, to: -298, half: 10, h: 9,
    goal: (R) => `${R.state.round ? 'SAÍDA: bater na ordem 3, 2, 1' : 'ENTRADA: bater os três pontos antes de o tempo acabar'} (${(R.state.left || []).filter((t) => t > 0).length}/3)`,
    hints: ['Cada ponto vale 18 segundos. Deixe um portal pronto perto do primeiro relógio e outro na parede do andar de cima antes de começar.',
      'Bata o 1, atravesse para o andar de cima, bata o 2, mire por cima do vidro e troque o portal laranja para dentro da cabine. Volte pelo azul e bata o 3. Na saída, faça o mesmo caminho ao contrário.'],
    intro: [['IA', 'Ponto eletrônico. O sistema exige que você chegue em três lugares no mesmo horário. Todos conseguem. Ninguém sabe como.']],
    build(k, R) {
      k.lamp(0, 8.3, 5, 0xffffff, 0.48, 22); k.lamp(0, 8.3, 19, 0xffffff, 0.48, 22);
      k.slab(-10, 0, 10, -5, 5, 18, 'dark');
      k.slab(4, 0, 17.9, 10, 2.6, 18.1, 'glass'); k.slab(3.9, 0, 18.1, 4.1, 2.6, 25.75, 'glass');
      R.master = k.slab(-0.6, 0, 12.4, 0.6, 4.2, 13.6, 'dark', { portal: false });
      k.sign(['RELÓGIO MESTRE', 'nunca errou, nunca acertou'], 0, 3, 12.38, 1.2, 0.5); k.sign(['RELÓGIO MESTRE'], 0, 3, 13.62, 1.1, 0.4, Math.PI);
      R.clocks = [[8.8, 0, 5], [-8.6, 5, 16.6], [8.8, 0, 22]].map(([x, y, d], i) => {
        k.mesh(new T.BoxGeometry(0.6, 1.4, 0.8), k.mat(0x8a8f96), x, y + 0.7, d);
        const face = k.mesh(new T.BoxGeometry(0.5, 0.5, 0.5), k.mat(0xff3030, { emissive: 0x550000 }), x, y + 1.65, d);
        k.sign([`PONTO ${i + 1}`], x > 0 ? 9.98 : -9.98, y + 2.7, d, 1.4, 0.5, x > 0 ? -Math.PI / 2 : Math.PI / 2);
        return { pos: new T.Vector3(x, y, k.at(d)), face };
      });
    },
    logic(c, R) {
      const st = R.state; st.left = [0, 0, 0]; st.round = 0; let tick = 0;
      return {
        update(dt) {
          const had = st.left.some((t) => t > 0);
          st.left = st.left.map((t) => Math.max(0, t - dt));
          const most = st.left.filter((t) => t > 0);
          if (had) { c.meter('PONTO', most.length ? Math.min(...most) / 18 : 0); if ((tick -= dt) <= 0) { tick = 0.5; Sfx.play.tick(); } }
          if (had && !most.length && st.left.every((t) => t <= 0)) { Sfx.play.fail(); c.temper.react('late', 6, { every: 12 }); c.say('Ponto expirado. Atraso registrado em três vias.', 'IA'); }
          R.clocks.forEach((q, i) => { q.face.material.color.setHex(st.left[i] > 0 ? 0x40ff70 : 0xff3030); q.face.material.emissive.setHex(st.left[i] > 0 ? 0x106622 : 0x550000); });
          if ((st.draw = (st.draw || 0) - dt) <= 0) { st.draw = 0.5; c.drawTasks(); }
        },
        target(near, done) {
          const i = done ? -1 : R.clocks.findIndex((q) => near(q.pos, 2));
          return i < 0 ? null : { text: `bater o ponto ${i + 1}`, run: () => {
            // Na saída a ordem é inversa: só vale se o relógio seguinte ainda estiver aceso.
            if (st.round && i < 2 && !(st.left[i + 1] > 0)) { Sfx.play.fail(); c.temper.add(5); c.say('Ordem errada. A saída é 3, depois 2, depois 1. É igual à entrada, só que triste.', 'IA', { now: true }); return; }
            st.left[i] = st.round ? 15 : 18; Sfx.play.ok();
            if (!st.round && st.left.every((t) => t > 0)) {
              st.round = 1; st.left = [0, 0, 0]; c.drawTasks();
              c.say('Entrada registrada. Agora a SAÍDA. Na ordem inversa: 3, 2, 1. O sistema precisa saber que você foi embora antes de ter chegado.', 'IA', { now: true });
              c.say('Eu acabei de chegar.', 'VALDIR'); return;
            }
            if (st.left.every((t) => t > 0)) { c.solve(R, 'certo', [['IA', 'Três lugares ao mesmo tempo. Você virou gerente por dezoito segundos.'], ['VALDIR', 'No papel eu sempre estive em três lugares. Chamavam de "equipe enxuta".']]); R.clocks.forEach((q) => q.face.material.color.setHex(0x40ff70)); }
          } };
        },
        kickables: () => [{ x: 0, z: R.at(13), r: 2.3, run: (surge) => {
          if (!surge) { c.temper.add(9); c.say('O Relógio Mestre atrasou um segundo. Foi descontado de você.', 'IA', { now: true }); return; }
          Sfx.play.clang(); c.shake(0.6); for (let i = 0; i < 4; i++) c.burst(new T.Vector3(0, 1 + i, R.at(13)), 0xffe27a, 16);
          R.master.mesh.rotation.z = 0.12;
          c.solve(R, 'bostal', [['IA', 'O tempo parou. Juridicamente, agora são todas as horas. Feliz aniversário.'], ['VALDIR', 'Hora extra É O MEU PÉ.']]);
        } }],
      };
    },
  });
})();
