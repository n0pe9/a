// Capítulo 1, fase 8: Gerente Regional.
(() => {
  const T = THREE;

  // ---------- 8. Chefe: o Gerente Regional ----------
  const PHASES = [{ hits: 2, every: 4.6, warn: 1.7, stay: 12 }, { hits: 2, every: 4.2, warn: 1.5, stay: 10 }, { hits: 3, every: 4, warn: 1.35, stay: 9 }];
  Chapter.defs.push({
    key: 'boss', name: 'GERENTE REGIONAL', tag: 'Porta aberta (só que não)', from: -326, to: -360, half: 15, h: 14, signX: -5.5, exitKind: 'dark',
    goal: (R) => (R.state.down ? 'Pegar a chave do banheiro com o Gerente' : `Devolver os relatórios ao Gerente (${R.state.total || 0}/7) · Paciência: ${'♥'.repeat(Math.max(0, R.state.hp ?? 5))}`),
    hints: ['O relatório cai onde está a sombra. Se cair dentro de um portal no chão, sai pelo outro. Pense em quem está parado em cima de uma placa amarela.',
      'Abra um portal na placa amarela embaixo dele. Espere a sombra aparecer em você, abra o outro portal no chão ali e saia de cima.'],
    intro: [['GERENTE', 'Valdir Pavio. Matrícula 0002. Sente-se. Não há cadeira. Eu estou em todas elas.'],
      ['GERENTE', 'Essa carta nunca vai chegar. Se a Dóris sair, quem atende o telefone? EU?'], ['VALDIR', 'Eu conheço essa voz...']],
    talk: 'boss',
    build(k, R) {
      k.lamp(-8, 13, 8, 0xffe0c0, 0.8, 32); k.lamp(8, 13, 8, 0xffe0c0, 0.8, 32); k.lamp(-8, 13, 25, 0xffc0a0, 0.8, 32); k.lamp(8, 13, 25, 0xffc0a0, 0.8, 32);
      R.stations = [-9, 0, 9].map((x) => { const m = k.mesh(new T.RingGeometry(1.15, 1.5, 4), k.glow(0xffd400), x, 0.02, 24); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 4; return { x, z: k.at(24) }; });
      const b = R.boss = new T.Group(); b.position.set(0, 5.2, k.at(24)); k.scene.add(b);
      k.raw(new T.BoxGeometry(3.4, 0.25, 1.6), k.mat(0x5a3218), 0, 0, 0.6, b); k.raw(new T.BoxGeometry(3.2, 0.9, 0.15), k.mat(0x6b3d1f), 0, -0.5, 1.2, b);
      k.raw(new T.BoxGeometry(1.5, 2.4, 0.3), k.mat(0x1b1b20), 0, 0.9, -0.9, b); k.raw(new T.CylinderGeometry(0.9, 0.5, 0.5, 16), k.mat(0x333339), 0, -0.7, -0.3, b);
      const man = k.person(0x30343c, undefined, { style: 'short', hair: 0x14100e, tie: 0xc01818 }); man.scale.setScalar(1.35); man.position.set(0, -0.9, -0.3); b.add(man);
      const plate = new T.Mesh(new T.PlaneGeometry(1.6, 0.4), new T.MeshBasicMaterial({ map: k.label(['GERENTE REGIONAL'], { w: 400, h: 100, size: 44, bg: '#d8b23c' }) })); plate.position.set(0, -0.5, 1.29); b.add(plate);
      R.jet = k.raw(new T.ConeGeometry(0.45, 1.2, 12), k.glow(0xffa030), 0, -1.4, -0.3, b); R.jet.rotation.x = Math.PI;
      // Três tomadas: o jeito Bostal.
      R.plugs = [[-14.5, 5], [14.5, 5], [-14.5, 18]].map(([x, d]) => {
        k.mesh(new T.BoxGeometry(0.5, 1.1, 1), k.mat(0xd8d8d0), x, 0.9, d);
        const led = k.mesh(new T.SphereGeometry(0.14, 10, 8), k.glow(0x40ff70), x, 1.65, d);
        k.sign(['TOMADA DO CHEFE', 'NÃO CHUTAR'], x > 0 ? 14.98 : -14.98, 2.4, d, 1.9, 0.7, x > 0 ? -Math.PI / 2 : Math.PI / 2, { bg: '#a11', fg: '#fff' });
        return { x, z: k.at(d), led, on: true };
      });
      R.shadow = k.mesh(new T.CircleGeometry(1.5, 30), k.glow(0xff2010, { transparent: true, opacity: 0.45, depthWrite: false }), 0, 0.03, 10); R.shadow.rotation.x = -Math.PI / 2; R.shadow.visible = false;
      const stack = () => { const q = new T.Group(); for (let i = 0; i < 7; i++) k.raw(new T.BoxGeometry(1.3, 0.16, 1), k.mat([0xffffff, 0xe8e0c8, 0xcfd8e8][i % 3]), (i % 2) * 0.08, i * 0.17, 0, q); q.visible = false; k.scene.add(q); return q; };
      R.stacks = [stack(), stack(), stack()];
      R.ring = k.mesh(new T.RingGeometry(0.94, 1, 60), k.glow(0xff7a30, { side: T.DoubleSide }), 0, 0.12, 24); R.ring.rotation.x = -Math.PI / 2; R.ring.visible = false;
    },
    logic(c, R) {
      const st = R.state, home = new T.Vector3();
      const reset = () => Object.assign(st, { phase: 0, hits: 0, total: 0, hp: 5, station: 1, move: 12, drop: 4, warn: 0, ringT: 0, next: 6, safe: 0, queue: 0, shots: [] });
      reset(); st.down = false; st.fall = 0;
      const speed = 18;
      const shots = () => st.shots;
      function clearAttack() { R.stacks.forEach((s) => { s.visible = false; }); R.shadow.visible = R.ring.visible = false; st.shots = []; st.warn = 0; st.ringT = 0; st.queue = 0; }
      function hurt(n, text) {
        if (st.safe > 0) return;
        st.hp--; st.safe = 1.3; c.g.slow = 0.8; c.temper.add(n); c.shake(0.4); c.flash('#d01010', 0.45); Sfx.play.kick(); c.drawTasks();
        if (st.hp > 0) { if (c.quiet()) c.say(text, 'GERENTE'); return; }
        // Derrota: volta ao começo da fase atual, sem perder as fases vencidas.
        const phase = st.phase, total = PHASES.slice(0, phase).reduce((a, p) => a + p.hits, 0);
        reset(); st.phase = phase; st.total = total; clearAttack(); c.portals.clear(); c.toSpawn(); c.drawTasks();
        c.say('Sua paciência acabou. Pausa de quinze minutos, não remunerada. Pode voltar.', 'GERENTE', { now: true });
      }
      function hitBoss() {
        st.hits++; st.total++; st.move = 0.8; c.shake(0.5); c.flash('#fff2b0', 0.5); Sfx.play.clang(); c.burst(R.boss.position, 0xffffff, 50);
        if (st.hits < PHASES[st.phase].hits) { c.say(['Ai! Isso era o fechamento do trimestre!', 'Quem autorizou essa devolução?!', 'Meu anexo B!'][st.total % 3], 'GERENTE', { now: true }); c.drawTasks(); return; }
        if (st.phase === 2) { down('certo'); return; }
        st.phase++; st.hits = 0; st.hp = 5; st.drop = 5; st.next = 5; clearAttack(); c.drawTasks();
        if (st.phase === 1) { c.say('Chega. Agora é em TRÊS VIAS.', 'GERENTE', { now: true }); c.say('Ele passou a mandar três relatórios seguidos. Só um precisa voltar.'); c.temper.converse('intern'); }
        else { c.say('Recebam o MEMORANDO CIRCULAR!', 'GERENTE', { now: true }); c.say('Circular porque é um círculo. Quando o anel chegar, pule.'); }
      }
      function down(kind) {
        st.down = true; clearAttack(); c.drawTasks(); home.copy(R.boss.position); R.jet.visible = false; st.kind = kind;
        c.say(kind === 'certo' ? 'Não... todos os relatórios... devolvidos... COM COMENTÁRIOS...' : 'A tomada! Quem chuta uma TOMADA?!', 'GERENTE', { now: true });
        c.say('Espera. Valdir. Sou eu. O estagiário. Entrei no buraco azul em 88 "só para dar uma olhada".', 'GERENTE');
        c.say('O Gersinho?! Rapaz... você ainda está com a chave do banheiro?', 'VALDIR');
      }
      function launch(x, z) { const m = R.stacks.find((s) => !s.visible); if (!m) return; m.visible = true; m.position.set(x, 13, z); m.rotation.set(0, 0, 0); st.shots.push({ m, v: new T.Vector3(0, -15, 0), back: false, age: 0 }); }

      return {
        enter(fresh) { if (fresh) st.drop = 10; else { clearAttack(); st.hp = 5; } },
        always(dt) {
          const b = R.boss;
          if (!st.down && !c.g.how.boss) return;
          st.fall = Math.min(1, st.fall + dt * 1.4);
          b.position.y += (1.25 - b.position.y) * Math.min(1, dt * 4); b.rotation.z = 0.12 * st.fall;
        },
        update(dt) {
          if (st.down) return;
          const P = PHASES[st.phase], b = R.boss, p = c.player.pos;
          c.meter('PACIÊNCIA', st.hp / 5);
          st.safe = Math.max(0, st.safe - dt);
          // Troca de posto: sempre para em cima de uma placa amarela.
          if ((st.move -= dt) <= 0) { st.move = P.stay; st.station = (st.station + 1 + (st.total % 2)) % 3; }
          const goal = R.stations[st.station];
          b.position.x += (goal.x - b.position.x) * Math.min(1, dt * 2.2);
          b.position.y = 5.2 + Math.sin(c.g.time * 2) * 0.18; b.rotation.y = Math.atan2(p.x - b.position.x, p.z - b.position.z) * 0.5;
          R.jet.scale.y = 0.8 + Math.random() * 0.5;
          // Relatório: a sombra avisa, para de seguir você e só então cai.
          if (st.warn > 0) {
            st.warn -= dt; R.shadow.material.opacity = 0.3 + 0.3 * Math.abs(Math.sin(st.warn * 9)); R.shadow.scale.setScalar(1.15 - st.warn * 0.15);
            if (st.warn <= 0) { launch(R.shadow.position.x, R.shadow.position.z); R.shadow.visible = false; st.drop = --st.queue > 0 ? 0.5 : P.every; }
          } else if ((st.drop -= dt) <= 0) {
            if (st.queue <= 0) st.queue = st.phase > 0 ? 3 : 1;
            st.warn = P.warn; R.shadow.visible = true; Sfx.play.warn();
            R.shadow.position.set(Math.max(-13, Math.min(13, p.x)), 0.03, Math.max(R.at(32), Math.min(R.at(2), p.z)));
          }
          for (let i = shots().length - 1; i >= 0; i--) {
            const s = st.shots[i], m = s.m; s.age += dt;
            m.position.addScaledVector(s.v, dt); m.rotation.x += s.back ? dt * 8 : 0;
            let gone = s.age > 3;
            if (!s.back && m.position.y < 0.35) {
              const a = c.floorPortal(m.position.x, m.position.z, 1.5);
              if (a) {
                const o = c.portals.list.find((q) => q !== a);
                m.position.copy(o.pos).addScaledVector(o.normal, 0.5); s.v.copy(o.normal).multiplyScalar(speed); s.back = true; s.age = 0; Sfx.play.warp();
              } else {
                gone = true; Sfx.play.kick(); c.shake(0.2); c.burst(m.position, 0xffffff, 26);
                if (Math.hypot(p.x - m.position.x, p.z - m.position.z) < 1.7 && p.y < 1.5) hurt(10, 'Leu? Tem prova.');
              }
            } else if (s.back && m.position.distanceTo(b.position) < 2.5) { m.visible = false; st.shots.splice(i, 1); hitBoss(); if (st.down) return; break; }
            if (gone) { m.visible = false; st.shots.splice(i, 1); }
          }
          // Memorando circular: anel no chão, só na última fase.
          if (st.phase === 2) {
            if (st.ringT > 0) {
              const before = st.ringT; st.ringT += dt * 7.5; R.ring.scale.setScalar(st.ringT);
              const d = Math.hypot(p.x - R.ring.position.x, p.z - R.ring.position.z);
              if (d >= before - 0.3 && d < st.ringT + 0.3 && p.y < 0.35) hurt(9, 'O memorando é obrigatório!');
              if (st.ringT > 34) { st.ringT = 0; R.ring.visible = false; st.next = 5.5; }
            } else if ((st.next -= dt) <= 0) { st.ringT = 1; R.ring.visible = true; R.ring.position.x = b.position.x; Sfx.play.surge(); }
          }
        },
        target(near, done) {
          if (done || !st.down) return null;
          return near({ x: R.boss.position.x, y: 0, z: R.boss.position.z }, 3.6) ? { text: 'pegar a chave do banheiro', run: () => c.solve(R, st.kind, [
            ['GERENTE', 'Trinta anos. Fui subindo porque ninguém me mandou descer. Toma. É do banheiro. E da sala da Dóris. É a mesma fechadura.'],
            ['VALDIR', 'Vai para casa, Gersinho.'], ['GERENTE', 'Eu tenho casa?'], ['IA', 'Você passou por ele. Então... a próxima porta é a minha. Dá um minuto. Estou desarrumada.']]) } : null;
        },
        kickables: () => (st.down ? [] : R.plugs.filter((q) => q.on).map((q) => ({ x: q.x, z: q.z, r: 2.4, run: (surge) => {
          if (!surge) { c.temper.add(10); c.say('Nem arranhou. Essa tomada exige um nível de raiva que o RH não cobre.', 'IA', { now: true }); return; }
          q.on = false; q.led.material.color.setHex(0xff3030); Sfx.play.clang(); c.shake(0.4); c.burst(new T.Vector3(q.x, 1.2, q.z), 0x66ccff, 40);
          const left = R.plugs.filter((o) => o.on).length;
          if (!left) down('bostal'); else c.say(`Tomada arrancada. ${left === 2 ? 'Faltam duas' : 'Falta uma'}. A mesa dele começou a piscar "bateria fraca".`, 'IA', { now: true });
        } }))),
      };
    },
  });
})();
