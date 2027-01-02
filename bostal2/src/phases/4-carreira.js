// Capítulo 1, fase 4: Plano de Carreira.
(() => {
  const T = THREE;

  // ---------- 4. Plano de carreira: subir em plataformas ----------
  Chapter.defs.push({
    key: 'career', name: 'PLANO DE CARREIRA', tag: 'Suba para descer', from: -200, to: -236, half: 8, h: 16, ownShell: true, exitKind: 'dark',
    goal: (R) => `Assinar as três promoções (${R.state.rank || 0}/3) e chegar à saída`,
    hints: ['As plataformas vão e voltam. Espere a promoção chegar perto, como todo mundo. Depois de Analista, procure as duas paredes brancas.',
      'No andar do Analista, abra um portal na parede branca ao lado e outro na parede branca lá em cima, do lado direito. Dela você sai em cima do andar do Coordenador.'],
    intro: [['IA', 'Plano de carreira. Três promoções, nenhum aumento. Embaixo há café. Você já conhece o café.'],
      ['IA', 'O vaso de planta na entrada é decorativo. Ignore o vaso. Repito: não há nada no vaso.']],
    build(k, R) {
      k.slab(-8.5, -0.5, 0, 8.5, 0, 6, 'floor'); k.slab(-8.5, -0.5, 31, 8.5, 0, 36, 'dark'); k.slab(-8.5, -5, 6, 8.5, -4.5, 31, 'dark');
      k.slab(-8.5, -4.5, 5.7, 8.5, -0.5, 6, 'dark'); k.slab(-8.5, -4.5, 31, 8.5, -0.5, 31.3, 'dark'); k.slab(-8.5, 16, 0, 8.5, 16.5, 36, 'dark');
      // Paredes escuras com dois trechos brancos.
      k.slab(-8.5, -4.5, 0, -8, 4, 36, 'dark'); k.slab(-8.5, 4, 0, -8, 7, 16, 'dark'); k.slab(-8.5, 4, 16, -8, 7, 21, 'white'); k.slab(-8.5, 4, 21, -8, 7, 36, 'dark'); k.slab(-8.5, 7, 0, -8, 16, 36, 'dark');
      k.slab(8, -4.5, 0, 8.5, 8, 36, 'dark'); k.slab(8, 8, 0, 8.5, 11, 17, 'dark'); k.slab(8, 8, 17, 8.5, 11, 22, 'white'); k.slab(8, 8, 22, 8.5, 11, 36, 'dark'); k.slab(8, 11, 0, 8.5, 16, 36, 'dark');
      const coffee = k.mesh(new T.PlaneGeometry(16, 25), k.mat(0x3a1d0c, { emissive: 0x140800 }), 0, -2.6, 18.5); coffee.rotation.x = -Math.PI / 2;
      k.lamp(0, 7, 4, 0xffffff, 0.8, 28); k.lamp(-4, 9, 18, 0xffffff, 0.8, 28); k.lamp(4, 13.5, 20, 0xffffff, 0.8, 28); k.lamp(0, 9, 33, 0xffffff, 0.8, 28);
      const plat = (x, y, d, w, l) => k.slab(x - w / 2, y - 0.35, d - l / 2, x + w / 2, y, d + l / 2, 'dark', { portal: false });
      R.p1 = plat(-4, 0, 8, 2.6, 2.6); R.p2 = plat(-4, 0, 15, 2.6, 2.6); R.p3 = plat(5, 8, 25, 2.8, 2.8);
      k.slab(-8, 3.5, 17, -2, 4, 21.5, 'dark'); k.slab(2.5, 7.5, 17, 8, 8, 22.5, 'dark');
      [R.p1, R.p2, R.p3].forEach((s) => { s.mesh.material = k.mat(0xd8a21e); });
      k.sign(['ANALISTA', 'mesmo salário'], -5, 5.6, 21.4, 2.4, 0.9); k.sign(['COORDENADOR', 'mesmo salário, mais reunião'], 5.3, 10, 22.45, 3, 1);
      k.sign(['GERENTE JÚNIOR', 'volte ao térreo'], -3.6, 2.2, 35.7, 2.6, 1);
      R.desks = [[-6.6, 4, 20.3], [3.6, 8, 21.3], [-3.6, 0, 34.4]].map(([x, y, d]) => { k.mesh(new T.BoxGeometry(0.9, 0.9, 0.5), k.mat(0x7c5a34), x, y + 0.45, d); return { pos: new T.Vector3(x, y, k.at(d)), done: false }; });
      R.pot = k.mesh(new T.CylinderGeometry(0.5, 0.36, 0.8, 14), k.mat(0xa85a32), 6.6, 0.4, 2);
      R.plant = k.mesh(new T.ConeGeometry(0.7, 1.7, 8), k.mat(0x2f7a3a), 6.6, 1.6, 2);
      R.bridge = k.slab(5.4, -0.3, 5.7, 7.4, 0, 31.2, 'dark', { portal: false }); R.bridge.on = false; R.bridge.mesh.visible = false; R.bridge.mesh.material = k.mat(0xffd400);
      k.sign(['ACESSO EXCLUSIVO', 'SOBRINHO DO DONO'], 6.4, 2.6, 0.3, 2.4, 1, Math.PI, { bg: '#ffd400' });
    },
    logic(c, R) {
      const st = R.state; st.rank = 0; st.t = 0;
      const lines = ['Promovido a Analista. Suas novas funções: as antigas, com gráfico.', 'Coordenador. Agora você marca as reuniões em que sofre.', 'Gerente Júnior. Parabéns. Você está de volta ao térreo, com crachá maior.'];
      const spots = [[-5, 4, 19], [5.3, 8, 19.5]];
      const sign = (i) => {
        R.desks[i].done = true; st.rank++; Sfx.play.kick(); c.drawTasks();
        if (spots[i]) c.setSpawn([spots[i][0], spots[i][1], R.at(spots[i][2])]);
        c.say(lines[i], 'IA', { now: true }); if (i === 1) c.temper.react('career', 4);
        if (st.rank === 3) c.solve(R, 'certo', [['IA', lines[2]], ['VALDIR', 'Subi três andares para sair pela mesma porta. Isso sim é carreira.']]);
      };
      return {
        enter() { const i = [1, 0].find((q) => R.desks[q].done); if (i !== undefined) c.setSpawn([spots[i][0], spots[i][1], R.at(spots[i][2])]); },
        always(dt) {
          // Plataformas com pausa nas pontas, para dar tempo de subir.
          const osc = (t) => Math.min(1, Math.max(0, 0.5 - 0.75 * Math.cos(t)));
          st.t += dt;
          // A segunda está embaixo sempre que a primeira chega perto dela.
          const z1 = R.at(7.6 + osc(st.t * 0.5) * 4.6), y2 = osc(st.t * 0.5 + Math.PI) * 4, d3 = 24.2 + osc(st.t * 0.5) * 6.4;
          c.carry(R.p1, 0, 0, z1 - (R.p1.min.z + R.p1.max.z) / 2);
          c.carry(R.p2, 0, y2 - R.p2.max.y, 0);
          c.carry(R.p3, 0, 0, R.at(d3) - (R.p3.min.z + R.p3.max.z) / 2);
        },
        target(near, done) {
          const i = R.desks.findIndex((d) => !d.done && near(d.pos, 1.8));
          return !done && i >= 0 && i === st.rank ? { text: 'assinar a promoção', run: () => sign(i) } : null;
        },
        kickables: () => [{ x: 6.6, z: R.at(2), r: 2.1, run: (surge) => {
          if (!surge) { c.temper.add(9); c.say('Você chutou uma planta. Ela é de plástico. Você também está ficando.', 'IA', { now: true }); return; }
          R.pot.visible = R.plant.visible = false; c.burst(R.pot.position, 0xa85a32, 40); Sfx.play.glass(); c.shake(0.3);
          R.bridge.on = true; R.bridge.mesh.visible = true;
          c.solve(R, 'bostal', [['IA', 'Ah, não. O crachá do Sobrinho do Dono. Ponte do nepotismo liberada.'], ['VALDIR', 'Trinta anos de concurso interno, e estava no vaso.']]);
        } }],
      };
    },
  });
})();
