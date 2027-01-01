// Repartição Pública: três carimbos em círculo e boletos que perseguem o devedor.
const Office = (() => {
  const T = THREE;

  function create(ctx) {
    const { scene, level, portals, player, g, say, once, bostal, burst, flash, done } = ctx;
    const heard = new Set();
    const stamps = new Set();
    const bills = [];
    const face = Level.label(['BOLETO', 'R$ 1,00 + juros', '|||| ||| || |||||'], { w: 256, h: 160, bg: '#fff6b0', size: 30, font: 'monospace' });
    const state = { debt: 0, stolen: false, spawn: 1, order: [] };

    const inside = () => player.pos.z < -81 && player.pos.z > -104;

    // ---------- guichês ----------
    function give(key) {
      stamps.add(key); state.order.push(key);
      Sfx.play.kick(); ctx.shake(0.12); flash('#ffffff', 0.2);
      ctx.drawTasks();
      if (stamps.size < 3) return;
      done.stamps = true; ctx.drawTasks();
      g.how.office = state.stolen ? 'bostal' : 'certo';
      say('Três carimbos. Seu formulário agora é válido até ontem. A porta está aberta.', 'IA', { now: true });
      ctx.openDoor(level.officeDoor);
      ctx.temper.converse('stamps');
      clear();
    }

    function talk(key) {
      heard.add(key);
      const had = stamps.size;
      answer(key);
      if (stamps.size === had) ctx.temper.react('clerk', 7, { every: 6 });
    }
    function answer(key) {
      const clerk = `GUICHÊ ${key}`;
      if (stamps.has(key)) { say('Já carimbei. Carimbar duas vezes é crime ou hora extra.', clerk, { now: true }); return; }
      if (key === 'B') {
        if (heard.has('A') && heard.has('C')) {
          say('O A pede o C, o C pede o B... Tá. Carimbo só para você sumir daqui.', clerk, { now: true });
          give('B');
        } else say('Só carimbo com o carimbo do A. Regra nova, de amanhã.', clerk, { now: true });
      } else if (key === 'C') {
        if (stamps.has('B')) { say('Carimbo do B? Milagre. Autenticado, sem olhar.', clerk, { now: true }); give('C'); }
        else say('Autentico só o que o B já carimbou.', clerk, { now: true });
      } else if (stamps.has('C')) {
        say('Autenticado pelo C? Então protocolo. A contragosto.', clerk, { now: true }); give('A');
      } else say('Protocolo precisa da autenticação do C. Próximo!', clerk, { now: true });
    }

    function selfStamp() {
      state.stolen = true;
      const stamp = level.items.find((i) => i.id === 'stamp');
      stamp.held = false; stamp.gone = true; stamp.mesh.visible = false; g.held = null;
      bostal(3);
      say('Você carimbou o próprio formulário, três vezes, na testa do sistema. Isso é falsificação. Ou gestão.', 'IA', { now: true });
      for (const key of ['A', 'B', 'C']) if (!stamps.has(key)) give(key);
    }

    function target() {
      if (done.stamps || !g.petition) return null;
      const p = player.pos;
      for (const [key, v] of Object.entries(level.counters)) {
        if (Math.hypot(p.x - v.x, p.z - v.z) > 1.8 || Math.abs(p.y - v.y) > 1.2) continue;
        if (g.held?.id === 'stamp') return { text: 'carimbar você mesmo (ilegal)', run: selfStamp };
        return { text: `falar com o guichê ${key}`, run: () => talk(key) };
      }
      return null;
    }

    // ---------- boletos ----------
    function spawn() {
      const m = new T.Mesh(new T.PlaneGeometry(0.62, 0.39), new T.MeshBasicMaterial({ map: face, side: T.DoubleSide }));
      m.position.copy(level.printer);
      scene.add(m);
      bills.push({ mesh: m, age: 0 });
      Sfx.play.pick(); burst(level.printer, 0xffd400, 6);
    }
    function remove(i) {
      const [b] = bills.splice(i, 1);
      scene.remove(b.mesh); b.mesh.geometry.dispose(); b.mesh.material.dispose();
    }
    function clear() { while (bills.length) remove(0); }

    // Boleto que passa perto de um portal aberto é despachado para outro endereço.
    function swallowed(pos) {
      const [a, b] = portals.list;
      if (!a.active || !b.active) return null;
      return portals.list.find((p) => (p.normal.y > 0.5
        ? Math.hypot(pos.x - p.pos.x, pos.z - p.pos.z) < 0.8 && pos.y - p.pos.y < 2
        : pos.distanceTo(p.pos) < 0.95)) || null;
    }

    function charge() {
      state.debt++; g.slow = 1.6;
      ctx.temper.react('bill', 9, { every: 7 });
      Sfx.play.fail(); ctx.shake(0.25); flash('#d01010', 0.45);
      if (state.debt % 3 === 0 && state.order.length) {
        stamps.delete(state.order.pop());
        say('Nome negativado! Um carimbo foi cassado por inadimplência.', 'IA', { now: true });
      } else once('debt', 'Você foi cobrado. Juros de 400% ao mês, compostos e mal-humorados. Use um portal para despachar os boletos.', 'IA', { now: true });
      ctx.drawTasks();
    }

    const aim = new T.Vector3();
    function update(dt) {
      g.slow = Math.max(0, g.slow - dt);
      if (!g.petition || done.stamps) return;
      if (!inside()) { clear(); state.spawn = 1; return; }
      once('office', 'Repartição Pública. Cada guichê exige o carimbo de outro. Visite todos e prove que é um círculo.');
      once('bills', 'Seus boletos atrasados chegaram. Eles têm pernas. Não, pior: têm prazo.');
      state.spawn -= dt;
      if (state.spawn <= 0 && bills.length < 3) { spawn(); state.spawn = 4; }
      const speed = 1.15 + Math.min(g.bostal, 8) * 0.07;
      for (let i = bills.length - 1; i >= 0; i--) {
        const b = bills[i], pos = b.mesh.position;
        b.age += dt;
        aim.set(player.pos.x, player.pos.y + 1.2, player.pos.z).sub(pos);
        const dist = aim.length();
        pos.addScaledVector(aim.normalize(), speed * dt);
        pos.y += Math.sin(b.age * 7) * 0.004;
        b.mesh.lookAt(player.pos.x, player.pos.y + 1.4, player.pos.z);
        b.mesh.rotateZ(Math.sin(b.age * 9) * 0.25);
        const portal = swallowed(pos);
        if (portal) {
          burst(pos, portal.color, 16); Sfx.play.warp(); remove(i); state.spawn = Math.max(state.spawn, 5);
          once('ship', 'Boleto despachado por portal. O vizinho vai adorar.', 'IA', { now: true });
        } else if (dist < 0.55) {
          remove(i); state.spawn = Math.max(state.spawn, 3); charge();
        }
      }
    }

    return {
      update, target, bills, stamps,
      restore(debt, stolen) { state.debt = debt; state.stolen = stolen; },
      get debt() { return state.debt; },
      get stolen() { return state.stolen; },
    };
  }

  return { create };
})();
