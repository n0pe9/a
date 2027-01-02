// Capítulo 1, fase 7: Labirinto do SAC.
(() => {
  const T = THREE;

  // ---------- 7. SAC: labirinto de opções e um protocolo de quatro dígitos ----------
  const MENUS = [
    { q: 'MENU 1', o: ['CONTRATAR MAIS', 'CANCELAR', 'VER PROMOÇÕES'], ok: 1 },
    { q: 'MENU 2', o: ['MANTER O PLANO', 'PENSAR MELHOR', 'CANCELAR ASSIM MESMO'], ok: 2 },
    { q: 'MENU 3', o: ['FALAR COM HUMANO', 'FALAR COM ROBÔ', 'AVALIAR COM NOTA 10'], ok: 0 },
  ];
  Chapter.defs.push({
    key: 'sac', name: 'LABIRINTO DO SAC', tag: 'Sua ligação é importante', from: -298, to: -326, half: 9, h: 5, exitKind: 'dark', signX: -5,
    goal: (R) => `Passar pelos menus e digitar o protocolo: ${(R.state.code || []).map((_, i) => (R.state.seen?.[i] ? R.state.code[i] : '?')).join(' ')}`,
    hints: ['A porta certa é sempre a que a empresa menos quer que você escolha. E cada número do protocolo está escrito onde ninguém olha: atrás de você.',
      'Passe por Cancelar, Cancelar Assim Mesmo e Falar com Humano. Depois de cada parede, vire para trás e leia o número. O primeiro está em cima da entrada.'],
    intro: [['IA', 'Serviço de Atendimento ao Cliente. Escolha errada devolve você ao início. Escolha certa também, mas com mais educação.'],
      ['IA', 'No fim há um terminal que pede o protocolo. O protocolo foi informado no começo. Você anotou? Ninguém anota.']],
    build(k, R) {
      k.lamp(0, 4.4, 3, 0xd8ffe8, 0.45, 14); k.lamp(0, 4.4, 9, 0xd8ffe8, 0.45, 14); k.lamp(0, 4.4, 15, 0xd8ffe8, 0.45, 14); k.lamp(0, 4.4, 23, 0xd8ffe8, 0.45, 16);
      R.rows = [6, 12, 18]; R.gates = [-6, 0, 6];
      R.rows.forEach((d, r) => {
        for (const [a, b] of [[-9, -7], [-5, -1], [1, 5], [7, 9]]) k.slab(a, 0, d - 0.15, b, 5, d + 0.15, 'dark');
        R.gates.forEach((x, i) => { k.slab(x - 1, 2.8, d - 0.15, x + 1, 5, d + 0.15, 'dark'); k.sign([`${i + 1}`, MENUS[r].o[i]], x, 3.7, d - 0.17, 1.95, 1.2, 0, { size: 60 }); });
      });
      // Os dígitos mudam a cada partida; o desenho é feito na lógica.
      R.code = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 8));
      R.boards = [[3.4, 3.9, 0.3], [3, 2, 6.18], [-3, 2, 12.18], [3, 2, 18.18]].map(([x, y, d], i) => {
        const m = k.sign([`${i + 1}º DÍGITO`, String(R.code[i])], x, y, d, 1.5, 1.2, Math.PI, { size: 90, bg: '#103a22', fg: '#8dffb4' });
        return { m, pos: new T.Vector3(x, y, k.at(d)) };
      });
      R.dials = [0, 1, 2, 3].map((i) => {
        const x = 2.6 + i * 1.7;
        k.mesh(new T.BoxGeometry(0.9, 1, 0.6), k.mat(0x3b444d), x, 0.5, 26.4);
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
        const tex = new T.CanvasTexture(canvas);
        const face = k.mesh(new T.PlaneGeometry(0.8, 0.8), new T.MeshBasicMaterial({ map: tex }), x, 1.45, 26.3);
        face.rotation.y = 0;
        return { pos: new T.Vector3(x, 0, k.at(25.9)), n: 0, draw(ok) { const q = canvas.getContext('2d'); q.fillStyle = '#06140c'; q.fillRect(0, 0, 128, 128); q.fillStyle = ok ? '#8dffb4' : '#ffb454'; q.font = 'bold 96px monospace'; q.textAlign = 'center'; q.fillText(this.n, 64, 98); tex.needsUpdate = true; } };
      });
      R.dials.forEach((d) => d.draw());
      k.sign(['TERMINAL DE PROTOCOLO', 'USAR aumenta o número'], 5.2, 2.6, 26.9, 3.4, 0.9);
    },
    logic(c, R) {
      const st = R.state; st.code = R.code; st.seen = [false, false, false, false]; let prev = 0;
      const jeer = ['Opção inválida. Retornando ao menu anterior, que também era inválido.', 'Sua ligação é muito importante. Por isso vamos começar de novo.', 'Não entendi. Você disse... "voltar ao início"?'];
      const pos = new T.Vector3();
      return {
        enter() { prev = 0; },
        update() {
          const d = R.def.from - c.player.pos.z;
          R.rows.forEach((row, r) => {
            if (!(prev < row && d >= row && d - prev < 1)) return;
            const gate = R.gates.findIndex((x) => Math.abs(c.player.pos.x - x) < 1.2);
            if (gate === MENUS[r].ok || gate < 0) { Sfx.play.ok(); c.say(['Cancelar. Que palavra feia. Prossiga.', 'Cancelar assim mesmo. Você magoou um gráfico.', 'Falar com humano. Não temos. Mas pode entrar e procurar.'][r], 'IA', { now: true }); return; }
            c.toSpawn(); c.flash('#8dffb4', 0.7); Sfx.play.coach(); c.temper.add(7);
            c.say(jeer[r], 'SAC', { now: true }); c.temper.react('sac', 0, { every: 18 });
          });
          prev = R.def.from - c.player.pos.z;
          // Um dígito só conta como visto se você olhou para ele de perto.
          const look = c.look(), eye = c.eye();
          R.boards.forEach((b, i) => {
            if (st.seen[i]) return;
            pos.copy(b.pos).sub(eye); const dist = pos.length();
            if (dist < 11 && pos.z > 0 && pos.normalize().dot(look) > 0.93) { st.seen[i] = true; Sfx.play.pick(); c.drawTasks(); }
          });
        },
        target(near, done) {
          if (done) return null;
          const p = c.player.pos, q = R.dials.filter((d) => near(d.pos, 1.5)).sort((a, b) => Math.abs(a.pos.x - p.x) - Math.abs(b.pos.x - p.x))[0];
          return q ? { text: `girar o ${R.dials.indexOf(q) + 1}º número (${q.n})`, run: () => {
            q.n = (q.n + 1) % 10; q.draw(); Sfx.play.tick();
            if (R.dials.every((d, i) => d.n === R.code[i])) { R.dials.forEach((d) => d.draw(true)); c.solve(R, 'certo', [['SAC', 'Protocolo localizado. Seu problema de 1998 foi encerrado por inatividade.'], ['VALDIR', 'Eu nem lembrava que tinha reclamado. Era da campainha.']]); }
          } } : null;
        },
        kickables: () => R.dials.map((d) => ({ x: d.pos.x, z: d.pos.z, r: 2, run: (surge) => {
          if (!surge) { c.temper.add(9); c.say('Violência contra o terminal. Protocolo de violência número... você anotou?', 'IA', { now: true }); return; }
          Sfx.play.clang(); c.shake(0.5); c.burst(new T.Vector3(5.2, 1.3, R.at(26.2)), 0x8dffb4, 50);
          c.solve(R, 'bostal', [['SAC', 'Obrigadaaaaaa pooooor ligaaaaar...'], ['IA', 'Você resolveu um problema no SAC. Com o pé. É a primeira resolução registrada.']]);
        } })),
      };
    },
  });
})();
