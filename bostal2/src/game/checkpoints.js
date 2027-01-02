// Salas: gato, luzes, ponto de retorno e salvamento.
(() => {
  const { T, $, scene, level, portals, handGun, player, g, done, SAVE, say, once, drawTasks, temper, chapter, office, respawn } = Game;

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

  Object.assign(Game, { ROOMS, toSpawn, updateRooms, save, load, restore });
})();
