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
  const handGun = Level.makeGun();
  handGun.position.set(0.22, -0.18, -0.45);
  handGun.scale.setScalar(0.55);
  handGun.visible = false;
  handGun.traverse((o) => { if (o.material) { o.material.depthTest = false; o.renderOrder = 10; } });
  camera.add(handGun);

  const leg = Kick.create();
  const legCam = new T.PerspectiveCamera(75, 1, 0.05, 10);

  const player = { pos: new T.Vector3(0, 0, 6), vel: new T.Vector3(), hw: 0.3, h: 1.7, ground: true };
  const keys = {};
  const stick = { x: 0, y: 0 };
  const g = {
    mode: 'start', time: 0, yaw: 0, pitch: 0, held: null, gun: false, signed: false, kicks: 0,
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
    $('tasks').innerHTML = TASKS.filter(([k]) => k !== 'stamps' || g.petition).map(([k, t]) => `<li class="${done[k] ? 'done' : ''}">[${done[k] ? 'x' : ' '}] ${t}</li>`).join('');
    const panic = g.bostal >= 4;
    $('mood').textContent = `Conduta Bostal: ${g.bostal} · IA em modo ${panic ? 'DESESPERO DE RH' : 'cortesia corporativa'}${office.debt ? ` · Dívida: R$ ${office.debt},00` : ''}`;
  }

  // ---------- narrador ----------
  const speech = { queue: [], left: 0 };
  function say(text, who = 'IA', opts = {}) {
    if (opts.now) { speech.queue.length = 0; speech.left = 0; }
    speech.queue.push({ text, who, opts });
  }
  function once(id, text, who, opts) { if (!g.said[id]) { g.said[id] = true; say(text, who, opts); } }
  function updateSpeech(dt) {
    speech.left -= dt;
    if (speech.left > 0) return;
    const next = speech.queue.shift();
    if (!next) { $('sub').textContent = ''; return; }
    const span = document.createElement('span'), name = document.createElement('em');
    name.textContent = next.who + ': ';
    span.append(name, next.text);
    $('sub').replaceChildren(span);
    speech.left = 1.6 + next.text.length * 0.062;
    if (next.who === 'IA') Sfx.speak(next.text, { panic: g.bostal >= 4, whisper: next.opts.whisper });
  }

  function bostal(points = 1) {
    const before = g.bostal;
    g.bostal += points;
    if (before < 4 && g.bostal >= 4) say('Atenção: o RH foi acionado. Eu NÃO sou pago para isso. Aliás, eu não sou pago.', 'IA', { now: true });
    drawTasks();
  }

  const office = Office.create({ scene, level, portals, player, g, say, once, bostal, burst, flash, done,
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
    return s.on && b.pos.x + b.hw > s.min.x && b.pos.x - b.hw < s.max.x && b.pos.y + b.h > s.min.y && b.pos.y < s.max.y && b.pos.z + b.hw > s.min.z && b.pos.z - b.hw < s.max.z;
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
    if (g.mode !== 'play' || !g.gun) return;
    if (g.held) { say('Uma mão na caixa, outra no gatilho. O RH chama isso de acúmulo de função.', 'IA', { now: true }); drop(); return; }
    const dir = look();
    const hit = Portals.raycast(level.solids, eye(), dir, { passGlass: true });
    const pos = hit && Portals.fit(level.solids, hit);
    handGun.position.z = -0.38;
    handGun.tip.material.color.setHex(i ? 0xff8a1e : 0x27a7ff);
    if (!pos || !portals.place(i, pos, hit.normal, dir, hit.solid)) {
      Sfx.play.fail();
      if (hit) burst(hit.point, 0x777777, 6);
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
    if (g.held) return { text: `soltar ${g.held.name}`, run: drop };
    if (counter) return counter;
    if (!level.cellDoor.open && near({ x: 0, y: 0, z: 0 })) return { text: `chutar a porta emperrada (${g.kicks}/3)`, run: kick };
    if (!g.signed && near(level.consent)) return { text: 'ver o termo', run: openTerm };
    if (!g.gun && near(level.gun.position)) return { text: 'pegar a Arma de Portais', run: takeGun };
    for (const it of level.items) {
      if (!it.gone && near(it.pos, 1.7) && Math.abs(p.y - it.pos.y) < 1.2) return { text: it.id === 'milk' ? 'pegar o leite' : `carregar ${it.name}`, run: () => pick(it) };
    }
    if (near(level.npc.position, 1.8) && !g.loop) return { text: 'ouvir reclamação', run: rant };
    if (g.ticket < 0 && !g.queueDone && near(level.ticket)) return { text: 'retirar senha', run: takeTicket };
    if (!g.petition && near({ x: -1.9, y: 0, z: -41 })) return { text: 'entregar o abaixo-assinado', run: deliver };
    if (near(level.dog.position)) return { text: 'fazer carinho no cachorro', run: () => { Sfx.play.bark(); say('Au. (Tradução: o aluguel também subiu para mim.)', 'CACHORRO', { now: true }); } };
    return null;
  }

  function kick() {
    if (leg.start(kickHit)) Sfx.play.swoosh();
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
    say('Porta aberta. O valor será descontado do seu salário.', 'IA', { now: true });
    say('A Aperture... perdão, a Bostal Corp preza pela ciência. E pela fila do banco.');
    say('Se usar a arma de portais para encurtar o caminho até o caixa, o sistema vai considerar isso "conduta antissocial". Por favor, não faça isso.');
  }

  function openTerm() {
    g.mode = 'read';
    g.readTime = performance.now();
    for (const k in keys) keys[k] = false;
    window.speechSynthesis?.cancel();
    document.exitPointerLock?.();
    $('term').hidden = false;
    $('term-text').scrollTop = 0;
    $('term-text').focus();
  }
  function closeTerm() {
    $('term').hidden = true;
    g.mode = 'play';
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

  function rant() {
    const lines = [
      'Vinte e sete por cento! Em cima de um salário que eu nem recebi!',
      'Eu declarei o cubo como dependente. Caí na malha fina.',
      'Tem imposto sobre portal agora. Na entrada E na saída.',
    ];
    g.rants = (g.rants || 0) + 1;
    say(lines[(g.rants - 1) % lines.length], 'CONTRIBUINTE', { now: true });
  }

  function takeTicket() {
    g.ticket = 20; Sfx.play.ok();
    say('Senha B-4012. Estão atendendo a B-003. Fique parado e seja um bom cidadão.', 'IA', { now: true });
  }
  function clearQueue() {
    g.queueDone = true;
    for (const q of level.queue) { q.solid.on = false; q.mesh.visible = false; burst(q.mesh.position.clone().setY(1), 0x888888, 8); }
    Sfx.play.ok();
    say('O sistema caiu. Todos foram embora. Parabéns, você venceu a fila do único jeito possível: por desistência alheia.', 'IA', { now: true });
  }
  function deliver() {
    if (!g.queueDone && player.pos.z > -37) return;
    g.petition = true; done.petition = true; drawTasks(); Sfx.play.ok();
    level.eye.material.color.setHex(0xff3030);
    say('Abaixo-assinado recebido. Arquivado com carinho no incinerador.', 'NÚCLEO', { now: true });
    say('Recusado: faltam três carimbos. Dirija-se à Repartição Pública. Ela fecha em cinco minutos desde 1988.', 'NÚCLEO');
    drawTasks();
    setDoor(level.exitDoor, true);
  }

  // ---------- roteiro por quadro ----------
  function updateNpc(dt) {
    const npc = level.npc, [a, b] = portals.list;
    if (!g.loop) {
      npc.rotation.y = Math.atan2(player.pos.x - npc.position.x, player.pos.z - npc.position.z);
      g.grumble = (g.grumble || 3) - dt;
      if (player.pos.z < -10 && player.pos.z > -30 && g.grumble <= 0 && !speech.queue.length && speech.left <= 0) { rant(); g.grumble = 14; }
      if (!a.active || !b.active) return;
      for (const [floor, exit] of [[a, b], [b, a]]) {
        if (floor.normal.y > 0.5 && Math.hypot(floor.pos.x - npc.position.x, floor.pos.z - npc.position.z) < 0.9) {
          g.loop = { floor, exit, t: 0, home: npc.position.clone() };
          bostal();
          say('AAAAAAAAH! ISSO É TRIBUTÁVEEEEL?!', 'CONTRIBUINTE', { now: true });
          say('Excelente momentum. A física continua funcionando, ao contrário da sua vida.');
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
      if (it.gone) continue;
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
      if (it.pos.y < -5) respawn(it);
      const inc = level.incinerator;
      if (Math.abs(it.pos.x - inc.x) < 1 && Math.abs(it.pos.z - inc.z) < 1 && it.pos.y < 0.15) {
        Sfx.play.burn(); shake(0.2); flash('#ff6a00', 0.4); burst(it.pos, 0xff7a18, 40); bostal(2);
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
      g.solution = weight;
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
    const speed = (keys.ShiftLeft || keys.ShiftRight ? 6 : 4) * (g.slow > 0 ? 0.55 : 1);
    const wx = (-Math.sin(g.yaw) * fwd + Math.cos(g.yaw) * side) / len * speed;
    const wz = (-Math.cos(g.yaw) * fwd - Math.sin(g.yaw) * side) / len * speed;
    const moving = fwd || side;
    // No ar, sem comando, o impulso do portal é preservado.
    const k = player.ground ? 14 : moving ? 2.5 : 0;
    const a = 1 - Math.exp(-k * dt);
    player.vel.x += (wx - player.vel.x) * a;
    player.vel.z += (wz - player.vel.z) * a;
    if (keys.Space && player.ground) player.vel.y = 5.6;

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
    if (player.pos.y < -5) { player.pos.set(0, 0, 6); player.vel.set(0, 0, 0); }

    g.idle = moving || g.held ? 0 : g.idle + dt;
    if (g.idle > 14 && speech.left <= 0 && g.ticket < 0) {
      const lines = ['Você está encarando a parede. Ela também está desconfortável.', 'Esse silêncio está sendo cobrado como hora extra. Não para você.', 'Tudo bem ficar parado. É exatamente o que o seu chefe faz.'];
      say(lines[(g.idles = (g.idles || 0) + 1) % lines.length]);
      g.idle = 0;
    }
  }

  function updateStory(dt) {
    const p = player.pos;
    leg.update(dt);
    office.update(dt);
    if (leg.active) {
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
    for (const d of g.doors) {
      const goal = (d.open ? 4.4 : 1.5);
      d.mesh.position.y += (goal - d.mesh.position.y) * Math.min(1, dt * 5);
      d.mesh.visible = d.mesh.position.y < 4.2;
    }
    if (p.z < -11) once('test', 'Teste 01. Coloque o Cubo de Companhia no botão. Ele está na contenção, lá em cima. Use as paredes brancas.');
    if (p.z < -31) once('queue', 'O guichê. Há uma fila. A arma de portais NÃO é um crachá preferencial.');
    if (p.z < -38 && !g.queueDone && !g.said.cut) { g.said.cut = true; bostal(3); say('Você furou a fila com um buraco no espaço-tempo. Isso é CONDUTA ANTISSOCIAL. Vai constar.', 'IA', { now: true }); }
    if (g.ticket > 0) {
      g.ticket -= dt;
      if (p.z < -37) g.ticket = -1;
      else if (g.ticket <= 0) { g.ticket = -1; clearQueue(); }
    }
    level.core.lookAt(p.x, 1.6, p.z);
    for (const f of level.flames) { f.scale.y = 0.8 + Math.random() * 0.5; f.position.y = 0.55 * f.scale.y; }
    level.dog.lookAt(p.x, 0, p.z);
    if (!g.outside && p.z < -68.6) {
      g.outside = true; flash('#27a7ff', 1); Sfx.play.warp(); portals.clear(); scene.background.setHex(0x3a0f08);
      say('Bem-vindo ao mundo exterior. Continua em chamas, como você deixou.', 'IA', { now: true });
    }
    if (g.outside) {
      g.bark = (g.bark || 1) - dt;
      if (g.bark <= 0) { Sfx.play.bark(); g.bark = 2 + Math.random() * 2; }
      if (Math.random() < 0.15) Sfx.play.crackle();
      if (p.z < -83.5) finish();
    }
  }

  function finish() {
    g.mode = 'end';
    document.exitPointerLock?.();
    const how = g.solution === 'cube' ? 'o jeito certo (que chato)' : 'o jeito Bostal (extintor)';
    const queue = g.queueDone ? 'esperou a fila' : 'furou a fila';
    $('end-text').textContent = `TESTE CONCLUÍDO (NÃO). Você resolveu o teste d${how}, ${queue}, ${done.milk ? 'pegou o leite' : 'esqueceu o leite'}, ${done.cube ? 'poupou o cubo' : 'incendiou o cubo'}, carimbou ${office.stolen ? 'por conta própria' : 'pelas vias oficiais'} e saiu devendo R$ ${office.debt},00. Conduta Bostal: ${g.bostal}.`;
    $('end').hidden = false; $('hud').hidden = true;
    speech.queue.length = 0;
    const whisper = 'Lembre-se: o bolo é mentira. O vale-refeição também.';
    $('end-text').append(document.createElement('br'), document.createElement('br'), whisper);
    setTimeout(() => Sfx.speak(whisper, { whisper: true }), 900);
    g.logo = setInterval(() => $('logo').classList.toggle('alt'), 900);
  }

  // ---------- laço principal ----------
  function update(dt) {
    g.time += dt;
    updatePlayer(dt);
    updateItems(dt);
    updateNpc(dt);
    updateStory(dt);
    updateSpeech(dt);
    for (let i = g.parts.length - 1; i >= 0; i--) {
      const q = g.parts[i];
      q.life -= dt; q.v.y -= 9 * dt; q.m.position.addScaledVector(q.v, dt);
      if (q.life <= 0) { scene.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); g.parts.splice(i, 1); }
    }
    const t = g.mode === 'play' && target();
    $('prompt').textContent = t ? `${document.body.classList.contains('touch') ? 'Usar' : '[E]'}: ${t.text}` : g.ticket > 0 ? `Senha B-4012 · aguarde ${Math.ceil(g.ticket)} s` : '';
    $('dot-a').classList.toggle('on', portals.list[0].active);
    $('dot-b').classList.toggle('on', portals.list[1].active);
  }

  function draw(dt) {
    camera.position.copy(eye());
    camera.rotation.set(g.pitch + leg.lean, g.yaw, 0);
    if (g.shake > 0) {
      g.shake = Math.max(0, g.shake - dt);
      camera.position.x += (Math.random() - 0.5) * g.shake * 0.4;
      camera.position.y += (Math.random() - 0.5) * g.shake * 0.4;
    }
    g.fovKick *= Math.exp(-7 * dt);
    const fov = 75 + g.fovKick;
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
    handGun.position.z += (-0.45 - handGun.position.z) * Math.min(1, dt * 12);
    const gunShown = handGun.visible;
    handGun.visible = false;
    portals.renderViews(camera, g.time, dt);
    handGun.visible = gunShown;
    renderer.render(scene, camera);
    if (leg.active) {
      if (legCam.aspect !== camera.aspect) { legCam.aspect = camera.aspect; legCam.updateProjectionMatrix(); }
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(leg.scene, legCam);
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
    g.yaw -= dx * s;
    g.pitch = Math.max(-1.5, Math.min(1.5, g.pitch - dy * s));
  }
  function use() { if (g.mode === 'play') target()?.run(); }
  function pause(on) {
    if (g.mode === 'start' || g.mode === 'end') return;
    g.mode = on ? 'pause' : 'play';
    $('pause').hidden = !on;
    for (const k in keys) keys[k] = false;
    if (on) { window.speechSynthesis?.cancel(); document.exitPointerLock?.(); } else lock();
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
    if (g.mode === 'read') { if (e.code === 'Escape') closeTerm(); return; }
    if (e.code === 'Escape') pause(g.mode === 'play');
    if (g.mode !== 'play') return;
    if (e.code === 'KeyE') use();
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
  const pads = { blue: () => shoot(0), orange: () => shoot(1), use, jump: () => { keys.Space = true; setTimeout(() => { keys.Space = false; }, 120); } };
  document.querySelectorAll('[data-pad]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); pads[b.dataset.pad](); }));

  document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
    b.blur();
    const act = b.dataset.act;
    if (act === 'pause') pause(true);
    if (act === 'mute') { Sfx.setMuted(!Sfx.state.muted); $('btn-mute').textContent = `Som: ${Sfx.state.muted ? 'não' : 'sim'}`; }
    if (act === 'voice') { Sfx.state.voice = !Sfx.state.voice; window.speechSynthesis?.cancel(); $('btn-voice').textContent = `Voz: ${Sfx.state.voice ? 'sim' : 'não'}`; }
  }));

  $('btn-start').addEventListener('click', () => {
    $('btn-start').blur();
    Sfx.init(); Sfx.play.gear();
    g.mode = 'play';
    $('start').hidden = true; $('hud').hidden = false;
    if (isTouch) { document.body.classList.add('touch'); $('touch').hidden = false; }
    lock();
    flash('#000', 1);
    say('Bom dia. Você esteve suspenso por [NÚMERO INVÁLIDO] dias.');
    say('Sua esposa mandou mensagem. Ela não disse "oi", só mandou um boleto e bloqueou o número.');
    say('A porta emperrou. O procedimento oficial é chutar três vezes.');
  });
  $('term-text').addEventListener('scroll', checkRead);
  setInterval(() => { if (g.mode === 'read') checkRead(); }, 500);
  $('btn-sign').addEventListener('click', () => { closeTerm(); signPaper(); });
  $('btn-term-close').addEventListener('click', () => { $('btn-term-close').blur(); closeTerm(); });
  $('btn-resume').addEventListener('click', () => { $('btn-resume').blur(); pause(false); });
  $('btn-restart').addEventListener('click', () => location.reload());
  $('btn-again').addEventListener('click', () => location.reload());

  $('cross').classList.add('nogun');
  drawTasks();
  requestAnimationFrame(frame);

  // Ganchos usados pelo teste automatizado.
  window.__bostal = { office, g, player, level, portals, shoot, use, update, draw, keys, target };
})();
