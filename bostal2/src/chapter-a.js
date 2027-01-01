// Capítulo 1, fases 1 a 4: triagem, auditoria, telemarketing e plano de carreira.
(() => {
  const T = THREE;

  // ---------- 1. Triagem: deduzir o andar de cada encomenda ----------
  Chapter.defs.push({
    key: 'sort', name: 'TRIAGEM', tag: 'Cada coisa no seu andar', from: -120, to: -146, half: 10, h: 10, signX: 4.5,
    goal: (R) => `Despachar as encomendas (${R.state.done || 0}/6). Leia o regulamento na parede`,
    hints: ['Dica oficial: o liquidificador faz barulho, o aquário é frágil e o tijolo é pesado. O regulamento fala dos três.',
      'Dica vergonhosa: aquário no térreo, liquidificador no andar do meio, tijolo no mais alto. Abra os portais ANTES de pegar a caixa. No lote 2: ovos no meio, sino no alto, bigorna no térreo.'],
    intro: [['IA', 'Bem-vindo ao subsolo. Tudo que a Bostal perdeu está aqui. Inclusive a noção.'],
      ['VALDIR', 'Meu antigo setor. Ainda cheira a fita adesiva e promessa.'],
      ['IA', 'Para chegar até mim, você precisa passar pelo Gerente Regional. Ele tranca a minha porta. Comece trabalhando. Ele odeia isso.']],
    talk: 'basement',
    build(k, R) {
      k.box(-10.5, 0, -120.25, -8.5, 10, -119.75); k.box(8.5, 0, -120.25, 10.5, 10, -119.75); k.box(-8.5, 7, -120.25, 8.5, 10, -119.75);
      k.lamp(0, 9, 6, 0xfff1d8, 0.5, 24); k.lamp(0, 9, 19, 0xfff1d8, 0.5, 24);
      k.slab(5.5, 0, 9, 10, 4, 16, 'dark'); k.slab(-10, 0, 17, -5.5, 6, 24, 'dark');
      const pad = (id, text, x, y, d, color) => {
        k.mesh(new T.BoxGeometry(1.7, 0.05, 1.7), k.mat(color, { emissive: color, emissiveIntensity: 0.25 }), x, y + 0.03, d);
        return { id, text, pos: new T.Vector3(x, y, k.at(d)) };
      };
      R.pads = [pad('low', 'TÉRREO', -7.5, 0, 8, 0x3c8f5a), pad('mid', 'ANDAR DO MEIO', 7.8, 4, 13, 0xc9a227), pad('high', 'ANDAR MAIS ALTO', -7.8, 6, 20.5, 0x3b6fc2), pad('lost', 'EXTRAVIO', 7.5, 0, 22, 0x992222)];
      k.sign(['TÉRREO'], -9.98, 2.2, 8, 2, 0.7, Math.PI / 2); k.sign(['ANDAR DO MEIO'], 9.98, 7.1, 13, 2.6, 0.7, -Math.PI / 2); k.sign(['ANDAR MAIS ALTO'], -9.98, 9.3, 20.5, 2.8, 0.7, Math.PI / 2);
      k.sign(['EXTRAVIO', 'Destino mais usado desde 1988'], 9.98, 2.4, 22, 3, 1.1, -Math.PI / 2, { bg: '#a11', fg: '#fff' });
      // O regulamento aparece perto da entrada e ao fundo; o lote 2 troca as regras.
      const rules = (lines) => [[-9.98, 3.9, 3.2, Math.PI / 2], [-3.2, 3.9, 25.7, 0]].map(([x, y, d, ry]) => k.sign(lines, x, y, d, 4.4, 2.8, ry, { size: 32, bg: '#fff' }));
      R.rules = [rules(['REGULAMENTO DE TRIAGEM', '1. Barulho: nem no chão, nem no topo.', '2. Frágil: nunca perto do teto.', '3. Pesado: o mais longe do chão possível.', '(a regra 3 é birra)']),
        rules(['REGULAMENTO REVISADO', '1. Barulho: onde só o céu reclama.', '2. Frágil: fora do chão.', '3. Pesado: nunca acima do frágil.', '(o anterior nunca existiu)'])];
      R.rules[1].forEach((m) => { m.visible = false; });
      k.slab(-2, 0, 4.4, 2, 0.8, 5.4, 'dark');
      R.parcels = [
        k.parcel('blender', 'liquidificador', 'Liquidificador. Ele liga sozinho quando fica ansioso.', 0x8a5a9c, -1.3, 0.8, 4.9, ['LIQUIDIFICADOR', 'faz barulho']),
        k.parcel('fish', 'aquário', 'Aquário. O peixe se chama Otimista.', 0x3f8fb0, 0, 0.8, 4.9, ['AQUÁRIO', 'FRÁGIL']),
        k.parcel('brick', 'tijolo registrado', 'Um tijolo, com aviso de recebimento. Alguém estava com raiva.', 0x8f4a32, 1.3, 0.8, 4.9, ['TIJOLO', 'pesado, registrado']),
        k.parcel('bell', 'sino de igreja', 'Um sino. Toca a cada passo. A cada. Passo.', 0xb08a2a, -1.3, 0.8, 4.9, ['SINO', 'faz barulho']),
        k.parcel('eggs', 'caixa de ovos', 'Doze ovos. Onze, na verdade. Dez.', 0xe0d2b8, 0, 0.8, 4.9, ['OVOS', 'FRÁGIL']),
        k.parcel('anvil', 'bigorna', 'Uma bigorna. Destinatário: um coiote. Recusou a entrega.', 0x3c4046, 1.3, 0.8, 4.9, ['BIGORNA', 'pesada'])];
      R.parcels.slice(3).forEach((it) => { it.gone = true; it.mesh.visible = false; });
    },
    logic(c, R) {
      const right = { blender: 'mid', fish: 'low', brick: 'high', bell: 'high', eggs: 'mid', anvil: 'low' };
      const st = R.state; st.done = 0; st.lost = 0;
      const praise = { blender: 'Liquidificador no meio. Agora ele incomoda dois andares por igual. Justiça.', fish: 'Aquário no térreo. Otimista agradece. Ele agradece tudo.', brick: 'Tijolo no topo. A física reprovou, o regulamento aprovou.', bell: 'Sino no topo. A vizinhança do céu abriu um chamado.', eggs: 'Ovos no meio. Chegaram nove. É um recorde.', anvil: 'Bigorna no térreo. Pela primeira vez, bom senso. Vou apurar.' };
      return {
        update() {
          for (const it of R.parcels) {
            if (it.gone || it.held || !it.ground) continue;
            const pad = R.pads.find((p) => Math.hypot(it.pos.x - p.pos.x, it.pos.z - p.pos.z) < 0.95 && Math.abs(it.pos.y - p.pos.y) < 0.4);
            if (!pad) continue;
            if (pad.id !== right[it.id] && pad.id !== 'lost') {
              c.respawn(it); Sfx.play.fail(); c.temper.add(8);
              c.say(`Andar errado. Devolvido à mesa com um bilhete grosseiro. ${it.clue}`, 'IA', { now: true }); continue;
            }
            it.gone = true; it.mesh.visible = false; st.done++;
            c.burst(it.pos, pad.id === 'lost' ? 0xff3311 : 0x66ff99, 20); Sfx.play[pad.id === 'lost' ? 'burn' : 'ok']();
            if (pad.id === 'lost') { st.lost++; c.say('Extraviado com sucesso. Você nasceu para a gerência.', 'IA', { now: true }); } else c.say(praise[it.id], 'IA', { now: true });
            c.drawTasks();
            if (st.done === 3) {
              R.parcels.slice(3).forEach((q) => { q.gone = false; q.mesh.visible = true; });
              R.rules.forEach((group, i) => group.forEach((m) => { m.visible = i === 1; }));
              c.say('Lote 2 na mesa. O regulamento foi revisado enquanto você trabalhava. As regras antigas nunca existiram.', 'IA');
              c.say('Claro que foi.', 'VALDIR');
            }
            if (st.done === 6) c.solve(R, st.lost ? 'bostal' : 'certo', st.lost
              ? [['IA', 'Triagem concluída. Cliente nenhum vai receber nada. Dentro da meta.'], ['VALDIR', 'Vinte e dois anos de ética, e era só isso?']]
              : [['IA', 'Seis entregas triadas. O sistema não tem medalha para isso. Nunca precisou.'], ['VALDIR', 'Era o meu trabalho. Eu era bom nisso.']]);
          }
        },
      };
    },
  });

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
      R.auditor = k.actor(k.person(0x4a4f57), 2, 0, 8);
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
        const m = new T.Group();
        k.raw(new T.CylinderGeometry(0.32, 0.45, 1, 14), k.mat(0xe9e6dc), 0, 0.5, 0, m);
        k.raw(new T.SphereGeometry(0.34, 16, 12), k.mat(0xff9a3c), 0, 1.35, 0, m);
        k.raw(new T.TorusGeometry(0.36, 0.05, 8, 20, Math.PI), k.mat(0x222222), 0, 1.38, 0, m);
        k.raw(new T.BoxGeometry(0.34, 0.1, 0.06), k.glow(0x112233), 0, 1.38, 0.31, m);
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
