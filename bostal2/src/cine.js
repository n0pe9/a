// Conversas em modo cinema: a tela holográfica da IA em cada sala, as tarjas pretas e a câmera.
const Cine = (() => {
  const T = THREE;
  const W = 2.4, H = 1.8; // tamanho da tela no mundo

  // Girafa de óculos e cartola, desenhada pixel a pixel numa grade de 48 x 36.
  function paint(ctx, mode, mouth, blink) {
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    ctx.clearRect(0, 0, 48, 36);
    r(0, 0, 48, 36, mode === 'off' ? '#07141d' : '#0b3550');
    if (mode === 'off') { for (let y = 1; y < 36; y += 3) r(0, y, 48, 1, '#0b2230'); r(22, 17, 4, 2, '#1f6f8f'); return; }
    const Y = '#f2c14e', D = '#a8642a', M = '#f6dfa6', K = '#14100c';
    // pescoço com manchas
    r(19, 24, 10, 12, Y); r(20, 26, 3, 3, D); r(25, 29, 3, 4, D); r(20, 33, 4, 3, D); r(27, 24, 2, 2, D);
    // cabeça, orelhas e chifrinhos
    r(16, 12, 16, 12, Y); r(12, 13, 4, 3, Y); r(13, 14, 2, 1, D); r(32, 13, 4, 3, Y); r(33, 14, 2, 1, D);
    r(18, 9, 2, 3, D); r(28, 9, 2, 3, D);
    r(17, 13, 2, 2, D); r(29, 20, 2, 3, D); r(23, 12, 3, 2, D);
    // focinho e boca
    r(18, 20, 12, 7, M); r(20, 21, 1, 2, D); r(27, 21, 1, 2, D);
    if (mouth) { r(21, 24, 6, 2, K); r(22, 25, 4, 1, '#d4606a'); } else r(21, 24, 6, 1, K);
    // óculos redondos
    for (const x of [17, 25]) { r(x, 15, 6, 1, K); r(x, 19, 6, 1, K); r(x, 15, 1, 5, K); r(x + 5, 15, 1, 5, K); r(x + 1, 16, 4, 3, '#cfefff'); r(x + 2, blink ? 18 : 17, 2, blink ? 1 : 2, K); r(x + 1, 16, 1, 1, '#fff'); }
    r(23, 16, 2, 1, K);
    // cartola
    r(18, 1, 12, 9, '#17131c'); r(15, 10, 18, 2, '#17131c'); r(18, 7, 12, 2, '#c0262c'); r(20, 2, 1, 5, '#4a4356');
    // linhas do holograma
    for (let y = 0; y < 36; y += 2) r(0, y, 48, 1, 'rgba(120,230,255,.13)');
  }

  function create({ scene, level, player, g, ROOMS }) {
    const $ = (id) => document.getElementById(id);
    const canvas = document.createElement('canvas'); canvas.width = 48; canvas.height = 36;
    const offCanvas = document.createElement('canvas'); offCanvas.width = 48; offCanvas.height = 36;
    const tex = (c) => { const t = new T.CanvasTexture(c); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; return t; };
    const liveTex = tex(canvas), offTex = tex(offCanvas), ctx = canvas.getContext('2d');
    paint(offCanvas.getContext('2d'), 'off');
    paint(ctx, 'on');

    function makeScreen() {
      const grp = new T.Group();
      const frame = new T.Mesh(new T.PlaneGeometry(W + 0.16, H + 0.16), new T.MeshBasicMaterial({ color: 0x2aa8d8 }));
      const face = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: offTex }));
      face.position.z = 0.006; grp.add(frame, face); scene.add(grp);
      return { group: grp, face, pos: grp.position };
    }

    const ray = (from, to) => {
      const d = to.clone().sub(from), len = d.length();
      const hit = Portals.raycast(level.solids, from, d.normalize(), { passGlass: true });
      return !hit || hit.dist > len - 0.25;
    };
    // A tela só vale se a parte de baixo e a de cima também aparecem.
    const whole = (from, pos) => [-0.7, 0, 0.6].every((dy) => ray(from, new T.Vector3(pos.x, pos.y + dy, pos.z)));
    // Procura um trecho liso de parede lateral que caiba a tela.
    function wallSpot(z, from) {
      let best = null;
      for (const y of [3.4, 4.4, 2.6]) for (const dz of [0, -2, 2, -4, 4]) for (const side of [-1, 1]) {
        const dir = new T.Vector3(side, 0, 0), at = z + dz;
        const dist = (oy, oz) => { const h = Portals.raycast(level.solids, new T.Vector3(0, y + oy, at + oz), dir); return h && !h.solid.glass ? h.dist : null; };
        const d = [[0, 0], [H / 2, W / 2], [H / 2, -W / 2], [-H / 2, W / 2], [-H / 2, -W / 2]].map(([a, b]) => dist(a, b));
        if (d.some((v) => v === null || Math.abs(v - d[0]) > 0.02) || d[0] < 2.5) continue;
        const pos = new T.Vector3(side * (d[0] - 0.08), y, at);
        const seen = from.filter((p) => whole(p, pos)).length;
        if (!best || seen > best.seen) best = { pos, side, seen };
        if (seen === from.length) return best;
      }
      return best;
    }

    // Uma tela por sala; o labirinto do SAC ganha uma por corredor.
    const screens = [];
    ROOMS.forEach((room, i) => {
      const end = ROOMS[i + 1] ? ROOMS[i + 1].z : room.z - 14;
      const chapter = level.chapter.find((R) => R.index === i);
      const points = chapter?.def.key === 'sac' ? [3, 9, 15, 23].map((d) => room.z - d) : [(room.z + end) / 2];
      for (const z of points) {
        const eyes = [new T.Vector3(room.spawn[0], room.spawn[1] + 1.6, points.length > 1 ? z + 1.5 : room.spawn[2]), new T.Vector3(0, 1.6, z)];
        const spot = wallSpot(z, eyes);
        if (!spot) continue;
        const s = makeScreen(); s.room = i; s.pos.copy(spot.pos); s.group.rotation.y = -spot.side * Math.PI / 2;
        screens.push(s);
      }
    });
    // Holograma portátil, para quando nenhuma tela da sala está à vista.
    const pocket = makeScreen(); pocket.group.visible = false; pocket.group.scale.setScalar(0.42);

    const st = { active: false, focus: null, back: null, releasing: 0, fov: 75, talking: false, frame: '' };
    const eye = () => player.pos.clone().add(new T.Vector3(0, 1.6, 0));

    function pick() {
      const from = eye();
      const seen = screens.filter((s) => Math.abs(s.room - g.room) === 0 && whole(from, s.pos) && s.pos.distanceTo(from) < 26)
        .sort((a, b) => a.pos.distanceTo(from) - b.pos.distanceTo(from));
      if (seen[0]) return seen[0];
      // Projeta na frente do jogador, sem atravessar a parede.
      const dir = new T.Vector3(-Math.sin(g.yaw), 0, -Math.cos(g.yaw));
      const hit = Portals.raycast(level.solids, from, dir);
      const dist = Math.max(0.6, Math.min(2, (hit ? hit.dist : 9) - 0.3));
      pocket.pos.copy(from).addScaledVector(dir, dist); pocket.pos.y += 0.05;
      pocket.group.rotation.y = g.yaw; pocket.group.visible = true;
      return pocket;
    }

    // speaking: quem está falando agora; lines: a conversa inteira que está na fila.
    function update(dt, { speaking, lines, asking, hold }) {
      const speakers = new Set(lines.filter((l) => !l.opts.bark).map((l) => l.who));
      const wanted = speakers.size > 1 || asking || lines.some((l) => l.opts.then || l.opts.talk || l.opts.reply);
      if (!st.active && wanted && !hold) {
        st.active = true; st.releasing = 0; st.focus = null; st.back = null;
        document.body.classList.add('cine');
      }
      if (st.active && st.releasing === 0 && !lines.length && !asking) st.releasing = 0.45;
      else if (st.releasing > 0 && (lines.length || asking)) st.releasing = 0;
      // A câmera só vai para a tela quando a IA participa da conversa.
      if (st.active && !st.releasing && !st.focus && speakers.has('IA')) { st.focus = pick(); st.back = { yaw: g.yaw, pitch: g.pitch }; }

      let goal = null, fov = 75;
      if (st.active && st.focus && !st.releasing) {
        const d = st.focus.pos.clone().sub(eye()), flat = Math.hypot(d.x, d.z);
        goal = { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, flat) };
        const size = H * st.focus.group.scale.y;
        fov = Math.max(24, Math.min(68, 2 * Math.atan(size / 2 / 0.55 / d.length()) * 180 / Math.PI));
      } else if (st.releasing && st.back) goal = st.back;
      if (goal) {
        const k = 1 - Math.exp(-9 * dt);
        g.yaw += Math.atan2(Math.sin(goal.yaw - g.yaw), Math.cos(goal.yaw - g.yaw)) * k;
        g.pitch += (goal.pitch - g.pitch) * k;
      }
      st.fov += (fov - st.fov) * (1 - Math.exp(-6 * dt));
      if (st.releasing > 0 && (st.releasing -= dt) <= 0) {
        if (st.back) { g.yaw = st.back.yaw; g.pitch = st.back.pitch; }
        st.releasing = 0; st.active = false; st.focus = null; st.fov = 75; pocket.group.visible = false;
        document.body.classList.remove('cine');
      }

      // A girafa acende quando é a vez da IA, ou enquanto ela escuta a resposta.
      const lit = speaking === 'IA' || (st.active && !!st.focus);
      const mouth = speaking === 'IA' && Math.floor(g.time * 7) % 2 === 0;
      const key = `${mouth}${g.time % 3.1 < 0.12}`;
      if (lit && key !== st.frame) { st.frame = key; paint(ctx, 'on', mouth, g.time % 3.1 < 0.12); liveTex.needsUpdate = true; }
      for (const s of [...screens, pocket]) {
        const on = lit && (s === pocket || s.room === g.room);
        const map = on ? liveTex : offTex;
        if (s.face.material.map !== map) s.face.material.map = map;
        s.group.visible = s === pocket ? pocket.group.visible : Math.abs(s.pos.z - player.pos.z) < 46;
      }
    }

    return { update, screens, get active() { return st.active; }, get fov() { return st.fov; }, get focus() { return st.focus; } };
  }

  return { create };
})();
