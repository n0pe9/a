// Portais: disparo, encaixe na superfície, desenho da visão através deles e travessia.
const Portals = (() => {
  const T = THREE;
  const W = 1.2, H = 2.1;
  const COLORS = [0x27a7ff, 0xff8a1e];

  // Raio contra caixas. Devolve o primeiro acerto com a normal da face.
  function raycast(solids, origin, dir, { passGlass = false } = {}) {
    let best = null;
    for (const s of solids) {
      if (!s.on || (passGlass && s.glass)) continue;
      let tmin = -Infinity, tmax = Infinity, axis = null;
      for (const a of ['x', 'y', 'z']) {
        const inv = 1 / (dir[a] || 1e-9);
        let t0 = (s.min[a] - origin[a]) * inv, t1 = (s.max[a] - origin[a]) * inv;
        if (t0 > t1) [t0, t1] = [t1, t0];
        if (t0 > tmin) { tmin = t0; axis = a; }
        tmax = Math.min(tmax, t1);
      }
      if (tmax >= tmin && tmin > 0.01 && (!best || tmin < best.dist)) {
        const normal = new T.Vector3(); normal[axis] = -Math.sign(dir[axis]);
        best = { dist: tmin, solid: s, normal, axis, point: origin.clone().addScaledVector(dir, tmin) };
      }
    }
    return best;
  }

  const clampIn = (v, lo, hi) => (lo > hi ? null : Math.min(hi, Math.max(lo, v)));

  // Centro válido para um portal no ponto acertado, ou null se não couber.
  function fit(solids, hit) {
    const { solid, point, normal, axis } = hit;
    if (!solid.portal || (axis === 'y' && normal.y < 0)) return null;
    const c = point.clone();
    if (axis === 'y') {
      // Chão: abertura quadrada o bastante para qualquer orientação.
      const x = clampIn(c.x, solid.min.x + H / 2, solid.max.x - H / 2);
      const z = clampIn(c.z, solid.min.z + H / 2, solid.max.z - H / 2);
      return x === null || z === null ? null : c.set(x, c.y, z);
    }
    const side = axis === 'x' ? 'z' : 'x';
    const u = clampIn(c[side], solid.min[side] + W / 2, solid.max[side] - W / 2);
    let y = clampIn(c.y, solid.min.y + H / 2 + 0.01, solid.max.y - H / 2);
    if (u === null || y === null) return null;
    c[side] = u;
    // Encosta a base no piso ou plataforma logo abaixo, para dar para sair andando.
    const probe = c.clone().addScaledVector(normal, 0.5);
    let floor = null;
    for (const s of solids) {
      if (!s.on || probe.x < s.min.x || probe.x > s.max.x || probe.z < s.min.z || probe.z > s.max.z) continue;
      if (s.max.y <= y && s.max.y >= y - H / 2 - 0.6 && (floor === null || s.max.y > floor)) floor = s.max.y;
    }
    if (floor !== null) y = floor + H / 2 + 0.01;
    c.y = y;
    return c;
  }

  function create(scene, renderer) {
    const size = new T.Vector2();
    const target = () => new T.WebGLRenderTarget(4, 4);
    const list = COLORS.map((color) => {
      const group = new T.Group(); group.visible = false; scene.add(group);
      const rt = target();
      const surfaceMat = new T.ShaderMaterial({
        uniforms: { map: { value: rt.texture }, res: { value: size }, color: { value: new T.Color(color) }, linked: { value: 0 }, time: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `uniform sampler2D map; uniform vec2 res; uniform vec3 color; uniform float linked; uniform float time; varying vec2 vUv;
          void main(){
            float r = length(vUv * 2.0 - 1.0);
            if (r > 1.0) discard;
            float swirl = 0.55 + 0.25 * sin(r * 18.0 - time * 5.0);
            vec3 inside = linked > 0.5 ? texture2D(map, gl_FragCoord.xy / res).rgb : color * swirl;
            gl_FragColor = vec4(mix(inside, color, smoothstep(0.86, 0.95, r)), 1.0);
          }`,
        polygonOffset: true, polygonOffsetFactor: -4,
      });
      const surface = new T.Mesh(new T.PlaneGeometry(W, H), surfaceMat);
      group.add(surface);
      return { color, group, surfaceMat, rt, active: false, pos: new T.Vector3(), normal: new T.Vector3(), solid: null };
    });

    const virtual = new T.PerspectiveCamera();
    virtual.matrixAutoUpdate = false;
    const flip = new T.Matrix4().makeRotationY(Math.PI);
    const inv = new T.Matrix4(), plane = new T.Plane(), clip = new T.Vector4(), q = new T.Vector4();

    function place(i, pos, normal, upHint, solid) {
      const p = list[i], other = list[1 - i];
      if (other.active && other.normal.equals(normal) && other.pos.distanceTo(pos) < 1.2) return false;
      p.active = true; p.solid = solid; p.pos.copy(pos); p.normal.copy(normal);
      const up = Math.abs(normal.y) > 0.5 ? upHint.clone().setY(0).normalize() : new T.Vector3(0, 1, 0);
      const right = new T.Vector3().crossVectors(up, normal);
      p.group.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right, up, normal));
      p.group.position.copy(pos).addScaledVector(normal, 0.012);
      p.group.visible = true;
      p.born = 0;
      return true;
    }

    function clear() { for (const p of list) { p.active = false; p.group.visible = false; } }

    // Câmera virtual: a câmera principal "levada" de um portal para o outro.
    function renderViews(camera, time, dt) {
      renderer.getDrawingBufferSize(size);
      const both = list[0].active && list[1].active;
      for (const p of list) {
        p.surfaceMat.uniforms.linked.value = 0;
        p.surfaceMat.uniforms.time.value = time;
        p.born = Math.min(1, (p.born || 0) + dt * 6);
        p.group.scale.setScalar(1 - (1 - p.born) ** 3);
      }
      if (!both) return;
      camera.updateMatrixWorld();
      list.forEach((p, i) => {
        const dest = list[1 - i];
        if (camera.position.clone().sub(p.pos).dot(p.normal) <= 0) return;
        const w = Math.max(4, Math.floor(size.x * 0.6)), h = Math.max(4, Math.floor(size.y * 0.6));
        if (p.rt.width !== w || p.rt.height !== h) p.rt.setSize(w, h);
        p.group.updateMatrixWorld(); dest.group.updateMatrixWorld();
        virtual.matrixWorld.copy(dest.group.matrixWorld).multiply(flip).multiply(inv.copy(p.group.matrixWorld).invert()).multiply(camera.matrixWorld);
        virtual.matrixWorldInverse.copy(virtual.matrixWorld).invert();
        virtual.projectionMatrix.copy(camera.projectionMatrix);
        // Plano oblíquo: corta o que fica atrás do portal de saída.
        plane.setFromNormalAndCoplanarPoint(dest.normal, dest.pos).applyMatrix4(virtual.matrixWorldInverse);
        clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
        const e = virtual.projectionMatrix.elements;
        q.x = (Math.sign(clip.x) + e[8]) / e[0];
        q.y = (Math.sign(clip.y) + e[9]) / e[5];
        q.z = -1; q.w = (1 + e[10]) / e[14];
        clip.multiplyScalar(2 / clip.dot(q));
        e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;

        const hidden = dest.group.visible; dest.group.visible = false; p.group.visible = false;
        renderer.setRenderTarget(p.rt);
        renderer.render(scene, virtual);
        renderer.setRenderTarget(null);
        dest.group.visible = hidden; p.group.visible = true;
      });
      list.forEach((p) => { p.surfaceMat.uniforms.linked.value = 1; });
    }

    // Se o corpo encostou num portal indo para dentro dele, leva para o outro.
    function traverse(body) {
      if (!list[0].active || !list[1].active) return null;
      for (let i = 0; i < 2; i++) {
        const a = list[i], b = list[1 - i], n = a.normal;
        const into = -body.vel.dot(n);
        if (n.y > 0.5) {
          if (Math.hypot(body.pos.x - a.pos.x, body.pos.z - a.pos.z) > 0.75) continue;
          if (body.pos.y - a.pos.y > Math.max(0.08, into / 40) || into < -0.1) continue;
        } else {
          const side = Math.abs(n.x) > 0.5 ? 'z' : 'x', depth = side === 'z' ? 'x' : 'z';
          const dist = (body.pos[depth] - a.pos[depth]) * n[depth];
          if (Math.abs(body.pos[side] - a.pos[side]) > W / 2 - 0.1) continue;
          if (dist < 0 || dist > body.hw + 0.12 || into < 0.5) continue;
          if (body.pos.y < a.pos.y - H / 2 - 0.25 || body.pos.y > a.pos.y + 0.4) continue;
        }
        const speed = Math.max(body.vel.length(), b.normal.y > 0.5 ? 7 : 3.5);
        if (b.normal.y > 0.5) {
          body.pos.copy(b.pos); body.pos.y += 0.1;
        } else {
          body.pos.copy(b.pos).addScaledVector(b.normal, body.hw + 0.2);
          body.pos.y = b.pos.y - H / 2 + 0.02;
        }
        body.vel.copy(b.normal).multiplyScalar(speed);
        return { from: a, to: b };
      }
      return null;
    }

    return { list, place, clear, renderViews, traverse };
  }

  return { create, raycast, fit, W, H };
})();
