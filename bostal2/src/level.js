// Cenário: salas, colisores (AABB), texturas desenhadas em canvas e personagens.
const Level = (() => {
  const T = THREE;

  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; }
    t.anisotropy = 4;
    return t;
  }

  const tile = (base, line, dirt) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < dirt; i++) {
      g.fillStyle = `rgba(70,55,30,${Math.random() * 0.12})`;
      g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 7, 0, 7); g.fill();
    }
    g.strokeStyle = line; g.lineWidth = 5; g.strokeRect(0, 0, w, h);
  }, true);

  const textures = {
    white: tile('#e6e8e6', '#a9b0b3', 25),
    floor: tile('#8d9294', '#5d6264', 60),
    dark: tile('#3d444b', '#22272c', 40),
    brick: tile('#5a2d22', '#241210', 50),
  };

  function label(lines, { w = 512, h = 256, bg = '#f5e663', fg = '#111', size = 44, font = 'Impact, sans-serif' } = {}) {
    return canvasTex(w, h, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = fg; g.font = `${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.25, w - 36));
    });
  }

  // Textura repetida a cada 2 m, calculada por face.
  function boxGeo(w, h, d) {
    const geo = new T.BoxGeometry(w, h, d), uv = geo.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0] / 2, uv.getY(i) * dims[f][1] / 2);
    }
    return geo;
  }

  const mat = (color, extra) => new T.MeshLambertMaterial({ color, ...extra });

  function mesh(geo, material, x, y, z, parent) {
    const m = new T.Mesh(geo, material); m.position.set(x, y, z); parent.add(m); return m;
  }

  function sign(parent, lines, x, y, z, w, h, ry = 0, opts) {
    const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: label(lines, { w: 512, h: Math.round(512 * h / w), ...opts }) }), x, y, z, parent);
    m.rotation.y = ry;
    return m;
  }

  function person(shirt, pants = 0x23262b) {
    const g = new T.Group();
    const shade = mesh(new T.CircleGeometry(0.42, 18), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.28, depthWrite: false }), 0, 0.015, 0, g);
    shade.rotation.x = -Math.PI / 2;
    mesh(new T.BoxGeometry(0.5, 0.7, 0.3), mat(shirt), 0, 1.05, 0, g);
    mesh(new T.SphereGeometry(0.22, 12, 10), mat(0xd9a077), 0, 1.62, 0, g);
    for (const s of [-1, 1]) {
      mesh(new T.BoxGeometry(0.18, 0.7, 0.2), mat(pants), s * 0.13, 0.35, 0, g);
      mesh(new T.BoxGeometry(0.13, 0.65, 0.15), mat(shirt), s * 0.34, 1.05, 0, g);
      mesh(new T.BoxGeometry(0.07, 0.03, 0.02), mat(0x111111), s * 0.08, 1.66, 0.21, g);
    }
    return g;
  }

  function build(scene) {
    const solids = [];
    const L = { solids, flames: [], queue: [], lamps: [] };

    // Monta uma seção em coordenadas próprias e a empurra para o lugar no eixo z.
    function section(dz, fn) {
      const s0 = solids.length, c0 = scene.children.length, l0 = L.lamps.length;
      fn();
      for (const s of solids.slice(s0)) { s.min.z += dz; s.max.z += dz; }
      for (const c of scene.children.slice(c0)) c.position.z += dz;
      for (const l of L.lamps.slice(l0)) l.pos.z += dz;
    }

    // Cria uma caixa sólida a partir de dois cantos.
    function box(x0, y0, z0, x1, y1, z1, kind = 'white', opts = {}) {
      const w = x1 - x0, h = y1 - y0, d = z1 - z0;
      const material = kind === 'glass'
        ? new T.MeshLambertMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.25 })
        : new T.MeshLambertMaterial({ map: textures[kind] });
      const m = mesh(boxGeo(w, h, d), material, x0 + w / 2, y0 + h / 2, z0 + d / 2, scene);
      const s = { min: new T.Vector3(x0, y0, z0), max: new T.Vector3(x1, y1, z1), mesh: m, portal: kind === 'white' || kind === 'floor', glass: kind === 'glass', on: true, ...opts };
      solids.push(s);
      return s;
    }

    // Parede em z com vão de porta no meio.
    function doorWall(z, half, height, kind) {
      box(-half - 0.5, 0, z - 0.25, -1, height, z + 0.25, kind);
      box(1, 0, z - 0.25, half + 0.5, height, z + 0.25, kind);
      box(-1, 3, z - 0.25, 1, height, z + 0.25, kind);
      return box(-1, 0, z - 0.12, 1, 3, z + 0.12, 'dark');
    }
    function room(z0, z1, half, height, kind) {
      box(-half - 0.5, -0.5, z0, half + 0.5, 0, z1, 'floor');
      box(-half - 0.5, 0, z0, -half, height, z1, kind);
      box(half, 0, z0, half + 0.5, height, z1, kind);
      box(-half - 0.5, height, z0, half + 0.5, height + 0.5, z1, 'dark');
    }
    const lamp = (x, y, z, color = 0xffffff, i = 0.45, dist = 16) => {
      // Só registra: o jogo move poucas luzes reais para as lâmpadas mais próximas.
      L.lamps.push({ pos: new T.Vector3(x, y, z), color: new T.Color(color), i, dist });
      if (color !== 0xff6a10 && color !== 0xff3a10) mesh(new T.BoxGeometry(1.6, 0.06, 0.5), new T.MeshBasicMaterial({ color: 0xfffbe8 }), x, y + 0.44, z, scene);
    };

    scene.add(new T.HemisphereLight(0xffffff, 0x404048, 0.65));

    // 1. Cela
    room(0, 8, 4, 4, 'white');
    box(-4.5, 0, 8, 4.5, 4, 8.5);
    L.cellDoor = doorWall(0, 4, 4, 'white');
    lamp(0, 3.5, 4);
    mesh(new T.BoxGeometry(1.3, 0.25, 2.2), mat(0x8a7a55), -3.2, 0.13, 5.5, scene);
    mesh(new T.BoxGeometry(1.0, 0.12, 0.5), mat(0xb5a981), -3.2, 0.31, 6.3, scene);
    const can = mesh(new T.CylinderGeometry(0.09, 0.09, 0.26, 12), mat(0xc9a227), -2.2, 0.09, 5.2, scene); can.rotation.z = Math.PI / 2;
    mesh(new T.BoxGeometry(0.2, 0.8, 0.6), mat(0xf4f6f6), 3.9, 0.95, 5, scene);
    mesh(new T.BoxGeometry(0.35, 0.18, 0.5), mat(0xdde3e3), 3.75, 0.65, 5, scene);
    sign(scene, ['CELA DE TESTE 02', 'Higienizada em: nunca'], 3.98, 2.4, 3, 2.2, 1, -Math.PI / 2);

    // 2. Saguão
    room(-10, 0, 4, 4, 'white');
    L.hallDoor = doorWall(-10, 4, 4, 'white');
    lamp(0, 3.5, -5);
    box(-3.2, 0, -4.4, -1.8, 0.9, -3.4, 'dark');
    const paper = mesh(new T.BoxGeometry(0.5, 0.04, 0.65), mat(0xffffff), -2.5, 0.93, -3.9, scene); paper.rotation.y = 0.2;
    L.consent = paper.position;
    box(1.9, 0, -4.4, 2.9, 1, -3.4, 'dark');
    L.gun = makeGun(); L.gun.position.set(2.4, 1.25, -3.9); scene.add(L.gun);
    sign(scene, ['BOSTAL CORP', 'Ciência e fila desde sempre'], -3.98, 2.4, -6, 3, 1.2, Math.PI / 2, { bg: '#0d3b78', fg: '#bfe6ff', font: '"Comic Sans MS", cursive' });

    // 3. Câmara de teste
    room(-30, -10, 8, 9, 'white');
    box(-8.5, 4, -10.25, -4.5, 9, -9.75); box(4.5, 4, -10.25, 8.5, 9, -9.75);
    box(-8.5, 0, -10.25, -4.5, 4, -9.75); box(4.5, 0, -10.25, 8.5, 4, -9.75);
    box(-4.5, 4, -10.25, 4.5, 9, -9.75);
    L.testDoor = doorWall(-30, 8, 9, 'white');
    lamp(0, 8, -16, 0xffffff, 0.4, 24); lamp(0, 8, -26, 0xffffff, 0.35, 24);
    box(-8, 0, -30, -4, 4, -23, 'dark');   // plataforma de contenção
    box(5, 0, -30, 8, 3, -26, 'dark');     // depósito do RH
    sign(scene, ['SETOR DE CONTENÇÃO'], -3.98, 3.2, -26.5, 3.4, 0.8, Math.PI / 2);
    sign(scene, ['EXTINTOR: PROPRIEDADE DO RH'], 4.98, 2.2, -28, 3, 0.7, -Math.PI / 2, { bg: '#c22', fg: '#fff' });
    sign(scene, ['TESTE 01', 'Cubo no botão. Sem improviso.'], 3.2, 3.6, -29.73, 3.4, 1.6);
    L.button = new T.Vector3(0, 0, -26);
    mesh(new T.CylinderGeometry(0.95, 1, 0.08, 28), mat(0x333333), 0, 0.04, -26, scene);
    L.buttonTop = mesh(new T.CylinderGeometry(0.75, 0.75, 0.08, 28), mat(0xd62424), 0, 0.1, -26, scene);
    L.incinerator = new T.Vector3(-6, 0, -13);
    mesh(new T.BoxGeometry(2, 0.04, 2), mat(0x1a0a05, { emissive: 0x802000 }), -6, 0.02, -13, scene);
    sign(scene, ['INCINERADOR', 'NÃO É LIXEIRA DE CUBO'], -7.98, 2.2, -13, 2.6, 1.1, Math.PI / 2, { bg: '#ff7a00' });

    L.npc = person(0x7a6a4a); L.npc.position.set(3, 0, -17); scene.add(L.npc);
    const folder = mesh(new T.BoxGeometry(0.3, 0.4, 0.05), mat(0x2f6b3a), 0, 1.0, 0.25, L.npc); folder.rotation.x = -0.3;

    section(-36, () => {
    // 4. Fila do guichê
    room(-44, -30, 5, 5, 'white');
    L.exitDoor = doorWall(-44, 5, 5, 'white');
    lamp(0, 4.5, -34); lamp(0, 4.5, -41);
    box(-5, 0, -37.1, -0.6, 2.4, -36.9, 'glass');
    box(0.6, 0, -37.1, 5, 2.4, -36.9, 'glass');
    for (let i = 0; i < 4; i++) {
      const p = person([0x6b4c8a, 0x2f6f73, 0x8a3b3b, 0x55606b][i]);
      p.position.set(0, 0, -34.6 - i * 1.25); p.rotation.y = Math.PI; scene.add(p);
      const s = { min: new T.Vector3(-0.6, 0, p.position.z - 0.65), max: new T.Vector3(0.6, 2.4, p.position.z + 0.6), glass: true, on: true };
      solids.push(s);
      L.queue.push({ mesh: p, solid: s });
    }
    box(-2.6, 0, -41.4, -1.2, 1.1, -40.6, 'dark');
    L.core = new T.Group(); L.core.position.set(-1.9, 2.3, -42.2); scene.add(L.core);
    mesh(new T.SphereGeometry(0.75, 24, 18), mat(0xb9bec4), 0, 0, 0, L.core);
    mesh(new T.SphereGeometry(0.34, 18, 14), mat(0x111111), 0, 0, 0.55, L.core);
    L.eye = mesh(new T.SphereGeometry(0.14, 14, 10), new T.MeshBasicMaterial({ color: 0x35c7ff }), 0, 0, 0.85, L.core);
    sign(scene, ['NÚCLEO CENTRAL', 'Guichê 1 de 47 (46 no almoço)'], -1.9, 3.8, -43.73, 3.2, 1);
    L.ticket = new T.Vector3(3.2, 1, -67.8);
    box(2.9, 0, -32.1, 3.5, 1.2, -31.5, 'dark');
    sign(scene, ['RETIRE SUA SENHA'], 3.2, 0.95, -31.48, 0.6, 0.25);
    L.panelTexts = ['ATENDENDO: B-003'];
    L.queuePanel = sign(scene, L.panelTexts, 0, 3.6, -36.9, 2.6, 0.7, 0, { bg: '#111', fg: '#ff5a36' });

    // 5. Repartição Pública
    room(-68, -44, 9, 6, 'white');
    box(-9.5, 0, -44.25, -5.5, 6, -43.75); box(5.5, 0, -44.25, 9.5, 6, -43.75); box(-5.5, 5, -44.25, 5.5, 6, -43.75);
    L.officeDoor = doorWall(-68, 9, 6, 'white');
    lamp(0, 5.4, -50, 0xfff2cc, 0.45, 20); lamp(0, 5.4, -62, 0xfff2cc, 0.45, 20);
    box(5, 0, -60, 9, 3, -52, 'dark');     // mezanino do guichê B
    box(6, 0, -68, 9, 4, -64, 'dark');     // armário do chefe
    box(-9, 0, -60.1, -4, 2.4, -59.9, 'glass'); // baia do guichê C
    box(-4.1, 0, -68, -3.9, 2.4, -60.1, 'glass');
    box(7.6, 0, -48, 9, 1.3, -46, 'dark');
    sign(scene, ['IMPRESSORA', 'DE BOLETOS'], 7.58, 0.75, -47, 1.7, 0.9, -Math.PI / 2, { bg: '#ffd400' });
    const clerk = (shirt, x, y, z, ry) => { const p = person(shirt); p.position.set(x, y, z); p.rotation.y = ry; scene.add(p); };
    box(-7.4, 0, -50.8, -6.8, 1.1, -49.2, 'dark'); clerk(0x7c5c9c, -8.2, 0, -50, Math.PI / 2);
    sign(scene, ['GUICHÊ A', 'Protocolo'], -8.98, 2.7, -50, 2.2, 1.1, Math.PI / 2);
    box(7, 3, -57, 7.6, 4.1, -55.4, 'dark'); clerk(0x3f7a52, 8.3, 3, -56.2, -Math.PI / 2);
    sign(scene, ['GUICHÊ B', 'Carimbo'], 8.98, 5.3, -56.2, 2.2, 1.1, -Math.PI / 2);
    box(-7.4, 0, -65.8, -5.8, 1.1, -65.2, 'dark'); clerk(0x8a6a2a, -6.6, 0, -66.6, 0);
    sign(scene, ['GUICHÊ C', 'Autenticação'], -6.6, 2.9, -67.73, 2.4, 1.1);
    sign(scene, ['CARIMBO DO CHEFE', 'Não toque. Nem ele toca.'], 7.5, 3.2, -63.98, 2.8, 0.9, 0, { bg: '#c22', fg: '#fff' });
    sign(scene, ['REPARTIÇÃO', 'Volte amanhã'], 0, 4.4, -67.73, 3.6, 1.5, 0, { bg: '#0d3b78', fg: '#bfe6ff' });
    L.counters = { A: new T.Vector3(-6.2, 0, -86), B: new T.Vector3(6.4, 3, -92.2), C: new T.Vector3(-6.6, 0, -100.4) };
    L.printer = new T.Vector3(7.4, 1.8, -83);
    });

    section(-308, () => {
    // 6. Subúrbio em chamas
    box(-4.5, -0.5, -88, 4.5, 0, -68, 'dark');
    box(-4.5, 0, -88, -4, 5, -68.25, 'brick'); box(4, 0, -88, 4.5, 5, -68.25, 'brick');
    box(-4.5, 0, -88.5, 4.5, 5, -88, 'brick');
    const flameGeo = new T.ConeGeometry(0.35, 1.1, 7);
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1;
      const f = mesh(flameGeo, new T.MeshBasicMaterial({ color: i % 3 ? 0xff7a18 : 0xffc21a }), side * (2.7 + Math.random() * 1.1), 0.5, -70 - Math.random() * 17, scene);
      L.flames.push(f);
    }
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1, z = -72 - i * 2.6;
      mesh(new T.PlaneGeometry(1.2, 1), new T.MeshBasicMaterial({ color: 0xffa640 }), side * 3.98, 2.6, z, scene).rotation.y = -side * Math.PI / 2;
    }
    lamp(0, 3, -74, 0xff6a10, 0.9, 14); lamp(0, 3, -84, 0xff3a10, 0.9, 14);
    sign(scene, ['TESTE CONCLUÍDO', '(NÃO)'], 0, 2.7, -87.9, 4.4, 2, 0, { size: 60 });
    const dog = L.dog = new T.Group(); dog.position.set(1.2, 0, -81); scene.add(dog);
    const fur = mat(0x9a6a34);
    mesh(new T.BoxGeometry(0.4, 0.35, 0.8), fur, 0, 0.5, 0, dog);
    mesh(new T.BoxGeometry(0.34, 0.32, 0.34), fur, 0, 0.8, 0.5, dog);
    mesh(new T.BoxGeometry(0.16, 0.14, 0.18), mat(0x3a2712), 0, 0.74, 0.75, dog);
    for (const x of [-0.13, 0.13]) {
      for (const z of [-0.3, 0.3]) mesh(new T.BoxGeometry(0.1, 0.34, 0.1), fur, x, 0.17, z, dog);
      mesh(new T.BoxGeometry(0.08, 0.18, 0.06), mat(0x3a2712), x, 1.02, 0.45, dog);
    }

    });

    L.extraItems = [];
    const kit = { scene, L, box, doorWall, room, lamp, sign, mesh, raw: mesh, mat, person, canvasTex, label, item, section, solids };
    Rooms.build(kit);
    Chapter.build(kit);

    L.items = [
      item('cube', 'Cubo de Companhia', makeCube(), -6.5, 4, -27.5, 0.35, 0.7, scene),
      item('extinguisher', 'extintor do RH', makeExtinguisher(), 6.8, 3, -28.5, 0.2, 0.7, scene),
      item('milk', 'leite', makeMilk(), -5, 4, -24.5, 0.15, 0.4, scene),
      item('stamp', 'Carimbo do Chefe', makeStamp(), 7.5, 4, -101.5, 0.18, 0.45, scene),
      ...L.extraItems,
    ];
    return L;
  }

  function item(id, name, model, x, y, z, hw, h, scene) {
    scene.add(model); model.position.set(x, y, z);
    return { id, name, mesh: model, pos: new T.Vector3(x, y, z), home: new T.Vector3(x, y, z), vel: new T.Vector3(), hw, h, held: false, gone: false };
  }

  // Caixa de papelão carente, com fita e cara triste.
  function makeCube() {
    const face = canvasTex(128, 128, (g) => {
      g.fillStyle = '#b98a52'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#d8c58f'; g.fillRect(52, 0, 24, 128);
      g.fillStyle = '#231508';
      g.fillRect(30, 48, 14, 16); g.fillRect(84, 48, 14, 16);
      g.strokeStyle = '#231508'; g.lineWidth = 7; g.beginPath(); g.arc(64, 104, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    });
    const g = new T.Group();
    mesh(new T.BoxGeometry(0.7, 0.7, 0.7), new T.MeshLambertMaterial({ map: face }), 0, 0.35, 0, g);
    return g;
  }

  function makeExtinguisher() {
    const g = new T.Group();
    mesh(new T.CylinderGeometry(0.18, 0.18, 0.55, 14), mat(0xd21f1f), 0, 0.28, 0, g);
    mesh(new T.CylinderGeometry(0.07, 0.07, 0.12, 10), mat(0x222222), 0, 0.62, 0, g);
    mesh(new T.BoxGeometry(0.26, 0.04, 0.05), mat(0x222222), 0.08, 0.69, 0, g);
    return g;
  }

  function makeMilk() {
    const g = new T.Group();
    mesh(new T.BoxGeometry(0.24, 0.34, 0.24), new T.MeshLambertMaterial({ map: label(['LEITE', '(vencido)'], { w: 128, h: 180, bg: '#fff', fg: '#1559b0', size: 26 }) }), 0, 0.17, 0, g);
    mesh(new T.ConeGeometry(0.17, 0.12, 4), mat(0x1559b0), 0, 0.4, 0, g).rotation.y = Math.PI / 4;
    return g;
  }

  function makeStamp() {
    const g = new T.Group();
    mesh(new T.BoxGeometry(0.34, 0.1, 0.24), mat(0x8a1414), 0, 0.05, 0, g);
    mesh(new T.CylinderGeometry(0.06, 0.09, 0.24, 10), mat(0x6b4423), 0, 0.22, 0, g);
    mesh(new T.SphereGeometry(0.1, 12, 10), mat(0x6b4423), 0, 0.38, 0, g);
    return g;
  }

  // Arma de portais remendada com fita isolante.
  function makeGun() {
    const g = new T.Group();
    mesh(new T.BoxGeometry(0.18, 0.18, 0.5), mat(0xd7dad8), 0, 0, 0, g);
    mesh(new T.CylinderGeometry(0.06, 0.08, 0.22, 12), mat(0x33383d), 0, 0, -0.34, g).rotation.x = Math.PI / 2;
    for (const z of [-0.08, 0.1]) mesh(new T.BoxGeometry(0.19, 0.19, 0.06), mat(0x111111), 0, 0, z, g);
    mesh(new T.BoxGeometry(0.08, 0.2, 0.1), mat(0x33383d), 0, -0.15, 0.14, g);
    mesh(new T.PlaneGeometry(0.28, 0.1), new T.MeshBasicMaterial({ map: label(['NÃO APONTAR', 'PARA O GATO'], { w: 280, h: 100, size: 30 }) }), -0.092, 0.01, 0, g).rotation.y = -Math.PI / 2;
    g.tip = mesh(new T.SphereGeometry(0.035, 10, 8), new T.MeshBasicMaterial({ color: 0x27a7ff }), 0, 0, -0.47, g);
    return g;
  }

  return { build, makeGun, label };
})();
