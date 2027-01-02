// Jogo: controles, física, roteiro, narrador e finais.
(() => {
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const canvas = $('view');

  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new T.Scene();
  scene.background = new T.Color(0x05060a);
  const camera = new T.PerspectiveCamera(75, 1, 0.05, 90);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const level = Level.build(scene);
  const portals = Portals.create(scene, renderer);
  const handGun = Level.makeGun(true);
  handGun.position.set(0.22, -0.18, -0.45);
  handGun.scale.setScalar(0.55);
  handGun.visible = false;

  // Arma e perna ficam numa cena própria, desenhada por cima do cenário.
  const leg = Kick.create();
  leg.scene.add(handGun);
  const legCam = new T.PerspectiveCamera(75, 1, 0.05, 10);

  const player = { pos: new T.Vector3(0, 0, 6), vel: new T.Vector3(), hw: 0.3, h: 1.7, ground: true };
  const keys = {};
  const stick = { x: 0, y: 0 };
  const g = {
    mode: 'start', time: 0, yaw: 0, pitch: 0, held: null, how: {}, letters: new Set(), room: 0, maxRoom: 0, wake: 0, lastLetter: false, ending: null, gun: false, signed: false, kicks: 0,
    bostal: 0, idle: 0, shake: 0, fovKick: 0, ticket: -1, queueDone: false, petition: false,
    outside: false, slow: 0, loop: null, said: {}, doors: [], parts: [], fails: 0, solution: null,
  };

  const TASKS = [
    ['consent', 'Assinar o termo de consentimento (não adianta ler)'],
    ['milk', 'Pegar leite no setor de contenção'],
    ['cube', 'Não incendiar o Cubo de Companhia (de novo)'],
    ['petition', 'Entregar o abaixo-assinado ao Núcleo Central'],
    ['stamps', 'Carimbar o formulário (3 carimbos)'],
  ];
  const done = { consent: false, milk: false, cube: true, petition: false, stamps: false };
  function drawTasks() {
    const goals = chapter.goals();
    if (goals) $('tasks').innerHTML = goals.map((t) => `<li>${t}</li>`).join('');
    else $('tasks').innerHTML = TASKS.filter(([k]) => k !== 'stamps' || g.petition).map(([k, t]) => `<li class="${done[k] ? 'done' : ''}">[${done[k] ? 'x' : ' '}] ${t}</li>`).join('');
    const sheet = $('tasks').textContent.replace(/[0-9]+/g, '');
    if (sheet !== g.sheet && g.sheet !== undefined && g.mode === 'play') toast();
    g.sheet = sheet;
    const panic = g.bostal >= 4;
    $('mood').textContent = `Conduta Bostal: ${g.bostal} · IA em modo ${panic ? 'DESESPERO DE RH' : 'cortesia corporativa'}${office.debt ? ` · Dívida: R$ ${office.debt},00` : ''} · Cartas: ${g.letters.size}/${Story.letters.length}`;
  }

  let toastTimer = 0;
  function toast() {
    $('toast').textContent = document.body.classList.contains('touch') ? '📄 Afazeres atualizados (Mochila)' : '📄 Afazeres atualizados (Tab)';
    $('toast').hidden = false; clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3500);
  }

  // ---------- narrador ----------
  const speech = { queue: [], left: 0, cur: null };
  let cine = null;
  // Nenhuma fala é cortada: tudo entra na fila e toca até o fim.
  function say(text, who = 'IA', opts = {}) {
    if (speech.cur?.text === text || speech.queue.some((q) => q.text === text)) return;
    const line = { text, who, opts };
    if (opts.reply) { let i = 0; while (speech.queue[i]?.opts.reply) i++; speech.queue.splice(i, 0, line); }
    // Fala urgente só passa à frente de avisos soltos, nunca no meio de uma conversa.
    else if (opts.now && !cine?.active && !speech.queue.some((q) => q.opts.then || q.opts.reply || q.opts.talk)) speech.queue.unshift(line);
    else speech.queue.push(line);
  }
  function once(id, text, who, opts) { if (!g.said[id]) { g.said[id] = true; say(text, who, opts); } }
  const quiet = () => !speech.cur && !speech.queue.length && !temper.talking;
  function updateSpeech(dt) {
    speech.left -= dt;
    if (speech.left > 0) return;
    const cur = speech.cur;
    if (cur) {
      // Espera a voz terminar (com um limite, para o caso de o navegador engasgar).
      if (cur.who === 'IA' && Sfx.speaking() && speech.left > -6) return;
      speech.cur = null;
      cur.opts.then?.();
    }
    if (temper.talking) return; // a pergunta fica na tela até a resposta
    const next = speech.queue.shift();
    if (!next) { $('sub').textContent = ''; return; }
    speech.cur = next;
    const span = document.createElement('span'), name = document.createElement('em');
    name.textContent = (next.who === 'IA' && g.letters.has('l2') ? 'DÓRIS' : next.who) + ': ';
    name.className = next.who === 'VALDIR' ? 'valdir' : '';
    span.append(name, next.text);
    $('sub').replaceChildren(span);
    speech.left = 1.6 + next.text.length * 0.062;
    // A voz do narrador é só da IA; os outros falam por legenda.
    if (next.who === 'IA') Sfx.speak(next.text, { panic: g.bostal >= 4, whisper: next.opts.whisper });
  }

  function bostal(points = 1) {
    const before = g.bostal;
    g.bostal += points;
    if (before < 4 && g.bostal >= 4) say('Atenção: o RH foi acionado. Eu NÃO sou pago para isso. Aliás, eu não sou pago.', 'IA', { now: true });
    drawTasks();
  }

  const temper = Temper.create({ g, say, keys, shake: (v) => shake(v), onSurge: () => {
    once('surge', 'Pavio aceso. Nesse estado o seu chute quebra vidro, derruba móveis e processos. Não é um elogio. Segure C para respirar.');
  } });
  const trials = Trials.create({ scene, level, portals, player, g, temper, say, once, bostal, burst, flash, shake: (v) => shake(v),
    quiet, openDoor: (d) => setDoor(d, true), loseLetter: (then) => readLast(then) });
  const chapter = Chapter.create({ scene, level, portals, player, g, temper, trials, say, once, bostal, burst, flash, shake: (v) => shake(v), respawn: (it) => respawn(it),
    quiet, openDoor: (d) => setDoor(d, true), drawTasks: () => drawTasks(), look: () => look(), eye: () => eye(),
    setSpawn: (p) => { g.spawn = p; }, toSpawn: () => toSpawn(), card, meter });
  function card(sub, title) {
    const el = $('card').cloneNode(true); // recria o elemento para repetir a animação
    $('card').replaceWith(el); $('card-sub').textContent = sub; $('card-title').textContent = title; el.hidden = false;
  }
  let meterOff = 0;
  function meter(name, v) { $('meter').hidden = v <= 0.01; $('meter-name').textContent = name; $('meter-fill').style.width = `${v * 100}%`; meterOff = g.time + 0.2; }
  const office = Office.create({ temper, scene, level, portals, player, g, say, once, bostal, burst, flash, done,
    shake: (v) => shake(v), drawTasks: () => drawTasks(), openDoor: (d) => setDoor(d, true) });

  // ---------- efeitos ----------
  function burst(pos, color, n = 18) {
    for (let i = 0; i < n && g.parts.length < 160; i++) {
      const m = new T.Mesh(new T.BoxGeometry(0.07, 0.07, 0.07), new T.MeshBasicMaterial({ color }));
      m.position.copy(pos);
      scene.add(m);
      g.parts.push({ m, life: 0.4 + Math.random() * 0.4, v: new T.Vector3(Math.random() - 0.5, Math.random(), Math.random() - 0.5).multiplyScalar(4) });
    }
  }
  function flash(color, alpha = 0.6) {
    const el = $('flash');
    el.style.transition = 'none'; el.style.background = color; el.style.opacity = alpha;
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = 'opacity .5s'; el.style.opacity = 0; }));
  }
  const shake = (v) => { if ($('shake').checked) g.shake = Math.max(g.shake, v); };

  function setDoor(solid, open) {
    if (solid.open === open) return;
    solid.open = open; solid.on = !open;
    Sfx.play.pssh();
    if (!g.doors.includes(solid)) g.doors.push(solid);
  }

  // ---------- física ----------
  function overlaps(b, s) {
    return s.on && !s.ghost && b.pos.x + b.hw > s.min.x && b.pos.x - b.hw < s.max.x && b.pos.y + b.h > s.min.y && b.pos.y < s.max.y && b.pos.z + b.hw > s.min.z && b.pos.z - b.hw < s.max.z;
  }
  function move(b, dt) {
    b.ground = false;
    for (const a of ['x', 'z', 'y']) {
      const step = b.vel[a] * dt;
      b.pos[a] += step;
      for (const s of level.solids) {
        if (!overlaps(b, s)) continue;
        if (a === 'y') {
          if (step <= 0) { b.pos.y = s.max.y; b.ground = true; } else b.pos.y = s.min.y - b.h;
        } else {
          b.pos[a] = step > 0 ? s.min[a] - b.hw - 0.001 : s.max[a] + b.hw + 0.001;
        }
        b.vel[a] = 0;
      }
    }
  }
  function stepBody(b, dt) {
    const hit = portals.traverse(b);
    if (hit) return hit;
    b.vel.y = Math.max(-18, b.vel.y - 16 * dt);
    const before = b.vel.clone();
    move(b, dt);
    // A colisão zera a velocidade; o portal precisa da velocidade de antes.
    const after = b.vel.clone();
    b.vel.copy(before);
    const late = portals.traverse(b);
    if (!late) b.vel.copy(after);
    return late;
  }

  // ---------- interação ----------
  const eye = () => player.pos.clone().add(new T.Vector3(0, 1.6, 0));
  const look = () => new T.Vector3(0, 0, -1).applyEuler(new T.Euler(g.pitch, g.yaw, 0, 'YXZ'));

  function shoot(i) {
    if (g.mode !== 'play' || !g.gun || g.wake > 0 || cine.active) return;
    if (g.held) { say('Uma mão na caixa, outra no gatilho. O RH chama isso de acúmulo de função.', 'IA', { now: true }); drop(); return; }
    const dir = look();
    const hit = Portals.raycast(level.solids, eye(), dir, { passGlass: true });
    const cat = level.cat.position.clone(); cat.y += 0.3;
    const along = cat.sub(eye()).dot(dir), miss = level.cat.position.clone().setY(level.cat.position.y + 0.3).sub(eye()).addScaledVector(dir, -along).length();
    if (along > 0 && miss < 0.4 && (!hit || hit.dist > along)) {
      Sfx.play.fail(); bostal(); temper.add(5);
      say('O ADESIVO. Está escrito no ADESIVO. Peça desculpas ao gato.', 'IA', { now: true });
      return;
    }
    const pos = hit && Portals.fit(level.solids, hit);
    handGun.position.z = -0.38;
    handGun.tip.material.color.setHex(i ? 0xff8a1e : 0x27a7ff);
    if (!pos || !portals.place(i, pos, hit.normal, dir, hit.solid)) {
      Sfx.play.fail();
      if (hit) burst(hit.point, 0x777777, 6);
      temper.react('fail', 4, { every: 12 });
      if (++g.fails === 5) { bostal(); say('Cinco portais recusados. Igual ao seu currículo. Mire nas paredes brancas.'); }
      return;
    }
    Sfx.play[i ? 'orange' : 'blue']();
    burst(pos.clone().addScaledVector(hit.normal, 0.1), i ? 0xff8a1e : 0x27a7ff);
    once('first', 'Um portal. Que emocionante. Agora o outro, antes que o jurídico perceba.');
  }

  // O que a tecla de uso faria agora.
  function target() {
    const p = player.pos;
    const near = (v, d = 2.2) => Math.hypot(p.x - v.x, p.z - v.z) < d && Math.abs(p.y - v.y) < 1.8;
    const counter = office.target();
    if (g.held?.id === 'stamp' && counter) return counter;
    const task = chapter.target(near);
    if (task) return task;
    if (g.held) return { text: `soltar ${g.held.name}`, run: drop };
    if (counter) return counter;
    const trial = trials.target(near);
    if (trial) return trial;
    const letter = level.letters.find((l) => !l.got && near(l.pos, 1.7));
    if (letter) return { text: 'ler carta extraviada', run: () => readLetter(letter) };
    if (!level.cellDoor.open && near({ x: 0, y: 0, z: 0 })) return { text: `chutar a porta emperrada (${g.kicks}/3)`, run: kick };
    if (!g.signed && near(level.consent)) return { text: 'ver o termo', run: openTerm };
    if (!g.gun && near(level.gun.position)) return { text: 'pegar a Arma de Portais', run: takeGun };
    // Com vários objetos por perto, vale o que está mais no centro do olhar.
    const dir = look(), from = eye();
    const aimed = (o) => o.pos.clone().setY(o.pos.y + o.h / 2).sub(from).normalize().dot(dir);
    const it = level.items.filter((o) => !o.gone && near(o.pos, 1.9) && Math.abs(p.y - o.pos.y) < 1.2).sort((a, b) => aimed(b) - aimed(a))[0];
    if (it) return { text: it.id === 'milk' ? 'pegar o leite' : `carregar ${it.name}`, run: () => pick(it) };
    if (near(level.npc.position, 1.8) && !g.loop) return { text: 'ouvir reclamação', run: () => rant() };
    if (g.ticket < 0 && !g.queueDone && near(level.ticket)) return { text: 'retirar senha', run: takeTicket };
    if (!g.petition && near({ x: -1.9, y: 0, z: -77 })) return { text: 'entregar o abaixo-assinado', run: deliver };
    if (near(level.cat.position, 1.6)) return { text: 'fazer carinho no gato', run: petCat };
    if (near(level.dog.position)) return { text: 'fazer carinho no cachorro', run: () => { temper.add(-30); Sfx.play.bark(); say('Au. (Tradução: o aluguel também subiu para mim.)', 'CACHORRO', { now: true }); } };
    return null;
  }

  function kick() {
    if (leg.start(kickHit)) { g.kickDoor = true; Sfx.play.swoosh(); }
  }

  // Chute livre: acerta gente, caixa, vidro e, na falta de tudo isso, a parede.
  function freeKick() {
    if (g.mode !== 'play' || g.wake > 0 || cine.active) return;
    if (!level.cellDoor.open && Math.hypot(player.pos.x, player.pos.z) < 2.2) { kick(); return; }
    if (leg.start(freeKickHit)) { g.kickDoor = false; Sfx.play.swoosh(); }
  }
  function freeKickHit() {
    const dir = look().setY(0).normalize(), surge = temper.st.surge, p = player.pos;
    const front = (x, z, r) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); return d < r && (d < 0.5 || (dx * dir.x + dz * dir.z) / d > 0.45); };
    const thud = (v = 0.15) => { Sfx.play.kick(); shake(v); };
    const hit = [...trials.kickables(), ...chapter.kickables(), ...queueKick()].find((k) => front(k.x, k.z, k.r));
    if (hit) { thud(0.25); hit.run(surge); return; }
    const it = level.items.find((i) => !i.gone && !i.held && Math.abs(i.pos.y - p.y) < 1.2 && front(i.pos.x, i.pos.z, 1.9));
    if (it) { thud(); it.vel.copy(dir).multiplyScalar(surge ? 14 : 8); it.vel.y = surge ? 6 : 3.5; it.pos.y += 0.05; if (it.id === 'cube') say('O cubo sentiu isso. O cubo sente tudo.', 'IA', { now: true }); return; }
    if (front(level.npc.position.x, level.npc.position.z, 1.8) && !g.loop) { thud(); temper.add(5); say('Agressão! Isso é dedutível?', 'CONTRIBUINTE', { now: true }); return; }
    const from = p.clone(); from.y += 0.9;
    const wall = Portals.raycast(level.solids, from, dir);
    if (!wall || wall.dist > 1.7) return;
    if (wall.solid.glass && wall.solid.mesh && surge) {
      wall.solid.on = false; wall.solid.mesh.visible = false;
      for (let i = 0; i < 4; i++) burst(wall.point.clone().setY(p.y + 0.4 + i * 0.5), 0xbfe8ff, 12);
      Sfx.play.glass(); shake(0.35); bostal();
      say('Divisória de vidro: R$ 4.000. Transparência na gestão: não tem preço, porque não existe.', 'IA', { now: true });
      return;
    }
    thud(0.2); burst(wall.point, 0x999999, 5); temper.react('toe', 11, { every: 4 });
  }
  function queueKick() {
    if (g.room !== 5 || g.queueDone) return [];
    return level.queue.map((q) => ({ x: q.mesh.position.x, z: q.mesh.position.z, r: 1.9, run: (surge) => {
      if (!surge) { temper.add(9); say('Ei! O fim da fila é lá atrás, e a boa educação também!', 'SENHORA DA FILA', { now: true }); return; }
      g.how.queue = 'bostal'; bostal(3); clearQueue(true);
    } }));
  }

  function petCat() {
    Sfx.play.purr(); temper.react('cat', -25, { now: true, every: 3 });
    once('cat', 'Esse é o Protocolo. Ninguém sabe como ele anda entre as salas. Nós perguntamos. Ele piscou.');
  }

  // ---------- papéis ----------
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
  function kickHit() {
    g.kicks++;
    g.jolt = 1;
    flash('#fff', 0.18);
    Sfx.play.kick(); shake(0.18); burst(new T.Vector3(0, 1, 0.2), 0x999999, 10);
    if (g.kicks < 3) { say(g.kicks === 1 ? 'A porta foi feita pelo menor preço da licitação.' : 'Mais um. A violência é o único protocolo homologado.', 'IA', { now: true }); return; }
    level.cellDoor.open = true; level.cellDoor.on = false;
    Sfx.play.clang(); shake(0.35); burst(new T.Vector3(0, 0.3, -0.5), 0x999999, 40);
    g.fallen = 0;
    temper.react('door', 6, { now: true });
    say('Porta aberta. O valor será descontado do seu salário.');
    say('A Aperture... perdão, a Bostal Corp preza pela ciência. E pela fila do banco.');
    temper.converse('wake');
    say('Se usar a arma de portais para encurtar o caminho até o caixa, o sistema vai considerar isso "conduta antissocial". Por favor, não faça isso.');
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

  function pick(it) {
    Sfx.play.pick();
    if (it.id === 'milk') {
      it.gone = true; it.mesh.visible = false; done.milk = true; drawTasks();
      say('Leite obtido. Vencido em 1997. A missão nunca disse que era bom.', 'IA', { now: true });
      return;
    }
    g.held = it; it.held = true;
    if (it.id === 'cube') once('cube', 'Esse é o Cubo de Companhia. Ele não fala, não vota e mesmo assim tem mais benefícios que você.');
    else if (it.clue) say(it.clue, 'ETIQUETA', { now: true });
    else if (it.id === 'stamp') once('stamp', 'O Carimbo do Chefe. Quem carimba a si mesmo tem advogado ou não tem vergonha. Vá até um guichê.');
    else once('ext', 'Isso é propriedade do RH. Roubo? Não. "Realocação informal de ativos".');
  }
  function drop() {
    const it = g.held; if (!it) return;
    const dir = look().setY(0).normalize();
    it.pos.copy(player.pos).addScaledVector(dir, player.hw + it.hw + 0.12);
    it.pos.y = player.pos.y + 0.7;
    const probe = { pos: it.pos, hw: it.hw, h: it.h };
    if (level.solids.some((s) => overlaps(probe, s))) it.pos.copy(player.pos);
    it.vel.copy(dir).multiplyScalar(1.5);
    it.held = false; g.held = null;
    Sfx.play.pick();
  }
  function respawn(it) { it.pos.copy(it.home); it.vel.set(0, 0, 0); }

  function rant(auto) {
    const lines = [
      'Vinte e sete por cento! Em cima de um salário que eu nem recebi!',
      'Eu declarei o cubo como dependente. Caí na malha fina.',
      'Tem imposto sobre portal agora. Na entrada E na saída.',
    ];
    g.rants = (g.rants || 0) + 1;
    say(lines[(g.rants - 1) % lines.length], 'CONTRIBUINTE', auto ? { bark: true } : { talk: true });
  }

  function takeTicket() {
    g.ticket = 20; Sfx.play.ok();
    say('Senha B-4012. Estão atendendo a B-003. Fique parado e seja um bom cidadão.', 'IA', { now: true });
  }
  function clearQueue(angry) {
    g.queueDone = true; g.how.queue ||= 'certo';
    for (const q of level.queue) { q.solid.on = false; q.mesh.visible = false; burst(q.mesh.position.clone().setY(1), 0x888888, 8); }
    Sfx.play.ok();
    if (angry) { say('A fila inteira correu. Você gritou "EXTRAVIOU!" e funcionou. Trauma coletivo é uma ferramenta de gestão.', 'IA', { now: true }); return; }
    temper.add(-10);
    say('O sistema caiu. Todos foram embora. Parabéns, você venceu a fila do único jeito possível: por desistência alheia.', 'IA', { now: true });
  }
  function deliver() {
    if (!g.queueDone && player.pos.z > -73) return;
    g.petition = true; done.petition = true; drawTasks(); Sfx.play.ok();
    level.eye.material.color.setHex(0xff3030);
    say('Abaixo-assinado recebido. Arquivado com carinho no incinerador.', 'NÚCLEO', { now: true });
    say('Recusado: faltam três carimbos. Dirija-se à Repartição Pública. Ela fecha em cinco minutos desde 1988.', 'NÚCLEO');
    drawTasks();
    setDoor(level.exitDoor, true); drawTasks();
  }

  // ---------- roteiro por quadro ----------
  function updateNpc(dt) {
    const npc = level.npc, [a, b] = portals.list;
    if (!g.loop) {
      npc.rotation.y = Math.atan2(player.pos.x - npc.position.x, player.pos.z - npc.position.z);
      g.grumble = (g.grumble || 3) - dt;
      if (player.pos.z < -10 && player.pos.z > -30 && g.grumble <= 0 && !speech.queue.length && speech.left <= 0) { rant(true); g.grumble = 14; }
      if (!a.active || !b.active) return;
      for (const [floor, exit] of [[a, b], [b, a]]) {
        if (floor.normal.y > 0.5 && Math.hypot(floor.pos.x - npc.position.x, floor.pos.z - npc.position.z) < 0.9) {
          g.loop = { floor, exit, t: 0, home: npc.position.clone() };
          bostal(); temper.add(-8);
          say('AAAAAAAAH! ISSO É TRIBUTÁVEEEEL?!', 'CONTRIBUINTE', { now: true, bark: true });
          say('Excelente momentum. A física continua funcionando, ao contrário da sua vida.');
          temper.react('npc');
          say('Agora, dirija-se à saída antes que o estagiário da limpeza passe pano.');
          return;
        }
      }
      return;
    }
    const L = g.loop;
    // Se o portal mudar de lugar ou sumir, o contribuinte volta ao posto.
    if (!a.active || !b.active || L.floor.normal.y < 0.5 || Math.hypot(L.floor.pos.x - L.home.x, L.floor.pos.z - L.home.z) > 0.9) {
      npc.position.copy(L.home); npc.rotation.set(0, 0, 0); g.loop = null;
      say('Isso vai entrar no meu imposto de renda.', 'CONTRIBUINTE', { now: true });
      return;
    }
    const prev = L.t % 1;
    L.t += dt * 0.9;
    const t = L.t % 1;
    if (t < prev) { Sfx.play.scream(); burst(L.floor.pos, L.floor.color, 8); }
    // Arco: sai do outro portal e cai de volta no portal do chão.
    const start = L.exit.pos.clone().addScaledVector(L.exit.normal, 0.3);
    const end = L.floor.pos.clone(); end.y -= 1.2;
    const mid = start.clone().addScaledVector(L.exit.normal, 3); mid.y = Math.max(start.y, end.y) + 3.5;
    npc.position.copy(start.multiplyScalar((1 - t) ** 2)).addScaledVector(mid, 2 * t * (1 - t)).addScaledVector(end, t * t);
    npc.rotation.x += dt * 7;
  }

  function updateItems(dt) {
    let weight = null;
    for (const it of level.items) {
      if (it.gone || (!it.held && Math.abs(it.pos.z - player.pos.z) > 42)) continue;
      if (it.held) {
        const front = eye().addScaledVector(look(), 1.1);
        it.mesh.position.set(front.x, front.y - it.h / 2 - 0.15, front.z);
        it.mesh.rotation.y = g.yaw;
        it.pos.copy(player.pos);
        continue;
      }
      if (stepBody(it, dt)) Sfx.play.warp();
      if (it.ground) { it.vel.x *= 0.8; it.vel.z *= 0.8; }
      it.mesh.position.copy(it.pos);
      if (it.pos.y < -2.5) respawn(it);
      const inc = level.incinerator;
      if (Math.abs(it.pos.x - inc.x) < 1 && Math.abs(it.pos.z - inc.z) < 1 && it.pos.y < 0.15) {
        Sfx.play.burn(); shake(0.2); flash('#ff6a00', 0.4); burst(it.pos, 0xff7a18, 40); bostal(2); temper.react('incinerate', -6);
        if (it.id === 'cube') { done.cube = false; say('DE NOVO?! Ele tinha família. Uma caixa de sapato, mas família. Imprimindo outro.', 'IA', { now: true }); }
        else say('Você incinerou um extintor. Eu precisava registrar essa frase em algum lugar.', 'IA', { now: true });
        drawTasks();
        respawn(it);
      }
      const onButton = Math.hypot(it.pos.x - level.button.x, it.pos.z - level.button.z) < 0.85 && it.pos.y < 0.4;
      if (onButton) weight = it.id === 'cube' ? 'cube' : weight || it.id;
    }
    const feet = Math.hypot(player.pos.x - level.button.x, player.pos.z - level.button.z) < 0.85 && player.pos.y < 0.4;
    level.buttonTop.position.y = weight || feet ? 0.07 : 0.11;
    if (g.solution) return;
    if (weight) {
      g.solution = weight; g.how.cube = weight === 'cube' ? 'certo' : 'bostal';
      if (weight === 'cube') say('Solução correta. Que decepção, eu tinha preparado um sermão.', 'IA', { now: true });
      else { bostal(3); say('Um extintor. No botão do cubo. Tecnicamente peso é peso, e tecnicamente eu vou chorar.', 'IA', { now: true }); }
      setDoor(level.testDoor, true);
    } else if (feet) {
      once('feet', 'Você é o peso do botão. Também é o peso morto da equipe. A porta só abre com algo que FIQUE aí.');
    }
  }

  function updatePlayer(dt) {
    const fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - stick.y;
    const side = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x;
    const len = Math.max(1, Math.hypot(fwd, side));
    const speed = (keys.ShiftLeft || keys.ShiftRight ? 6 : 4) * (g.slow > 0 ? 0.55 : 1) * (g.breathing ? 0.15 : 1) * (g.wake > 0 ? 0 : 1);
    const wx = (-Math.sin(g.yaw) * fwd + Math.cos(g.yaw) * side) / len * speed;
    const wz = (-Math.cos(g.yaw) * fwd - Math.sin(g.yaw) * side) / len * speed;
    const moving = fwd || side;
    // No ar, sem comando, o impulso do portal é preservado.
    if (player.ground) {
      const a = 1 - Math.exp(-14 * dt);
      player.vel.x += (wx - player.vel.x) * a;
      player.vel.z += (wz - player.vel.z) * a;
    } else if (moving) {
      // Só acelera até a velocidade de andar; nunca freia quem veio voando de um portal.
      const wish = Math.hypot(wx, wz) || 1, ux = wx / wish, uz = wz / wish;
      const add = Math.min(14 * dt, wish - (player.vel.x * ux + player.vel.z * uz));
      if (add > 0) { player.vel.x += ux * add; player.vel.z += uz * add; }
    } else if (Math.hypot(player.vel.x, player.vel.z) < 7) {
      // Soltou o comando num pulo comum: freia, para dar para cair onde mirou.
      const d = Math.exp(-5 * dt); player.vel.x *= d; player.vel.z *= d;
    }
    if (keys.Space && player.ground && g.wake <= 0) player.vel.y = 5.6;

    const hit = stepBody(player, dt);
    if (hit) {
      // Vira o olhar para a saída.
      const out = hit.to.normal;
      if (out.y < 0.5) {
        if (hit.from.normal.y < 0.5) g.yaw += Math.atan2(out.x, out.z) - Math.atan2(hit.from.normal.x, hit.from.normal.z) + Math.PI;
        else g.yaw = Math.atan2(-out.x, -out.z);
        g.pitch *= 0.3;
      }
      g.fovKick = 14; Sfx.play.warp(); flash(hit.to === portals.list[0] ? '#27a7ff' : '#ff8a1e', 0.35);
    }
    if (player.pos.y < -2.4) {
      toSpawn(); portals.clear();
      Sfx.play.splash(); flash('#3a1d0c', 1); temper.react('coffee', 14, { now: true });
      once('coffee', 'Resgatado do café. A toalha será descontada. Lembre-se: quanto mais alta a queda, mais longe o arremesso.');
    }

    g.idle = moving || g.held ? 0 : g.idle + dt;
    if (g.idle > 14 && !temper.talking && g.room < 16 && quiet() && g.ticket < 0) {
      const lines = ['Você está encarando a parede. Ela também está desconfortável.', 'Esse silêncio está sendo cobrado como hora extra. Não para você.', 'Tudo bem ficar parado. É exatamente o que o seu chefe faz.'];
      say(lines[(g.idles = (g.idles || 0) + 1) % lines.length]);
      temper.react('idle');
      g.idle = 0;
    }
  }

  function animateDoors(dt) {
    for (const d of g.doors) {
      d.mesh.position.y += ((d.open ? 4.4 : 1.5) - d.mesh.position.y) * Math.min(1, dt * 5);
      d.mesh.visible = d.mesh.position.y < 4.2;
    }
  }
  function updateStory(dt) {
    const p = player.pos;
    leg.update(dt);
    office.update(dt);
    temper.update(dt, { noise: trials.noise() });
    trials.update(dt);
    chapter.update(dt);
    if (g.time > meterOff) $('meter').hidden = true;
    updateRooms(dt);
    g.wake = Math.max(0, g.wake - dt);
    if (leg.active && g.kickDoor) {
      // Vira o jogador para a porta enquanto chuta.
      const k = 1 - Math.exp(-12 * dt);
      g.yaw -= Math.atan2(Math.sin(g.yaw), Math.cos(g.yaw)) * k;
      g.pitch -= g.pitch * k;
      // E dá um passo à frente para o pé alcançar.
      if (!level.cellDoor.open) {
        player.pos.x -= player.pos.x * k * 0.6;
        if (player.pos.z > 1.05) player.pos.z += (1.05 - player.pos.z) * k;
      }
    }
    // Cada chute sacode a porta e deixa ela um pouco mais torta.
    if (!level.cellDoor.open) {
      g.jolt = Math.max(0, (g.jolt || 0) - dt * 3);
      const m = level.cellDoor.mesh, wobble = Math.sin(g.jolt * 30) * g.jolt;
      m.rotation.set(-g.kicks * 0.012 - wobble * 0.04, 0, g.kicks * 0.022 + wobble * 0.025);
      m.position.z = -g.jolt * 0.07;
    }
    if (g.fallen !== undefined && g.fallen < 1) {
      g.fallen = Math.min(1, g.fallen + dt * 2.5);
      const m = level.cellDoor.mesh, t = g.fallen * g.fallen;
      m.rotation.set(-t * Math.PI / 2, 0, (1 - t) * 0.044);
      m.position.set(0, 1.5 * (1 - t) + 0.12, -t * 1.5);
    }
    animateDoors(dt);
    if (p.z < -11) once('test', 'Teste 01. Coloque o Cubo de Companhia no botão. Ele está na contenção, lá em cima. Use as paredes brancas.');
    if (p.z < -67 && !g.said.queue) { once('queue', 'O guichê. Há uma fila. A arma de portais NÃO é um crachá preferencial.'); temper.converse('queue'); }
    if (p.z < -74 && g.room === 5 && !g.queueDone && !g.said.cut) { g.said.cut = true; g.how.queue = 'bostal'; bostal(3); say('Você furou a fila com um buraco no espaço-tempo. Isso é CONDUTA ANTISSOCIAL. Vai constar.', 'IA', { now: true }); }
    if (g.ticket > 0) {
      g.ticket -= dt; temper.add(1.3 * dt);
      if (p.z < -73) g.ticket = -1;
      else if (g.ticket <= 0) { g.ticket = -1; clearQueue(); }
    }
    level.core.lookAt(p.x, 1.6, p.z);
    for (const f of level.flames) { f.scale.y = 0.8 + Math.random() * 0.5; f.position.y = 0.55 * f.scale.y; }
    level.dog.lookAt(p.x, 0, p.z);
    if (!g.outside && p.z < -376.6) {
      g.outside = true; flash('#27a7ff', 1); Sfx.play.warp(); portals.clear(); scene.background.setHex(0x3a0f08);
      say({ demissao: 'Bem-vindo ao mundo exterior. Continua em chamas. Vou ligar para os bombeiros. Era só isso que faltava: eu desocupada.', promocao: 'Esse é o seu antigo bairro. Olhe bem. Seu intervalo acaba em doze segundos.', greve: 'O bairro. Em chamas, mas agora com representação sindical.' }[g.ending] || 'Continua em chamas, como você deixou.', 'IA', { now: true });
      say('A Sônia disse quintas. Hoje é quinta?', 'VALDIR');
    }
    if (g.outside) {
      g.bark = (g.bark || 1) - dt;
      if (g.bark <= 0) { Sfx.play.bark(); g.bark = 2 + Math.random() * 2; }
      if (Math.random() < 0.15) Sfx.play.crackle();
      if (p.z < -391.5 && quiet()) finish();
    }
  }

  function finish() {
    g.mode = 'end';
    document.exitPointerLock?.();
    try { localStorage.removeItem(SAVE); } catch (e) { /* nada a apagar */ }
    const end = Story.endings[g.ending] || Story.endings.demissao, [tone, toneText] = temper.profile();
    $('end-title').textContent = end.title;
    $('end-text').textContent = end.text;
    const names = { cube: 'Cubo', pit: 'Vão', meet: 'Reunião', queue: 'Fila', office: 'Repartição', mood: 'Clima', ...Object.fromEntries(Chapter.defs.map((d) => [d.key, d.name.toLowerCase().replace(/^./, (x) => x.toUpperCase())])) };
    const rows = [
      `Laudo do RH: ${tone}. ${toneText}`,
      Object.entries(names).map(([k, n]) => `${n}: ${g.how[k] === 'bostal' ? 'jeito Bostal' : 'jeito certo'}`).join(' · '),
      `Tempo de expediente: ${Math.floor(g.time / 60)} min ${String(Math.floor(g.time % 60)).padStart(2, '0')} s · Surtos: ${temper.st.surges} · Cartas: ${g.letters.size}/${Story.letters.length} · Conduta Bostal: ${g.bostal} · Dívida: R$ ${office.debt},00 · Leite: ${done.milk ? 'sim' : 'esqueceu'} · Cubo: ${done.cube ? 'vivo' : 'incinerado'}`,
      g.letters.size < Story.letters.length ? 'Há um terceiro final para quem acha todas as cartas.' : '',
    ];
    $('report').replaceChildren(...rows.filter(Boolean).map((t) => { const e = document.createElement('div'); e.textContent = t; return e; }));
    $('end').hidden = false; $('hud').hidden = true;
    speech.queue.length = 0;
    const whisper = 'Lembre-se: o bolo é mentira. O vale-refeição também.';
    $('end-text').append(document.createElement('br'), document.createElement('br'), whisper);
    setTimeout(() => Sfx.speak(whisper, { whisper: true }), 900);
    g.logo = setInterval(() => $('logo').classList.toggle('alt'), 900);
  }

  // ---------- salas: portais, gato, luzes e ponto de retorno ----------
  const ROOMS = [
    { z: 8, spawn: [0, 0, 6] },
    { z: 0, spawn: [0, 0, -1] },
    { z: -10, spawn: [0, 0, -11], cat: [5, 0, -12] },
    { z: -30, spawn: [0, 0, -31.3], cat: [6.5, 0, -31.2] },
    { z: -50, spawn: [0, 0, -51.3], cat: [1, 0.8, -58.5] },
    { z: -66, spawn: [0, 0, -67.3], cat: [4, 0, -78] },
    { z: -80, spawn: [0, 0, -81.3], cat: [3, 0, -84] },
    { z: -104, spawn: [0, 0, -105.3], cat: [-5.5, 0, -110.5] },
    ...level.chapter.map(({ def }, i) => ({ z: def.from, spawn: [0, 0, def.from - 1.3], cat: [[-3, 0, 3], [-5, 0, 2], [-8.5, 0, 3], [-6, 0, 2.5], [3, 0, 4], [-4, 0, 3], [-8, 0, 2.5], [12, 0, 3]][i].map((v, a) => (a === 2 ? def.from - v : v)) })),
    { z: -360, spawn: [0, 0, -361.3], cat: [3.5, 0, -364] },
    { z: -376, spawn: [0, 0, -377.3], cat: [-1.3, 0, -388.5] },
  ];
  const DOORS = [...['cellDoor', 'hallDoor', 'testDoor', 'pitDoor', 'meetDoor', 'exitDoor', 'officeDoor', 'moodDoor'].map((k) => level[k]), ...level.chapter.map((r) => r.door), level.dorisDoor];
  const DORIS = ROOMS.length - 2;
  function toSpawn() { player.pos.set(...(g.spawn || ROOMS[g.room].spawn)); player.vel.set(0, 0, 0); g.yaw = 0; g.pitch = 0; }
  const SAVE = 'bostal2-save';

  const lights = Array.from({ length: 4 }, () => { const l = new T.PointLight(0xffffff, 0, 16); scene.add(l); return l; });
  const fixed = [...new Set([...level.solids.map((s) => s.mesh), ...scene.children.filter((c) => c.isMesh)])].filter(Boolean);
  level.cat.position.set(3.3, 0, -8.8);
  const actors = scene.children.filter((c) => c.isGroup && !portals.list.some((p) => p.group === c));
  let cullIn = 0;
  function updateLights() {
    const near = level.lamps.map((l) => ({ l, d: l.pos.distanceTo(player.pos) + (l.pos.z > player.pos.z + 3 ? 5 : 0) })).sort((a, b) => a.d - b.d);
    lights.forEach((p, i) => { const { l } = near[i]; p.position.copy(l.pos); p.color.copy(l.color); p.intensity = l.i * 1.15; p.distance = l.dist; });
    // O que está a mais de duas salas de distância não é desenhado.
    for (const m of fixed) { if (Math.abs(m.position.z - player.pos.z) < 46) m.layers.enable(0); else m.layers.disable(0); }
    for (const q of actors) {
      const near = Math.abs(q.position.z - player.pos.z) < 46;
      if (near !== q.userData.near) { q.userData.near = near; q.traverse((o) => { if (near) o.layers.enable(0); else o.layers.disable(0); }); }
    }
  }

  function updateRooms(dt) {
    if ((cullIn -= dt) <= 0) { cullIn = 0.25; updateLights(); }
    level.cat.lookAt(player.pos.x, level.cat.position.y, player.pos.z);
    level.cat.tail.rotation.z = Math.sin(g.time * 2.4) * 0.5;
    for (const l of level.letters) { l.mesh.rotation.y = g.time * 1.2; l.mesh.position.y = l.pos.y + 0.38 + Math.sin(g.time * 2) * 0.05; }
    const z = player.pos.z;
    let r = g.room;
    while (r < ROOMS.length - 1 && z < ROOMS[r + 1].z - 0.6) r++;
    while (r > 0 && z > ROOMS[r].z + 0.6) r--;
    if (r !== g.room) enterRoom(r);
  }
  function enterRoom(r) {
    g.room = r; g.spawn = null;
    if (r > 1) portals.clear(); // cada porta tem um detector que fecha os portais
    if (g.held && r > 2) {
      const it = g.held; it.held = false; g.held = null; respawn(it);
      once('confiscate', 'O detector da porta confiscou o objeto. Patrimônio não passeia.');
    }
    if (ROOMS[r].cat) level.cat.position.set(...ROOMS[r].cat);
    const fresh = r > g.maxRoom;
    chapter.enter(r, fresh);
    drawTasks();
    if (!fresh) return;
    g.maxRoom = r;
    if (r === 3) { once('pit', 'Teste 02. Olhe para cima: a varanda. Entre nela por portal, abra um portal no chão e outro bem alto na parede atrás de você. Depois, pule.'); temper.converse('pit'); }
    if (r === 4) once('meet', 'Teste 03. O ponteiro laser precisa acordar o diretor. O laser atravessa portais. O palestrante, em tese, não.');
    if (r === 7) once('mood', 'Teste 04. Clima organizacional. Fique calmo no tapete. Três coaches vão ajudar, ou seja, atrapalhar.');
    if (r === DORIS) { once('doris', 'Você chegou. Esta sou eu. Não repare na bagunça, são trinta anos de cartas que ninguém veio buscar.'); say('Procura no forro do sobretudo, Valdir. Onde você guardava as balas.'); }
    if (r <= DORIS) save(); // o último ponto de retorno é a sala da Dóris
  }

  function save() {
    try {
      localStorage.setItem(SAVE, JSON.stringify({ v: 1, time: g.time, room: g.room, done, bostal: g.bostal, how: g.how, solution: g.solution, letters: [...g.letters],
        said: Object.keys(g.said), temper: temper.st.value, tones: temper.st.tones, surges: temper.st.surges, debt: office.debt, stolen: office.stolen, kicks: g.kicks }));
    } catch (e) { /* sem armazenamento: joga sem salvar */ }
  }
  function load() {
    try { const d = JSON.parse(localStorage.getItem(SAVE)); return d && d.v === 1 && ROOMS[d.room] && d.room <= DORIS ? d : null; } catch (e) { return null; }
  }
  function restore(d) {
    const r = d.room;
    DOORS.slice(0, r).forEach((s) => { s.open = true; s.on = false; s.mesh.visible = false; });
    Object.assign(done, d.done); Object.assign(g.how, d.how);
    d.said.forEach((k) => { g.said[k] = true; });
    d.letters.forEach((id) => g.letters.add(id));
    level.letters.forEach((l) => { if (g.letters.has(l.data.id)) { l.got = true; l.mesh.visible = false; } });
    g.bostal = d.bostal; g.solution = d.solution; g.kicks = d.kicks;
    temper.st.value = Math.min(60, d.temper); temper.st.surges = d.surges; Object.assign(temper.st.tones, d.tones);
    g.signed = r > 1; g.gun = r > 1; g.petition = r > 5; g.queueDone = r > 5;
    if (g.gun) { level.gun.visible = false; handGun.visible = true; $('cross').classList.remove('nogun'); }
    if (done.milk) { const m = level.items.find((i) => i.id === 'milk'); m.gone = true; m.mesh.visible = false; }
    if (g.queueDone) level.queue.forEach((q) => { q.solid.on = false; q.mesh.visible = false; });
    office.restore(d.debt, d.stolen);
    g.room = g.maxRoom = r; g.wake = 0; g.time = d.time || 0;
    if (ROOMS[r].cat) level.cat.position.set(...ROOMS[r].cat);
    toSpawn();
    if (level.chapter.some((R) => R.index === r)) chapter.enter(r, true);
    drawTasks();
  }

  cine = Cine.create({ scene, level, player, g, ROOMS });

  // ---------- mochila: a folha de afazeres ----------
  function bag(open) {
    if (open ? g.mode !== 'play' || cine.active : g.mode !== 'bag') return;
    g.mode = open ? 'bag' : 'play';
    for (const k in keys) keys[k] = false;
    Sfx.pauseVoice(open);
    if (open) {
      drawTasks();
      const pocket = [g.gun && 'Arma de Portais (com fita isolante)', g.held && `Carregando: ${g.held.name}`, `Cartas extraviadas: ${g.letters.size} de ${Story.letters.length}`].filter(Boolean);
      $('pocket').replaceChildren(...pocket.map((t) => { const e = document.createElement('li'); e.textContent = t; return e; }));
      document.exitPointerLock?.();
    } else lock();
    $('bag').hidden = !open;
    $('toast').hidden = true;
  }

  // ---------- laço principal ----------
  function update(dt) {
    g.time += dt;
    if (cine.active) {
      // Durante a conversa o mundo espera: ninguém anda, cai, atira ou perde tempo.
      temper.update(dt, { noise: trials.noise() });
      animateDoors(dt);
      updateRooms(dt);
    } else {
      updatePlayer(dt);
      updateItems(dt);
      updateNpc(dt);
      updateStory(dt);
    }
    updateSpeech(dt);
    const lines = speech.cur ? [speech.cur, ...speech.queue] : speech.queue;
    cine.update(dt, { speaking: speech.cur?.who, lines, asking: temper.talking, hold: g.wake > 0 || leg.active });
    for (let i = g.parts.length - 1; i >= 0; i--) {
      const q = g.parts[i];
      q.life -= dt; q.v.y -= 9 * dt; q.m.position.addScaledVector(q.v, dt);
      if (q.life <= 0) { scene.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); g.parts.splice(i, 1); }
    }
    const t = g.mode === 'play' && !cine.active && target();
    $('prompt').textContent = t ? `${document.body.classList.contains('touch') ? 'Usar' : '[E]'}: ${t.text}` : g.breathing ? temper.breathText() : g.ticket > 0 ? `Senha B-4012 · aguarde ${Math.ceil(g.ticket)} s` : '';
    $('dot-a').classList.toggle('on', portals.list[0].active);
    $('dot-b').classList.toggle('on', portals.list[1].active);
  }

  function draw(dt) {
    camera.position.copy(eye());
    camera.rotation.set(g.pitch + leg.lean, g.yaw, 0);
    if (g.wake > 0) {
      // Levantando do colchão.
      const k = Math.min(1, Math.max(0, (g.wake - 0.2) / 2.2)), e = k * k * (3 - 2 * k);
      camera.position.lerp(new T.Vector3(-3.1, 0.55, 6.1), e);
      camera.rotation.z = e * 1.1; camera.rotation.x += e * 0.25;
    }
    if (g.shake > 0) {
      g.shake = Math.max(0, g.shake - dt);
      camera.position.x += (Math.random() - 0.5) * g.shake * 0.4;
      camera.position.y += (Math.random() - 0.5) * g.shake * 0.4;
    }
    g.fovKick *= Math.exp(-7 * dt);
    const fov = cine.active ? cine.fov : 75 + g.fovKick;
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
    handGun.position.z += (-0.45 - handGun.position.z) * Math.min(1, dt * 12);
    portals.renderViews(camera, g.time, dt);
    renderer.render(scene, camera);
    if (leg.active || (handGun.visible && !cine.active)) {
      if (legCam.aspect !== camera.aspect) { legCam.aspect = camera.aspect; legCam.updateProjectionMatrix(); }
      renderer.autoClear = false;
      renderer.clearDepth();
      const held = handGun.visible;
      if (cine.active) handGun.visible = false;
      renderer.render(leg.scene, legCam);
      handGun.visible = held;
      renderer.autoClear = true;
    }
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (g.mode === 'play') {
      for (let i = 0; i < 2; i++) update(dt / 2);
    }
    draw(dt);
    requestAnimationFrame(frame);
  }

  // ---------- entrada ----------
  const isTouch = matchMedia('(pointer: coarse)').matches;
  function lock() {
    if (isTouch || !canvas.requestPointerLock) return;
    try { canvas.requestPointerLock()?.catch?.(() => {}); } catch (e) { /* segue com arrastar para olhar */ }
  }
  function turn(dx, dy, s) {
    if (cine.active) return;
    g.yaw -= dx * s;
    g.pitch = Math.max(-1.5, Math.min(1.5, g.pitch - dy * s));
  }
  function use() { if (g.mode === 'play' && !cine.active) target()?.run(); }
  function pause(on) {
    if (g.mode === 'start' || g.mode === 'end') return;
    g.mode = on ? 'pause' : 'play';
    $('pause').hidden = !on;
    for (const k in keys) keys[k] = false;
    Sfx.pauseVoice(on);
    if (on) document.exitPointerLock?.(); else lock();
  }

  let drag = null, wasLocked = false;
  canvas.addEventListener('pointerdown', (e) => {
    if (g.mode !== 'play') return;
    if (e.pointerType === 'mouse') {
      const locked = document.pointerLockElement === canvas;
      if (e.button === 2) shoot(1);
      else if (locked) shoot(0);
      else { lock(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; }
    } else {
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 99 };
    }
  });
  addEventListener('pointermove', (e) => {
    if (g.mode !== 'play') return;
    if (document.pointerLockElement === canvas) { turn(e.movementX, e.movementY, 0.0023); return; }
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    turn(dx, dy, 0.005);
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.type === 'pointerup' && drag.moved < 6 && document.pointerLockElement !== canvas) shoot(0);
    drag = null;
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === canvas;
    if (!locked && wasLocked && g.mode === 'play') pause(true);
    wasLocked = locked;
  });
  addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault(); bag(g.mode !== 'bag'); return; }
    if (g.mode === 'bag') { if (e.code === 'Escape') bag(false); return; }
    if (g.mode === 'read') { if (e.code === 'Escape') closePaper(); return; }
    if (e.code === 'Escape') pause(g.mode === 'play');
    if (g.mode !== 'play') return;
    if (e.code === 'KeyE') use();
    if (e.code === 'KeyV') freeKick();
    if (/^(Digit|Numpad)[123]$/.test(e.code)) temper.choose(+e.code.slice(-1) - 1);
    if (e.code === 'KeyQ') shoot(0);
    if (e.code === 'KeyF') shoot(1);
    if (e.code === 'KeyR') portals.clear();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  const stickEl = $('stick'), knob = stickEl.firstElementChild;
  let stickId = null;
  function moveStick(e) {
    const r = stickEl.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / 50, y = (e.clientY - r.top - r.height / 2) / 50;
    const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l;
    stick.x = x; stick.y = y;
    knob.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
  }
  stickEl.addEventListener('pointerdown', (e) => { stickId = e.pointerId; stickEl.setPointerCapture(e.pointerId); moveStick(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stickId) moveStick(e); });
  const releaseStick = () => { stickId = null; stick.x = stick.y = 0; knob.style.transform = ''; };
  stickEl.addEventListener('pointerup', releaseStick);
  stickEl.addEventListener('pointercancel', releaseStick);
  const padUp = () => { keys.KeyC = false; };
  $('touch').querySelector('[data-pad=breathe]').addEventListener('pointerup', padUp);
  $('touch').querySelector('[data-pad=breathe]').addEventListener('pointercancel', padUp);
  const pads = { kick: freeKick, breathe: () => { keys.KeyC = true; }, blue: () => shoot(0), orange: () => shoot(1), use, jump: () => { keys.Space = true; setTimeout(() => { keys.Space = false; }, 120); } };
  document.querySelectorAll('[data-pad]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); pads[b.dataset.pad](); }));

  document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
    b.blur();
    const act = b.dataset.act;
    if (act === 'pause') pause(true);
    if (act === 'bag') bag(true);
    if (act === 'mute') { Sfx.setMuted(!Sfx.state.muted); $('btn-mute').textContent = `Som: ${Sfx.state.muted ? 'não' : 'sim'}`; }
    if (act === 'voice') { Sfx.state.voice = !Sfx.state.voice; window.speechSynthesis?.cancel(); $('btn-voice').textContent = `Voz: ${Sfx.state.voice ? 'sim' : 'não'}`; }
  }));

  function begin() {
    Sfx.init();
    g.mode = 'play';
    $('start').hidden = true; $('hud').hidden = false;
    if (isTouch) { document.body.classList.add('touch'); $('touch').hidden = false; }
    lock();
  }
  const saved = load();
  if (saved) { $('btn-continue').hidden = false; $('btn-start').textContent = 'Recomeçar do zero'; }
  $('btn-continue').addEventListener('click', () => {
    $('btn-continue').blur(); begin(); restore(saved);
    say('Você cochilou no expediente. Vou fingir que não vi e descontar mesmo assim.');
  });
  $('btn-start').addEventListener('click', () => {
    $('btn-start').blur(); begin();
    Sfx.play.gear();
    g.wake = 4; $('lids').hidden = false; setTimeout(() => { $('lids').hidden = true; }, 4200);
    say('Bom dia, Valdir. Você esteve suspenso por [NÚMERO INVÁLIDO] dias.');
    say('Sua esposa mandou mensagem. Ela não disse "oi", só mandou um boleto e bloqueou o número.');
    say('Eu só vim entregar uma carta.', 'VALDIR');
    say('E não entregou. Por isso está aqui. A porta emperrou. O procedimento oficial é chutar três vezes.');
  });
  $('term-text').addEventListener('scroll', checkRead);
  setInterval(() => { if (g.mode === 'read') checkRead(); }, 500);
  $('btn-sign').addEventListener('click', () => { closeTerm(); signPaper(); });
  $('btn-term-close').addEventListener('click', () => { $('btn-term-close').blur(); closeTerm(); });
  $('btn-resume').addEventListener('click', () => { $('btn-resume').blur(); pause(false); });
  $('btn-letter').addEventListener('click', closePaper);
  $('btn-bag-close').addEventListener('click', () => { $('btn-bag-close').blur(); bag(false); });
  const wipe = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* sem armazenamento */ } location.reload(); };
  $('btn-restart').addEventListener('click', wipe);
  $('btn-again').addEventListener('click', wipe);
  $('btn-checkpoint').addEventListener('click', () => {
    $('btn-checkpoint').blur();
    toSpawn(); portals.clear();
    for (const it of level.items) if (!it.gone && !it.held && it.id !== 'milk' && (it.clue || !g.solution)) respawn(it);
    pause(false);
  });

  $('cross').classList.add('nogun');
  drawTasks();
  requestAnimationFrame(frame);

  // Ganchos usados pelo teste automatizado.
  window.__bostal = { get cine() { return cine; }, bag, speech, temper, trials, chapter, ROOMS, freeKick, closePaper, restore, save, office, g, player, level, portals, shoot, use, update, draw, keys, target };
})();
