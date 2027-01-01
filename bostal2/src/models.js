// Modelos de personagens e objetos. Cada um vira uma única malha com cor por vértice,
// então mais detalhe não custa mais chamadas de desenho.
const Models = (() => {
  const T = THREE;
  const material = new T.MeshLambertMaterial({ vertexColors: true });

  // Junta formas simples em uma malha só.
  function sculpt() {
    const pos = [], nor = [], col = [], obj = new T.Object3D(), c = new T.Color();
    const api = {
      add(geo, color, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = [1, 1, 1] } = {}) {
        obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(...s); obj.updateMatrix();
        const flat = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(obj.matrix), p = flat.attributes.position, n = flat.attributes.normal;
        c.set(color);
        for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); }
        return api;
      },
      box: (w, h, d, color, x, y, z, o) => api.add(new T.BoxGeometry(w, h, d), color, x, y, z, o),
      ball: (r, color, x, y, z, o) => api.add(new T.SphereGeometry(r, 16, 12), color, x, y, z, o),
      tube: (r1, r2, h, color, x, y, z, o) => api.add(new T.CylinderGeometry(r1, r2, h, 14), color, x, y, z, o),
      pill: (r, len, color, x, y, z, o) => api.add(new T.CapsuleGeometry(r, len, 4, 12), color, x, y, z, o),
      ring: (r, t, color, x, y, z, o, arc) => api.add(new T.TorusGeometry(r, t, 8, 22, arc), color, x, y, z, o),
      done(parent) {
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
        geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
        const m = new T.Mesh(geo, material);
        parent?.add(m);
        return m;
      },
    };
    return api;
  }
  const shade = (color, k) => new T.Color(color).multiplyScalar(k).getHex();

  const SKINS = [0xd9a077, 0x8a5a3c, 0xe8b993, 0xb97c52, 0x6b4330];
  const HAIRS = [0x2a1c14, 0x14100e, 0x6b4a2c, 0x8d8a86, 0x3b2418];
  const STYLES = ['short', 'bald', 'bun', 'short', 'long'];
  let made = 0;

  function person(shirt, pants = 0x23262b, look = {}) {
    const i = made++;
    const { skin = SKINS[i % 5], hair = HAIRS[(i * 3) % 5], style = STYLES[i % 5], tie = i % 3 === 0 ? 0x8a2430 : null, glasses = i % 4 === 1, moustache = false, apron = null } = look;
    const g = new T.Group(), b = sculpt();
    const shadow = new T.Mesh(new T.CircleGeometry(0.42, 18), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.28, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.015; g.add(shadow);
    for (const s of [-1, 1]) {
      b.pill(0.065, 0.14, 0x1a1411, s * 0.12, 0.065, 0.05, { rx: Math.PI / 2 });
      b.tube(0.105, 0.08, 0.68, pants, s * 0.115, 0.42, 0);
      // Braço levemente dobrado: manga, antebraço, punho e mão.
      b.pill(0.072, 0.24, shirt, s * 0.3, 1.18, 0, { rz: s * 0.16 });
      b.pill(0.06, 0.2, shirt, s * 0.345, 0.94, 0.05, { rx: -0.35, rz: s * 0.04 });
      b.tube(0.062, 0.062, 0.035, 0xe9e6dc, s * 0.35, 0.82, 0.095, { rx: -0.35 });
      b.ball(0.062, skin, s * 0.35, 0.765, 0.115, { s: [0.8, 1.15, 1] });
      b.ball(0.042, skin, s * 0.2, 1.62, 0, { s: [0.5, 1, 0.8] });
      b.ball(0.036, 0xffffff, s * 0.075, 1.655, 0.172, { s: [1, 0.85, 0.5] });
      b.ball(0.018, 0x17110d, s * 0.073, 1.652, 0.19, { s: [1, 1, 0.5] });
      b.box(0.08, 0.018, 0.02, style === 'bald' ? 0x3b2a20 : hair, s * 0.076, 1.712, 0.18, { rz: -s * 0.12 });
      b.box(0.1, 0.028, 0.025, 0xe9e6dc, s * 0.05, 1.392, 0.105, { rz: s * 0.55 }); // gola
    }
    b.pill(0.17, 0.06, pants, 0, 0.8, 0, { s: [1.15, 0.7, 0.8] });
    b.tube(0.235, 0.2, 0.52, shirt, 0, 1.09, 0, { s: [1, 1, 0.64] });
    b.pill(0.095, 0.3, shirt, 0, 1.335, 0, { rz: Math.PI / 2, s: [1, 1, 1.25] });
    b.tube(0.204, 0.204, 0.045, 0x15110e, 0, 0.845, 0, { s: [1, 1, 0.68] }).box(0.06, 0.04, 0.02, 0xc9a94a, 0, 0.845, 0.14);
    b.tube(0.07, 0.08, 0.14, skin, 0, 1.43, 0);
    b.ball(0.2, skin, 0, 1.63, 0, { s: [0.92, 1.1, 0.96] }).ball(0.03, shade(skin, 0.9), 0, 1.605, 0.2, { s: [0.9, 1.3, 1] });
    b.box(0.08, 0.014, 0.012, 0x6d2f28, 0, 1.53, 0.178);
    if (style === 'bald') b.ring(0.178, 0.035, hair, 0, 1.64, -0.02, { rx: Math.PI / 2 - 0.15, rz: Math.PI }, Math.PI);
    else {
      b.add(new T.SphereGeometry(0.212, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 1.68, -0.02, { rx: -0.2, s: [0.95, 0.95, 1] });
      b.ball(0.17, hair, 0, 1.63, -0.07, { s: [1.05, 1.1, 0.85] });
      if (style === 'bun') b.ball(0.095, hair, 0, 1.88, -0.08);
      if (style === 'long') b.pill(0.13, 0.22, hair, 0, 1.47, -0.1, { s: [1.3, 1, 0.55] });
    }
    if (tie) b.box(0.05, 0.05, 0.025, shade(tie, 0.8), 0, 1.365, 0.13).box(0.075, 0.34, 0.016, tie, 0, 1.17, 0.152, { rx: -0.03 });
    b.box(0.09, 0.06, 0.012, 0xffffff, 0.12, 1.2, 0.143).box(0.09, 0.018, 0.014, 0x1559b0, 0.12, 1.222, 0.144); // crachá
    if (glasses) { for (const s of [-1, 1]) b.ring(0.046, 0.008, 0x111111, s * 0.075, 1.652, 0.205); b.box(0.06, 0.01, 0.01, 0x111111, 0, 1.66, 0.208); }
    if (moustache) b.pill(0.022, 0.09, hair, 0, 1.56, 0.195, { rz: Math.PI / 2 });
    if (apron) b.box(0.3, 0.56, 0.02, apron, 0, 0.94, 0.158).box(0.13, 0.08, 0.02, shade(apron, 0.8), 0, 0.84, 0.17);
    b.done(g);
    return g;
  }

  // Gato sentado. A cauda é separada porque balança.
  function cat() {
    const c = new T.Group(), b = sculpt(), fur = 0x2b2b30, white = 0xe8e8e8;
    b.ball(0.16, fur, 0, 0.16, -0.05, { s: [0.95, 1, 1.15] }).ball(0.12, fur, 0, 0.27, 0.05, { s: [0.9, 1.3, 0.85] });
    b.ball(0.065, white, 0, 0.25, 0.125, { s: [0.9, 1.4, 0.5] });
    b.ball(0.125, fur, 0, 0.45, 0.1, { s: [1.05, 0.92, 0.95] }).ball(0.05, white, 0, 0.415, 0.205, { s: [1.15, 0.75, 0.7] });
    b.ball(0.014, 0xd98a8a, 0, 0.437, 0.242);
    b.ring(0.09, 0.014, 0xb02020, 0, 0.355, 0.07, { rx: Math.PI / 2 - 0.2 }).ball(0.022, 0xe0b030, 0, 0.335, 0.16);
    for (const s of [-1, 1]) {
      b.add(new T.ConeGeometry(0.05, 0.12, 5), fur, s * 0.075, 0.575, 0.09, { rz: -s * 0.2 }).add(new T.ConeGeometry(0.028, 0.075, 5), 0xa06a6a, s * 0.074, 0.568, 0.113, { rz: -s * 0.2 });
      b.tube(0.036, 0.032, 0.2, fur, s * 0.06, 0.12, 0.125).ball(0.042, white, s * 0.06, 0.03, 0.15, { s: [0.95, 0.7, 1.25] });
      b.ball(0.08, fur, s * 0.115, 0.08, -0.02, { s: [0.75, 0.9, 1.3] }).ball(0.04, white, s * 0.13, 0.028, 0.08, { s: [0.9, 0.65, 1.3] });
      for (const a of [-0.15, 0.1]) b.box(0.13, 0.004, 0.004, 0xcccccc, s * 0.115, 0.415 + a * 0.06, 0.215, { rz: s * a });
      const eye = new T.Mesh(new T.SphereGeometry(0.026, 12, 10), new T.MeshBasicMaterial({ color: 0xd9ff5a }));
      eye.position.set(s * 0.052, 0.468, 0.198); eye.scale.z = 0.5; c.add(eye);
      b.box(0.009, 0.036, 0.008, 0x0b0b0b, s * 0.052, 0.468, 0.212);
    }
    b.done(c);
    const path = new T.CatmullRomCurve3([[0, 0, 0], [0.05, 0.1, -0.09], [0.04, 0.26, -0.1], [0, 0.36, -0.03]].map((v) => new T.Vector3(...v)));
    const end = path.getPoint(1);
    c.tail = sculpt().add(new T.TubeGeometry(path, 12, 0.027, 8), fur).ball(0.032, white, end.x, end.y, end.z).done(c);
    c.tail.position.set(0.03, 0.1, -0.2);
    return c;
  }

  function dog() {
    const g = new T.Group(), b = sculpt(), fur = 0x9a6a34, dark = 0x3a2712, belly = 0xd6b27c;
    b.pill(0.19, 0.42, fur, 0, 0.5, 0, { rx: Math.PI / 2, s: [1, 1, 1.05] }).pill(0.15, 0.34, belly, 0, 0.44, 0.02, { rx: Math.PI / 2 });
    b.pill(0.12, 0.16, fur, 0, 0.68, 0.34, { rx: 0.5 }).ball(0.18, fur, 0, 0.84, 0.46, { s: [0.95, 0.95, 1] });
    b.pill(0.075, 0.12, belly, 0, 0.79, 0.64, { rx: Math.PI / 2 }).ball(0.036, 0x15100c, 0, 0.83, 0.755);
    b.box(0.05, 0.015, 0.09, 0xd8606a, 0, 0.72, 0.7, { rx: 0.4 });
    b.ring(0.13, 0.022, 0x2050b0, 0, 0.7, 0.35, { rx: Math.PI / 2 + 0.5 }).ball(0.03, 0xe0b030, 0, 0.61, 0.47);
    b.pill(0.03, 0.24, fur, 0, 0.72, -0.46, { rx: -0.6 });
    for (const s of [-1, 1]) {
      b.ball(0.07, dark, s * 0.165, 0.86, 0.43, { rz: s * 0.25, s: [0.45, 1.6, 0.9] });
      b.ball(0.026, 0x15100c, s * 0.075, 0.885, 0.612).ball(0.008, 0xffffff, s * 0.07, 0.895, 0.634);
      for (const z of [-0.26, 0.26]) b.tube(0.065, 0.048, 0.36, fur, s * 0.12, 0.22, z).ball(0.06, belly, s * 0.12, 0.04, z + 0.025, { s: [0.9, 0.65, 1.25] });
    }
    b.done(g);
    return g;
  }

  // Arma de portais remendada com fita isolante. Na primeira pessoa vem com a mão do Valdir.
  function gun(label, hand) {
    const g = new T.Group(), b = sculpt(), white = 0xb4b9ba, dark = 0x33383d, tape = 0x17181a;
    b.box(0.15, 0.17, 0.34, white, 0, 0, 0.02).tube(0.075, 0.075, 0.34, white, 0, 0.085, 0.02, { rx: Math.PI / 2, s: [1, 1, 0.5] });
    b.box(0.13, 0.15, 0.03, dark, 0, 0, 0.2).tube(0.045, 0.05, 0.03, 0x6c747b, 0, 0.005, 0.225, { rx: Math.PI / 2 }).ball(0.026, 0xff8a1e, 0, 0.005, 0.238, { s: [1, 1, 0.5] });
    b.tube(0.07, 0.085, 0.13, dark, 0, 0, -0.2, { rx: -Math.PI / 2 }).tube(0.05, 0.05, 0.18, 0x6c747b, 0, 0, -0.33, { rx: -Math.PI / 2 });
    for (const z of [-0.29, -0.35, -0.41]) b.ring(0.058, 0.012, dark, 0, 0, z);
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 2; b.box(0.022, 0.022, 0.13, 0xc8cdd0, Math.cos(a) * 0.078, Math.sin(a) * 0.078, -0.42, { rx: Math.sin(a) * 0.18, ry: -Math.cos(a) * 0.18 }); }
    for (const z of [-0.1, 0.14]) b.box(0.158, 0.178, 0.045, tape, 0, 0, z).tube(0.08, 0.08, 0.045, tape, 0, 0.085, z, { rx: Math.PI / 2, s: [1, 1, 0.55] });
    b.pill(0.036, 0.13, dark, 0, -0.16, 0.13, { rx: -0.25 }).ring(0.04, 0.009, dark, 0, -0.115, 0.045, { ry: Math.PI / 2 }).box(0.014, 0.05, 0.014, 0xb02020, 0, -0.112, 0.05);
    const wire = (color, x) => b.add(new T.TubeGeometry(new T.CatmullRomCurve3([[x, 0.1, 0.17], [x * 1.8, 0.17, 0.03], [x * 1.4, 0.1, -0.2]].map((v) => new T.Vector3(...v))), 12, 0.008, 6), color);
    wire(0x27a7ff, 0.035); wire(0xff8a1e, -0.035);
    b.tube(0.03, 0.03, 0.02, 0x111111, 0, 0.13, 0.1).ball(0.02, 0xd62424, 0, 0.145, 0.1);
    if (hand) {
      const skin = 0xc98f68, coat = 0x6e5a3c;
      b.ball(0.058, skin, 0.022, -0.16, 0.175, { s: [0.8, 1.25, 1] });
      for (let i = 0; i < 3; i++) b.pill(0.018, 0.05, skin, -0.012, -0.13 - i * 0.036, 0.092 + i * 0.009, { rz: Math.PI / 2 });
      b.pill(0.017, 0.06, skin, -0.035, -0.085, 0.17, { rx: Math.PI / 2 });
      b.pill(0.045, 0.1, skin, 0.05, -0.23, 0.25, { rx: -0.9, rz: 0.2 });
      b.tube(0.085, 0.1, 0.42, coat, 0.1, -0.37, 0.42, { rx: -0.9, rz: 0.2 }).tube(0.092, 0.092, 0.03, shade(coat, 0.75), 0.066, -0.265, 0.285, { rx: -0.9, rz: 0.2 });
    }
    b.done(g);
    const tag = new T.Mesh(new T.PlaneGeometry(0.26, 0.095), new T.MeshBasicMaterial({ map: label }));
    tag.position.set(-0.081, 0, 0.02); tag.rotation.y = -Math.PI / 2; g.add(tag);
    g.tip = new T.Mesh(new T.SphereGeometry(0.036, 12, 10), new T.MeshBasicMaterial({ color: 0x27a7ff }));
    g.tip.position.z = -0.43; g.add(g.tip);
    return g;
  }

  function extinguisher(label) {
    const g = new T.Group(), b = sculpt(), red = 0xd21f1f;
    b.tube(0.17, 0.17, 0.42, red, 0, 0.24, 0).ball(0.17, red, 0, 0.45, 0, { s: [1, 0.55, 1] }).tube(0.175, 0.175, 0.04, 0x222222, 0, 0.02, 0);
    b.tube(0.05, 0.06, 0.1, 0x8d9294, 0, 0.56, 0).box(0.24, 0.025, 0.045, 0x222222, 0.07, 0.62, 0).box(0.22, 0.025, 0.045, 0x222222, 0.08, 0.68, 0, { rz: 0.2 });
    b.tube(0.03, 0.03, 0.02, 0xffffff, 0, 0.57, 0.06, { rx: Math.PI / 2 });
    b.add(new T.TubeGeometry(new T.CatmullRomCurve3([[-0.04, 0.58, 0], [-0.2, 0.55, 0], [-0.22, 0.34, 0.02], [-0.2, 0.18, 0.05]].map((v) => new T.Vector3(...v))), 14, 0.02, 8), 0x1a1a1a).tube(0.02, 0.045, 0.12, 0x1a1a1a, -0.2, 0.13, 0.055);
    b.done(g);
    const tag = new T.Mesh(new T.CylinderGeometry(0.173, 0.173, 0.17, 14, 1, true, -0.7, 1.4), new T.MeshLambertMaterial({ map: label })); tag.position.y = 0.27; g.add(tag);
    return g;
  }

  function stamp() {
    const g = new T.Group();
    sculpt().box(0.34, 0.06, 0.24, 0x8a1414, 0, 0.03, 0).box(0.3, 0.05, 0.2, 0x4f2e17, 0, 0.085, 0).tube(0.045, 0.09, 0.2, 0x6b4423, 0, 0.2, 0).ring(0.05, 0.014, 0xc9a94a, 0, 0.29, 0, { rx: Math.PI / 2 }).ball(0.09, 0x7d5029, 0, 0.37, 0).done(g);
    return g;
  }

  // Atendente de telemarketing: pedestal, rosto em tela e fone.
  function bot() {
    const g = new T.Group(), b = sculpt(), shell = 0xe9e6dc, orange = 0xff9a3c;
    b.tube(0.44, 0.48, 0.1, 0x2a2e33, 0, 0.05, 0).tube(0.27, 0.42, 0.8, shell, 0, 0.5, 0).ring(0.345, 0.025, orange, 0, 0.5, 0, { rx: Math.PI / 2 }).tube(0.09, 0.12, 0.16, 0x555b62, 0, 0.97, 0);
    b.ball(0.33, orange, 0, 1.33, 0, { s: [1, 0.92, 0.95] }).ball(0.24, 0x10161c, 0, 1.35, 0.16, { s: [1, 0.72, 0.72] });
    b.ring(0.35, 0.035, 0x222222, 0, 1.36, 0, {}, Math.PI);
    for (const s of [-1, 1]) b.tube(0.1, 0.1, 0.08, 0x222222, s * 0.345, 1.33, 0, { rz: Math.PI / 2 }).pill(0.045, 0.3, shell, s * 0.38, 0.78, 0.12, { rx: -0.7 }).ball(0.065, orange, s * 0.38, 0.64, 0.24);
    b.add(new T.TubeGeometry(new T.CatmullRomCurve3([[0.35, 1.3, 0.03], [0.33, 1.14, 0.22], [0.12, 1.12, 0.35]].map((v) => new T.Vector3(...v))), 10, 0.014, 6), 0x222222).ball(0.035, 0x111111, 0.11, 1.12, 0.35);
    b.done(g);
    const face = new T.MeshBasicMaterial({ color: 0x7ff0ff });
    for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.035, 10, 8), face); e.position.set(s * 0.085, 1.39, 0.325); e.scale.z = 0.4; g.add(e); }
    const smile = new T.Mesh(new T.TorusGeometry(0.07, 0.012, 6, 14, Math.PI), face); smile.position.set(0, 1.31, 0.325); smile.rotation.z = Math.PI; g.add(smile);
    return g;
  }

  // Casca do Núcleo Central; o olho colorido fica por conta do cenário.
  function core(parent) {
    const b = sculpt();
    b.ball(0.73, 0xb9bec4).ring(0.74, 0.035, 0x6c747b, 0, 0, 0, { ry: Math.PI / 2 }).ring(0.42, 0.07, 0x8f969c, 0, 0, 0.6).ball(0.36, 0x111111, 0, 0, 0.5);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b.ball(0.035, 0x4a5056, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.67); }
    for (const s of [-1, 1]) b.tube(0.16, 0.2, 0.14, 0x6c747b, s * 0.74, 0, 0, { rz: s * Math.PI / 2 }).tube(0.03, 0.03, 0.5, 0x33383d, s * 0.3, 0.85, -0.1);
    return b.done(parent);
  }

  return { person, cat, dog, gun, extinguisher, stamp, bot, core, sculpt };
})();
