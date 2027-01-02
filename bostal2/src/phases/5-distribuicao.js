// Capítulo 1, fase 5: Centro de Distribuição.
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
})();
