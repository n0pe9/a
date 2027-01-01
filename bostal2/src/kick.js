// O chute em primeira pessoa: perna, sapato e barra do sobretudo.
// Fica numa cena própria, desenhada por cima, para não atravessar a porta.
const Kick = (() => {
  const T = THREE;
  const DURATION = 0.62, IMPACT = 0.24;

  function create() {
    const scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xffffff, 0x33333a, 1));
    const sun = new T.DirectionalLight(0xffffff, 0.35); sun.position.set(1, 2, 1); scene.add(sun);

    const part = (parent, w, h, d, color, x, y, z) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color }));
      m.position.set(x, y, z); parent.add(m); return m;
    };
    const hip = new T.Group(); hip.position.set(0.34, -0.56, -0.05); hip.scale.setScalar(1.15); scene.add(hip);
    hip.rotation.order = 'YXZ'; hip.rotation.y = 0.3; // perna cruza em direção ao centro
    part(hip, 0.17, 0.46, 0.18, 0x2a2f3a, 0, -0.22, 0);            // coxa
    const coat = part(hip, 0.25, 0.4, 0.05, 0x6e5a3c, 0.07, -0.16, 0.12); // sobretudo surrado
    const knee = new T.Group(); knee.position.y = -0.44; hip.add(knee);
    part(knee, 0.14, 0.42, 0.15, 0x252a34, 0, -0.2, 0);            // canela
    part(knee, 0.145, 0.07, 0.155, 0xd8d2c0, 0, -0.39, 0);         // meia encardida
    const foot = new T.Group(); foot.position.y = -0.46; knee.add(foot);
    part(foot, 0.17, 0.11, 0.3, 0x4a2c17, 0, -0.02, -0.07);        // sapato
    part(foot, 0.185, 0.035, 0.32, 0x14100c, 0, -0.09, -0.07);     // sola
    for (const z of [-0.02, -0.07, -0.12]) part(foot, 0.11, 0.012, 0.018, 0xe8e2d0, 0, 0.04, z); // cadarço
    foot.scale.setScalar(1.25); foot.rotation.y = 0.18;
    part(foot, 0.08, 0.005, 0.07, 0x9a9a9a, 0.02, -0.11, -0.14);   // chiclete grudado
    hip.visible = false;

    let t = -1, hit = null;
    const ease = (x) => x * x * (3 - 2 * x);
    const mix = (a, b, k) => a + (b - a) * ease(Math.min(1, Math.max(0, k)));

    // Poses: joelho recolhido, perna esticada e volta ao chão.
    function pose() {
      const wind = 0.13, hold = 0.34;
      let h, k;
      if (t < wind) { h = mix(0.3, 1.35, t / wind); k = mix(-0.4, -1.9, t / wind); }
      else if (t < IMPACT) { const p = (t - wind) / (IMPACT - wind); h = mix(1.35, 1.72, p); k = mix(-1.9, 0, p); }
      else if (t < hold) { h = 1.72; k = 0; }
      else { const p = (t - hold) / (DURATION - hold); h = mix(1.72, 0.1, p); k = mix(0, -0.7, p); }
      hip.rotation.x = h;
      hip.position.z = -0.05 - Math.max(0, h - 1.35) * 0.5;
      knee.rotation.x = k;
      hip.position.y = -0.56 - k * 0.14; // joelho sobe à vista ao recolher
      foot.rotation.x = -0.15; // sola virada para a porta
      coat.rotation.x = -h * 0.35;
    }

    return {
      scene,
      get active() { return t >= 0; },
      // Quanto o corpo se inclina para trás durante o golpe.
      get lean() { return t < 0 ? 0 : Math.sin(Math.PI * t / DURATION) * 0.09; },
      start(onImpact) {
        if (t >= 0) return false;
        t = 0; hit = onImpact; hip.visible = true; pose(); return true;
      },
      update(dt) {
        if (t < 0) return;
        t += dt;
        if (hit && t >= IMPACT) { const f = hit; hit = null; f(); }
        if (t >= DURATION) { t = -1; hip.visible = false; } else pose();
      },
    };
  }

  return { create };
})();
