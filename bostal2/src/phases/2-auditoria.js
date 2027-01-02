// Capítulo 1, fase 2: Auditoria.
(() => {
  const T = THREE;

  // ---------- 2. Auditoria: um laser, três receptores ----------
  Chapter.defs.push({
    key: 'audit', name: 'AUDITORIA', tag: 'Três olhos, um laser', from: -146, to: -168, half: 9, h: 8, signX: -5,
    goal: (R) => `Acender os três olhos da auditoria (${R.state.lit || 0}/3)`,
    hints: ['Os olhos ficam acesos depois que o laser encosta neles. Um de cada vez. O feixe entra num portal e sai reto pelo outro.',
      'Um olho está na parede da esquerda, outro em cima da saída e outro no teto. Para o do teto, abra o segundo portal no chão, bem embaixo dele.'],
    intro: [['IA', 'Auditoria fiscal. Três olhos precisam ver a luz da verdade. A verdade é um laser de R$ 12.'],
      ['IA', 'O auditor anda na frente do feixe. Ele não atrapalha por mal. É vocação.']],
    build(k, R) {
      k.lamp(0, 7.3, 5, 0xe8f0ff, 0.45, 20); k.lamp(0, 7.3, 16, 0xe8f0ff, 0.45, 20);
      k.mesh(new T.BoxGeometry(0.5, 0.4, 0.5), k.mat(0x2b2f35), -8.75, 1.4, 4);
      k.mesh(new T.SphereGeometry(0.1, 12, 10), k.glow(0xff3030), -8.5, 1.4, 4);
      R.from = new T.Vector3(-8.45, 1.4, k.at(4));
      const eye = (x0, y0, d0, x1, y1, d1) => { const s = k.slab(x0, y0, d0, x1, y1, d1, 'dark', { portal: false }); s.mesh.material = k.mat(0x443333); return s; };
      R.eyes = [eye(-9, 4.3, 9.3, -8.75, 5.8, 10.8), eye(5, 4.5, 21.5, 6.5, 6, 21.75), eye(-4.8, 7.75, 14.2, -3.2, 8, 15.8)];
      k.sign(['OLHO 1'], -8.98, 6.2, 10, 1.2, 0.5, Math.PI / 2); k.sign(['OLHO 2'], 5.75, 6.5, 21.7, 1.2, 0.5); k.sign(['OLHO 3: NO TETO', '(olhe para cima)'], -4, 3.6, 21.7, 2.2, 0.8);
      // Marca no chão embaixo do olho do teto.
      const mark = k.mesh(new T.RingGeometry(0.7, 0.85, 30), k.glow(0xffd400), -4, 0.02, 15); mark.rotation.x = -Math.PI / 2;
      R.server = k.slab(7.4, 0, 15, 9, 3, 18, 'dark');
      k.sign(['SERVIDOR DE NOTAS FISCAIS', 'Não chutar. É sério.'], 7.38, 2, 16.5, 2.6, 0.9, -Math.PI / 2, { bg: '#123f7a', fg: '#fff' });
      R.auditor = k.actor(k.person(0x4a4f57, undefined, { style: 'bald', glasses: true, tie: 0x222222 }), 2, 0, 8);
      R.block = { min: new T.Vector3(), max: new T.Vector3(), on: true, ghost: true }; k.solids.push(R.block);
    },
    logic(c, R) {
      const st = R.state; st.lit = 0; const on = [false, false, false], hold = [0, 0, 0];
      return {
        enter() { st.lit = on.filter(Boolean).length; },
        idle() { R.block.on = false; },
        always() { if (g(c)) c.trials.hideBeams(); },
        update(dt) {
          R.block.on = true;
          const a = R.auditor, d = 8.5 + Math.sin(c.g.time * 0.45) * 6.5;
          a.position.z = R.at(d); a.rotation.y = Math.cos(c.g.time * 0.45) > 0 ? Math.PI : 0;
          R.block.min.set(1.7, 0, a.position.z - 0.3); R.block.max.set(2.3, 1.85, a.position.z + 0.3);
          const end = c.trials.trace(R.from);
          R.eyes.forEach((s, i) => {
            const hit = end && end.solid === s;
            hold[i] = hit ? hold[i] + dt : 0;
            if (!on[i]) s.mesh.material.emissive.setHex(hit ? 0xff6020 : 0);
            if (!on[i] && hold[i] > 1) {
              on[i] = true; st.lit++; s.mesh.material.emissive.setHex(0x20ff60); Sfx.play.ok(); c.drawTasks();
              c.say(['Primeiro olho aberto. Ele viu suas despesas. Ele chorou.', 'Segundo olho. Ele encontrou um café lançado como "investimento".', 'Terceiro olho. Agora a auditoria enxerga tudo e finge que não.'][st.lit - 1], 'IA', { now: true });
              if (st.lit === 3) c.solve(R, 'certo', [['AUDITOR', 'Está tudo... correto? Não pode. Vou auditar a auditoria.'], ['IA', 'Ele vai ficar aí uns nove anos. Pode passar.']]);
            }
          });
        },
        kickables: () => [{ x: 7.4, z: R.at(16.5), r: 2.3, run: (surge) => {
          if (!surge) { c.temper.add(9); c.say('O servidor só balançou. Com mais ódio, talvez. Foi uma observação técnica.', 'IA', { now: true }); return; }
          Sfx.play.clang(); c.shake(0.6); for (let i = 0; i < 3; i++) c.burst(new T.Vector3(7.2, 0.8 + i, R.at(16.5)), 0x66aaff, 20);
          c.solve(R, 'bostal', [['IA', 'Perda total de dados. A auditoria foi encerrada por falta de provas de que existia.'], ['AUDITOR', 'Trinta anos de notas... Estou livre?']]);
        } }],
      };
      function g(ctx) { return !!ctx.g.how.audit; }
    },
  });
})();
