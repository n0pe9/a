// A cada quadro: contribuinte, objetos, jogador, portas, roteiro e o fim do expediente.
(() => {
  const { $, scene, level, portals, leg, player, keys, stick, g, done, SAVE, say, once, quiet, speech, bostal, drawTasks, fadeMeter,
    burst, flash, shake, setDoor, eye, look, stepBody, temper, trials, chapter, office, respawn, rant, clearQueue } = Game;
  const toSpawn = () => Game.toSpawn(), updateRooms = (dt) => Game.updateRooms(dt);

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
    fadeMeter();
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

  Object.assign(Game, { updateNpc, updateItems, updatePlayer, animateDoors, updateStory });
})();
