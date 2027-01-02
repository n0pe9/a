// Capítulo 1, fases 5 a 8: distribuição, ponto, SAC e o Gerente Regional.
(() => {
  const T = THREE;

  // ---------- 5. Centro de Distribuição: entregar cinco encomendas ----------
  Chapter.defs.push({
    key: 'hub', name: 'CENTRO DE DISTRIBUIÇÃO', tag: 'Cinco pessoas, cinco pacotes', from: -236, to: -272, half: 14, h: 12, signX: -4.5,
    goal: (R) => `Entregar as encomendas (${R.state.done || 0}/5). Converse para saber quem espera o quê`,
    hints: ['Fale com todo mundo de mãos vazias: cada um descreve o que espera. A etiqueta aparece quando você pega o pacote.',
      'Há um pacote dentro do vidro à esquerda, um no alto da estante ao fundo, um no andar da esquerda, um no pilar do meio e um no chão. Para o pilar, pule do andar do Tio do Café.'],
    intro: [['IA', 'Centro de Distribuição. Aqui ficam as pessoas que esperavam encomendas e acabaram sendo arquivadas junto.'],
      ['VALDIR', 'Elas estão aqui há QUANTO tempo?'], ['IA', 'Algumas ainda acham que é terça.']],
    talk: 'hub',
    build(k, R) {
      for (const [x, d] of [[-7, 7], [7, 9], [-7, 20], [7, 22], [0, 32]]) k.lamp(x, 10.4, d, 0xfff1d8, 0.85, 32);
      k.slab(9, 0, 4, 14, 4, 11, 'dark'); k.slab(-14, 0, 19, -9, 5, 26, 'dark'); k.slab(8, 0, 27, 14, 7, 36, 'dark');
      k.slab(2.2, 0, 27.5, 5, 5, 30.5, 'dark'); k.slab(-14, 0, 29.5, -10, 8, 36, 'dark');
      k.slab(-14, 0, 9.9, -9, 2.6, 10.1, 'glass'); k.slab(-9.1, 0, 10.1, -8.9, 2.6, 15.9, 'glass'); k.slab(-14, 0, 15.9, -9, 2.6, 16.1, 'glass');
      const P = (model, name, want, asks, thanks, x, y, d, ry) => ({ m: k.actor(model, x, y, d, ry), name, want, asks, thanks, done: false, pos: new T.Vector3(x, y, k.at(d)) });
      R.people = [
        P(k.person(0x7a6a4a, undefined, { style: 'bald', glasses: true, tie: 0x8a2430 }), 'CONTRIBUINTE', 'refund', 'Espero uma coisa do governo desde 1997. É fina, é oficial e provavelmente é pouco.', 'Minha restituição! Trinta e sete centavos! Vou declarar!', -5.5, 0, 17, 0),
        P(k.person(0x6b4c8a, 0x4a3a55, { style: 'bun', hair: 0xb8b4ae, glasses: true, tie: null }), 'SENHORA DA FILA', 'mixer', 'O meu faz barulho e vitamina. Comprei no Plano Real. Era presente para mim mesma.', 'Meu liquidificador! Ele ainda está ansioso. Igualzinho a mim.', 11.8, 4, 8, -Math.PI / 2),
        P(k.person(0x1e3f8a, undefined, { style: 'short', tie: 0xffd400 }), 'PALESTRANTE', 'remote', 'Caí de uma reunião e vim parar aqui. Preciso daquilo que passa o slide. O botão de voltar nem precisa funcionar.', 'O passador! Agora posso falar para SEMPRE!', -11.8, 5, 21.5, Math.PI / 2),
        P(k.person(0xb0506a, undefined, { style: 'long', hair: 0x2a1c14, tie: null }), 'MOÇA DO RH', 'badge', 'Sem aquilo com a minha foto feia, a catraca acha que eu não existo. Trabalho aqui há nove anos sem existir.', 'Meu crachá! Eu existo! Que pena!', 5.5, 0, 19, 0),
        P(k.person(0x5b4630, undefined, { style: 'short', hair: 0x8d8a86, moustache: true, apron: 0xe9e6dc, tie: null }), 'TIO DO CAFÉ', 'filter', 'Aquele café todo lá em cima? Saiu com pó. Sem a peça de pano, filho, eu só faço lama.', 'O coador! Trinta anos servindo terra. Me desculpa, mundo.', 11, 7, 31, 0)];
      const W = (id, name, clue, color, x, y, d, text) => k.parcel(id, name, clue, color, x, y, d, text);
      R.parcels = [
        W('refund', 'envelope oficial', 'Carimbo da Receita. Pesa menos que a expectativa.', 0xcfc7a8, 3.6, 5, 29, ['ENVELOPE OFICIAL', 'do governo']),
        W('mixer', 'pacote que vibra', 'Vibra e faz vrrrr. Etiqueta: "para mim, de mim".', 0x8a5a9c, 0, 0, 9, ['FAZ VRRRR', 'para mim, de mim']),
        W('remote', 'pacote com um botão', 'Tem dois botões. Um deles está gasto de tanto avançar.', 0x3f5fb0, -11.5, 0, 13, ['DOIS BOTÕES', 'avançar gasto']),
        W('badge', 'envelope com foto', 'Uma foto 3x4. Ninguém merece essa foto.', 0xb0506a, -12, 5, 24.8, ['FOTO 3x4', 'não rir']),
        W('filter', 'pacote de pano', 'Um pano em forma de cone. Cheira a 1994.', 0x6b4a2a, -12, 8, 33, ['PANO EM CONE', 'cheira a 1994'])];
      R.fence = k.actor(k.person(0x228844, 0x553311, { style: 'short', skin: 0xb97c52, hair: 0x14100e, moustache: true, tie: null }), 11, 0, 15.5, -Math.PI / 2);
      k.mesh(new T.BoxGeometry(2.4, 0.04, 1.8), k.mat(0x3366cc), 9.3, 0.03, 15.5);
      k.sign(['TIO DO CAMELÔ', 'Compro sem nota'], 13.98, 2.5, 15.5, 2.8, 1, -Math.PI / 2, { bg: '#2a8f4a', fg: '#fff' });
    },
    logic(c, R) {
      const st = R.state; st.done = 0; let sold = 0;
      const consume = (it) => { it.held = false; it.gone = true; it.mesh.visible = false; c.g.held = null; st.done++; c.drawTasks(); };
      const finish = () => { if (st.done === 5) c.solve(R, sold ? 'bostal' : 'certo', sold
        ? [['TIO DO CAMELÔ', 'Prazer fazer negócio. Nunca te vi.'], ['IA', 'Você vendeu encomenda alheia. O RH, o jurídico e o peixe estão em choque.']]
        : [['IA', 'Cinco entregas. Nenhum extravio. Valdir, isso não acontecia desde... você.'], ['VALDIR', 'Atrasado, mas entregue. Sempre foi o meu lema. Nunca deixaram pôr no uniforme.']]); };
      const give = (p) => {
        const it = c.g.held;
        if (it.id !== p.want) { c.temper.add(7); Sfx.play.fail(); c.say(`Isso não é meu. ${p.asks}`, p.name, { talk: true }); return; }
        consume(it); p.done = true; Sfx.play.ok(); c.temper.add(-8); c.burst(p.pos.clone().setY(p.pos.y + 1.4), 0xffe27a, 24);
        c.say(p.thanks, p.name, { talk: true }); finish();
      };
      return {
        always() { for (const p of R.people) if (p.done) p.m.position.y = p.pos.y + Math.abs(Math.sin(c.g.time * 5)) * 0.12; },
        target(near, done) {
          const mine = c.g.held && R.parcels.includes(c.g.held);
          const p = R.people.find((q) => near(q.pos, 2));
          if (p) return mine && !p.done ? { text: `entregar para: ${p.name}`, run: () => give(p) } : c.g.held ? null : { text: `conversar com ${p.name}`, run: () => c.say(p.done ? 'Obrigado, carteiro. O senhor é o único que veio.' : p.asks, p.name, { talk: true }) };
          if (!done && near(R.fence.position, 2.4)) return mine
            ? { text: 'vender sem nota (Bostal)', run: () => { const it = c.g.held; consume(it); sold++; Sfx.play.pick(); c.say(['Dois reais e um isqueiro. Fechado.', 'Te dou um guarda-chuva que quase abre.', 'Isso aqui? Meio pastel.', 'Levo. Não pergunta para onde.', 'Último! Ganhou um boné.'][sold - 1], 'TIO DO CAMELÔ', { now: true }); finish(); } }
            : { text: 'falar com o camelô', run: () => c.say('Pacote perdido é pacote livre, chefia. Traz que eu compro.', 'TIO DO CAMELÔ', { talk: true }) };
          return null;
        },
      };
    },
  });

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
