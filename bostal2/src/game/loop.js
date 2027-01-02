// Telas das salas, mochila, laço principal e desenho.
(() => {
  const { T, $, renderer, scene, camera, level, portals, handGun, leg, legCam, player, keys, g, speech, updateSpeech, drawTasks, eye,
    temper, trials, chapter, office, target, shoot, freeKick, closePaper, ROOMS, updateRooms, save, restore,
    updateNpc, updateItems, updatePlayer, animateDoors, updateStory } = Game;
  const lock = () => Game.lock(), use = () => Game.use();

  const cine = Game.cine = Cine.create({ scene, level, player, g, ROOMS });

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

  $('cross').classList.add('nogun');
  drawTasks();
  requestAnimationFrame(frame);

  // Ganchos usados pelo teste automatizado.
  window.__bostal = { cine, bag, speech, temper, trials, chapter, ROOMS, freeKick, closePaper, restore, save, office, g, player, level, portals, shoot, use, update, draw, keys, target };

  Object.assign(Game, { bag, update, draw });
})();
