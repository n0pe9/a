// Capítulo 1: Subsolo dos Extraviados. Núcleo comum das oito fases.
// Cada fase registra { key, name, from, to, half, h, goal, hints, build, logic } em Chapter.defs.
const Chapter = (() => {
  const T = THREE;
  const defs = [];
  const FIRST = 8; // índice da primeira fase na lista geral de salas

  function build(kit) {
    const { scene, L, box, doorWall, room, lamp, sign, mesh, mat } = kit;
    L.chapter = defs.map((def, i) => {
      const at = (d) => def.from - d;
      const R = { def, at, index: FIRST + i, state: {} };
      const k = { ...kit, R, at,
        // Caixa com profundidade medida a partir da entrada da fase.
        slab: (x0, y0, d0, x1, y1, d1, kind, opts) => box(x0, y0, at(d1), x1, y1, at(d0), kind, opts),
        sign: (lines, x, y, d, w, h, ry, opts) => sign(scene, lines, x, y, at(d), w, h, ry, opts),
        mesh: (geo, m, x, y, d) => mesh(geo, m, x, y, at(d), scene),
        lamp: (x, y, d, c, i2, r) => lamp(x, y, at(d), c, i2, r),
        glow: (color, o) => new T.MeshBasicMaterial({ color, ...o }),
        actor: (model, x, y, d, ry = 0) => { model.position.set(x, y, at(d)); model.rotation.y = ry; scene.add(model); return model; },
        // Encomenda que o jogador carrega.
        parcel: (id, name, clue, color, x, y, d, text) => {
          const g = new T.Group();
          mesh(new T.BoxGeometry(0.56, 0.5, 0.56), mat(color), 0, 0.25, 0, g);
          mesh(new T.BoxGeometry(0.58, 0.52, 0.1), mat(0xe8d9a8), 0, 0.25, 0, g);
          const tag = mesh(new T.PlaneGeometry(0.5, 0.2), new T.MeshBasicMaterial({ map: kit.label(text, { w: 300, h: 120, size: 34, bg: '#fff' }) }), 0, 0.3, 0.292, g);
          const back = tag.clone(); back.position.z = -0.292; back.rotation.y = Math.PI; g.add(back);
          const it = kit.item(id, name, g, x, y, at(d), 0.28, 0.52, scene);
          it.clue = clue; it.room = R.index; L.extraItems.push(it);
          return it;
        },
      };
      if (!def.ownShell) room(def.to, def.from, def.half, def.h, def.kind || 'white');
      const next = defs[i + 1];
      R.door = doorWall(def.to, Math.max(def.half, next ? next.half : 6), Math.max(def.h, next ? next.h : 7), def.exitKind || 'white');
      sign(scene, [`FASE ${i + 1}: ${def.name}`, def.tag], def.signX ?? 3.6, 3.4, def.to + 0.27, 3.6, 1.3, 0);
      def.build(k, R);
      return R;
    });
  }

  function create(ctx) {
    const { level, g, say, once, temper, bostal, portals, player } = ctx;
    const api = { ...ctx,
      // Encerra a fase registrando como ela foi resolvida.
      solve(R, kind, lines) {
        if (g.how[R.def.key]) return;
        g.how[R.def.key] = kind;
        if (kind === 'bostal') bostal(3); else temper.add(-10);
        Sfx.play.ok(); ctx.openDoor(R.door); ctx.drawTasks();
        lines.forEach((l, i) => say(l[1], l[0], { now: i === 0 }));
      },
      // Há linha de visão entre dois pontos?
      sees(a, b) {
        const d = b.clone().sub(a), len = d.length();
        const hit = Portals.raycast(level.solids, a, d.normalize(), { passGlass: true });
        return !hit || hit.dist > len - 0.35;
      },
      // Portal aberto no chão perto de um ponto (com o par ativo).
      floorPortal(x, z, r = 1) {
        const [a, b] = portals.list;
        if (!a.active || !b.active) return null;
        return portals.list.find((p) => p.normal.y > 0.5 && Math.hypot(p.pos.x - x, p.pos.z - z) < r) || null;
      },
      // Move uma plataforma e leva junto quem está em cima dela.
      carry(s, dx, dy, dz) {
        const p = player.pos;
        const on = Math.abs(p.y - s.max.y) < 0.08 && player.vel.y < 0.2 && p.x > s.min.x - 0.25 && p.x < s.max.x + 0.25 && p.z > s.min.z - 0.25 && p.z < s.max.z + 0.25;
        for (const v of [s.min, s.max, s.mesh.position]) { v.x += dx; v.y += dy; v.z += dz; }
        if (on) { p.x += dx; p.z += dz; p.y = s.max.y + 1e-4; }
      },
    };
    const rooms = level.chapter;
    for (const R of rooms) R.run = R.def.logic(api, R);

    const current = () => rooms[g.room - FIRST] || null;
    const solved = (R) => !!g.how[R.def.key];
    let stay = 0, hinted = 0;

    function enter(index, fresh) {
      stay = 0; hinted = 0;
      const R = rooms[index - FIRST];
      if (!R) return;
      if (!solved(R)) R.run.enter?.(fresh);
      if (fresh && !solved(R)) {
        ctx.card(index === FIRST ? 'CAPÍTULO 1: SUBSOLO DOS EXTRAVIADOS' : `FASE ${index - FIRST + 1} DE ${rooms.length}`, R.def.name);
        R.def.intro.forEach(([who, text]) => say(text, who));
        if (R.def.talk) temper.converse(R.def.talk);
      }
      ctx.drawTasks();
    }
    function update(dt) {
      const R = current();
      for (const q of rooms) if (q !== R) q.run.idle?.(dt);
      if (!R) return;
      R.run.always?.(dt);
      if (solved(R)) return;
      R.run.update?.(dt);
      // Quem demora ganha uma dica, e depois outra mais direta.
      stay += dt;
      if (hinted < R.def.hints.length && stay > 100 * (hinted + 1) && ctx.quiet()) say(R.def.hints[hinted++], 'IA');
    }
    function target(near) { const R = current(); return R ? R.run.target?.(near, solved(R)) || null : null; }
    function kickables() { const R = current(); return R && !solved(R) ? R.run.kickables?.() || [] : []; }
    function goals() {
      const R = current();
      return R && [`Fase ${R.index - FIRST + 1}/${rooms.length}: ${R.def.name}`, solved(R) ? 'Siga pela porta' : R.def.goal(R)];
    }
    return { enter, update, target, kickables, goals, rooms, solved };
  }

  return { defs, build, create, FIRST };
})();
