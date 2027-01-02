// Colisão, travessia de portais e para onde o jogador olha.
(() => {
  const { T, level, portals, player, g } = Game;

  function overlaps(b, s) {
    return s.on && !s.ghost && b.pos.x + b.hw > s.min.x && b.pos.x - b.hw < s.max.x && b.pos.y + b.h > s.min.y && b.pos.y < s.max.y && b.pos.z + b.hw > s.min.z && b.pos.z - b.hw < s.max.z;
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

  Object.assign(Game, { overlaps, stepBody, eye, look });
})();
