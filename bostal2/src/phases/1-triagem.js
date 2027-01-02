// Capítulo 1, fase 1: Triagem.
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
})();
