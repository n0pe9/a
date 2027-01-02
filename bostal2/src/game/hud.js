// HUD e efeitos: folha de afazeres, avisos, cartões, partículas, clarão, tremor e portas.
(() => {
  const { T, $, scene, g, TASKS, done } = Game;

  function drawTasks() {
    const goals = Game.chapter.goals();
    if (goals) $('tasks').innerHTML = goals.map((t) => `<li>${t}</li>`).join('');
    else $('tasks').innerHTML = TASKS.filter(([k]) => k !== 'stamps' || g.petition).map(([k, t]) => `<li class="${done[k] ? 'done' : ''}">[${done[k] ? 'x' : ' '}] ${t}</li>`).join('');
    const sheet = $('tasks').textContent.replace(/[0-9]+/g, '');
    if (sheet !== g.sheet && g.sheet !== undefined && g.mode === 'play') toast();
    g.sheet = sheet;
    const panic = g.bostal >= 4;
    $('mood').textContent = `Conduta Bostal: ${g.bostal} · IA em modo ${panic ? 'DESESPERO DE RH' : 'cortesia corporativa'}${Game.office.debt ? ` · Dívida: R$ ${Game.office.debt},00` : ''} · Cartas: ${g.letters.size}/${Story.letters.length}`;
  }

  let toastTimer = 0;
  function toast() {
    $('toast').textContent = document.body.classList.contains('touch') ? '📄 Afazeres atualizados (Mochila)' : '📄 Afazeres atualizados (Tab)';
    $('toast').hidden = false; clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3500);
  }

  function card(sub, title) {
    const el = $('card').cloneNode(true); // recria o elemento para repetir a animação
    $('card').replaceWith(el); $('card-sub').textContent = sub; $('card-title').textContent = title; el.hidden = false;
  }
  let meterOff = 0;
  function meter(name, v) { $('meter').hidden = v <= 0.01; $('meter-name').textContent = name; $('meter-fill').style.width = `${v * 100}%`; meterOff = g.time + 0.2; }
  // O medidor some sozinho quando a fase para de atualizá-lo.
  function fadeMeter() { if (g.time > meterOff) $('meter').hidden = true; }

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

  Object.assign(Game, { drawTasks, card, meter, fadeMeter, burst, flash, shake, setDoor });
})();
