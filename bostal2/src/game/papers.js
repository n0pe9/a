// Papéis na mão: cartas extraviadas, termo de consentimento e a Arma de Portais.
(() => {
  const { $, level, handGun, keys, g, done, say, once, bostal, drawTasks, setDoor, temper } = Game;
  const lock = () => Game.lock();

  function openPaper(data, onClose) {
    g.mode = 'read'; g.onRead = onClose;
    for (const k in keys) keys[k] = false;
    Sfx.pauseVoice(true); document.exitPointerLock?.();
    $('letter-title').textContent = data.title; $('letter-sub').textContent = data.sub;
    $('letter-text').replaceChildren(...data.body.map((t) => { const e = document.createElement('p'); e.textContent = t; return e; }));
    $('letter').hidden = false; $('letter-text').scrollTop = 0; $('letter-text').focus();
  }
  function closePaper() {
    if (!$('term').hidden) { closeTerm(); return; }
    $('letter').hidden = true; g.mode = 'play'; Sfx.pauseVoice(false); lock();
    const f = g.onRead; g.onRead = null; f?.();
  }
  const AFTER = {
    l1: ['Eu estava lá em 88. O estagiário era gente boa. Nunca devolveu a chave.', 'Essa carta não devia estar aí. Nada devia estar aí. Inclusive você.'],
    l2: ['Dóris? Você é a Dóris do guichê 1? Você me dava bala de hortelã.', 'Não sei do que você está falando. Era de eucalipto.'],
    l3: ['Uma carta. Seiscentas e catorze mil, e eles lembram de UMA.', 'Eu também lembro de uma. Continue andando, Valdir.'],
    l4: ['Então a carta que eu não entreguei era... ah, não.', 'Era a minha. Eu ia te contar depois do almoço.'],
    l5: ['Ela pagou meu seguro. Isso é a coisa mais romântica que já me cobraram.', 'Trinta anos de correspondência e ninguém nunca me escreveu às quintas.'],
    l7: ['O estagiário! Gersinho. Ele carregava o almoço dele E o meu.', 'Ele ainda carrega. Agora são planilhas.'],
    l8: ['Você perguntava por mim?', 'Eu perguntava pela carta. ... E por você. A ligação está ruim. Alô?'],
    l9: ['Então não foi a carta. Foi porque eu ENTREGAVA.', 'Você era um erro na planilha, Valdir. O melhor deles.'],
    l10: ['Você guardou a minha reclamação.', 'Era bem escrita. Duas vírgulas erradas. Não mexi em nenhuma.'],
    l6: ['Trezentas e doze assinaturas minhas. Eu tinha muito tempo no ônibus.', 'Você leu. Ótimo. Não faça barulho. As paredes sou eu.'],
  };
  function readLetter(l) {
    openPaper(l.data, () => {
      l.got = true; l.mesh.visible = false; g.letters.add(l.data.id); Sfx.play.pick(); drawTasks();
      const [v, d] = AFTER[l.data.id];
      say(v, 'VALDIR', { now: true }); say(d); temper.add(-8);
    });
  }
  function readLast(then) {
    openPaper(Story.last, () => { g.lastLetter = true; say('Estava comigo. Esse tempo todo. No forro.', 'VALDIR', { now: true }); then(); });
  }

  function openTerm() {
    g.mode = 'read';
    g.readTime = performance.now();
    for (const k in keys) keys[k] = false;
    Sfx.pauseVoice(true);
    document.exitPointerLock?.();
    $('term').hidden = false;
    $('term-text').scrollTop = 0;
    $('term-text').focus();
  }
  function closeTerm() {
    $('term').hidden = true;
    g.mode = 'play';
    Sfx.pauseVoice(false);
    lock();
  }
  // Só conta como lido se chegou ao fim e não foi num relance.
  function checkRead() {
    const el = $('term-text');
    if (g.read || el.scrollTop + el.clientHeight < el.scrollHeight - 8 || performance.now() - g.readTime < 5000) return;
    g.read = true;
    $('btn-sign').textContent = 'Assinar (li tudo, infelizmente)';
  }
  function signPaper() {
    g.signed = true; done.consent = true; drawTasks(); Sfx.play.ok();
    if (g.read) {
      bostal();
      say('Você... LEU? Ninguém lê. O jurídico está chorando embaixo da mesa.', 'IA', { now: true });
    } else say('Assinado. Você cedeu à Bostal um rim, o FGTS e os direitos sobre seus sonhos.', 'IA', { now: true });
    openHall();
  }
  function takeGun() {
    g.gun = true; level.gun.visible = false; handGun.visible = true; $('cross').classList.remove('nogun'); Sfx.play.ok();
    say('Arma de Portais. A fita isolante é estrutural. O gato está proibido.', 'IA', { now: true });
    temper.react('gun');
    openHall();
  }
  function openHall() {
    if (g.signed && g.gun) setDoor(level.hallDoor, true);
    else once('half', g.gun ? 'Arma sem termo assinado? Volte para a mesa, cowboy.' : 'Agora pegue o equipamento ao lado. Ele já veio com defeito, é o padrão.');
  }

  Object.assign(Game, { openPaper, closePaper, readLetter, readLast, openTerm, closeTerm, checkRead, signPaper, takeGun });
})();
