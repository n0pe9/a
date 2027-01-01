// Lógica dos testes novos. Cada um tem o jeito certo e o jeito Bostal.
const Trials = (() => {
  const T = THREE;

  function create(ctx) {
    const { scene, level, portals, player, g, temper, say, once, bostal, burst, flash, shake, openDoor, loseLetter } = ctx;
    const how = g.how; // como cada teste foi resolvido: 'certo' ou 'bostal'
    const st = { totem: -1, lit: 0, drop: null, coach: 3, spoke: 0 };

    // ---------- Teste 02: cair de alto para atravessar ----------
    function kickTotem(surge) {
      if (st.totem >= 0) return;
      if (!surge) { temper.add(9); say('O totem nem balançou. Motivação é pesada. Talvez com mais raiva. Não que eu esteja sugerindo.', 'IA', { now: true }); return; }
      st.totem = 0; how.pit = 'bostal'; bostal(3);
      Sfx.play.clang(); shake(0.4);
      say('Você derrubou a cultura da empresa em cima do vão do orçamento. Infelizmente, tapou.', 'IA', { now: true });
    }
    function updatePit(dt) {
      if (st.totem >= 0 && st.totem < 1) {
        st.totem = Math.min(1, st.totem + dt * 0.9);
        const a = st.totem ** 2 * Math.PI / 2, m = level.totem.mesh;
        m.rotation.x = -a;
        m.position.set(4, Math.cos(a) * 4.6 - Math.sin(a) * 0.17, -34.85 - Math.sin(a) * 4.6);
        if (st.totem === 1) {
          Sfx.play.clang(); shake(0.6); burst(new T.Vector3(4, 0.2, -44), 0x999999, 40);
          level.totem.min.set(3.2, -0.4, -44.1); level.totem.max.set(4.8, 0, -36.3);
        }
      }
      if (player.pos.z < -44.3 && player.pos.y < 0.5 && player.ground && g.room === 3) {
        if (!how.pit) { how.pit = 'certo'; temper.react('fly', -10, { now: true }); say('Você voou. De forma segura, documentada e sem graça nenhuma. Parabéns.'); }
        openDoor(level.pitDoor);
      }
    }

    // ---------- Teste 03: laser por portais ----------
    const beams = Array.from({ length: 6 }, () => {
      const m = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 1), new T.MeshBasicMaterial({ color: 0xff2a2a }));
      m.visible = false; scene.add(m); return m;
    });
    const flip = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI);
    const hideBeams = () => beams.forEach((b) => { b.visible = false; });
    function trace(origin) {
      let from = origin.clone(), dir = new T.Vector3(1, 0, 0), end = null;
      beams.forEach((b) => { b.visible = false; });
      for (const beam of beams) {
        const hit = Portals.raycast(level.solids, from, dir, { passGlass: true });
        if (!hit) break;
        beam.visible = true;
        beam.position.copy(from).add(hit.point).multiplyScalar(0.5);
        beam.scale.z = hit.dist; beam.lookAt(hit.point);
        end = hit;
        const [a, b] = portals.list;
        if (!a.active || !b.active) break;
        const src = portals.list.find((p) => {
          if (p.normal.dot(hit.normal) < 0.9) return false;
          const l = hit.point.clone().sub(p.pos).applyQuaternion(p.group.quaternion.clone().invert());
          return Math.abs(l.z) < 0.1 && (l.x / 0.6) ** 2 + (l.y / 1.05) ** 2 < 1;
        });
        if (!src) break;
        const dst = src === a ? b : a;
        const q = dst.group.quaternion.clone().multiply(flip).multiply(src.group.quaternion.clone().invert());
        from = hit.point.clone().sub(src.pos).applyQuaternion(q).add(dst.pos).addScaledVector(dst.normal, 0.03);
        dir = dir.clone().applyQuaternion(q);
      }
      return end;
    }
    function endMeeting(kind) {
      how.meet = kind; beams.forEach((b) => { b.visible = false; });
      openDoor(level.meetDoor); Sfx.play.ok();
      if (kind === 'certo') {
        say('Hã? Quê? Aprovado. O que era? Aprovado.', 'DIRETOR', { now: true });
        say('Reunião encerrada em tempo recorde: dezenove anos. O laser no olho foi um toque humano.');
      } else {
        bostal(3);
        say('E no próximo sliiiiiiiide...', 'PALESTRANTE', { now: true });
        say('Você abriu um alçapão dimensional sob o palestrante. Ninguém na mesa notou. Dois aplaudiram.');
      }
      temper.react('meeting', -8);
    }
    function updateMeeting(dt) {
      const sp = level.speaker;
      if (st.drop) {
        st.drop.t += dt; sp.position.y -= dt * (2 + st.drop.t * 14); sp.rotation.x += dt * 4;
        if (sp.position.y < -6) { sp.visible = false; st.drop = null; }
      }
      if (how.meet || g.room !== 4) { if (!how.meet) beams.forEach((b) => { b.visible = false; }); return; }
      sp.rotation.y = Math.sin(g.time) * 0.4;
      st.spoke -= dt;
      if (st.spoke <= 0) { st.spoke = 13; if (ctx.quiet()) say(['Como vocês podem ver no slide que não abriu...', 'Vou ser breve. Parte um de quarenta.', 'Alguém quer fazer uma pergunta que alongue isto?'][Math.floor(g.time / 13) % 3], 'PALESTRANTE'); temper.add(4); }
      const end = trace(level.beamFrom);
      const lit = end && end.solid === level.receptor;
      level.receptor.mesh.material.emissive.setHex(lit ? 0xff2020 : 0x000000);
      st.lit = lit ? st.lit + dt : 0;
      if (st.lit > 1.6) { endMeeting('certo'); return; }
      const [a, b] = portals.list;
      if (a.active && b.active && portals.list.some((p) => p.normal.y > 0.5 && Math.hypot(p.pos.x - sp.position.x, p.pos.z - sp.position.z) < 0.95)) {
        st.drop = { t: 0 }; Sfx.play.scream(); endMeeting('bostal');
      }
    }

    // ---------- Teste 04: ficar calmo (ou o contrário) ----------
    const noise = () => (g.room === 7 && !how.mood ? level.speakers.filter((s) => s.on).length : 0);
    function unplug(s, kicked) {
      if (!s.on) return;
      s.on = false; s.cone.material.emissive.setHex(0); s.cone.material.color.setHex(0x444444);
      burst(s.group.position, 0xff4f9a, 16); Sfx.play[kicked ? 'clang' : 'pick'](); temper.add(-6);
      const left = noise();
      say(left ? `Um coach a menos. Restam ${left}. Eles se multiplicam se você agradecer.` : 'Silêncio. Agora segure C (ou o botão Respirar) em cima do tapete.', 'IA', { now: true });
    }
    function updateMood(dt) {
      const n = noise();
      level.needle.rotation.z = Math.PI / 2 - (temper.st.value / 100) * Math.PI;
      level.speakers.forEach((s, i) => { s.group.scale.setScalar(s.on && g.room === 7 ? 1 + Math.sin(g.time * 16 + i) * 0.035 : 1); });
      if (g.room !== 7 || how.mood) return;
      if (n && temper.st.value < 72) temper.add(n * 1.5 * dt);
      st.coach -= dt;
      if (n && st.coach <= 0) {
        st.coach = 8; Sfx.play.coach();
        if (ctx.quiet()) { say(Story.coach[Math.floor(g.time / 8) % Story.coach.length], 'COACH'); temper.react('coach', 3, { every: 22 }); }
      }
      const on = Math.hypot(player.pos.x - level.mat.x, player.pos.z - level.mat.z) < 1.1 && player.pos.y < 0.5;
      level.matMesh.material.color.setHex(on ? 0x9cffb8 : 0xff8fc0);
      if (!on) return;
      if (temper.st.surge) {
        how.mood = 'bostal'; bostal(3); flash('#ff2a2a', 0.7); shake(0.7); Sfx.play.clang();
        burst(level.dial.position, 0xff5533, 60); level.dial.rotation.z = 0.5;
        say('O medidor de clima EXPLODIU. Registrei como "pesquisa com alto engajamento".', 'IA', { now: true });
        openDoor(level.moodDoor);
      } else if (temper.st.value <= 8) {
        how.mood = 'certo';
        say('Zen absoluto. Ou desistência. O sensor não diferencia, e eu também nunca diferenciei.', 'IA', { now: true });
        openDoor(level.moodDoor);
      } else once('mat', 'O ponteiro precisa chegar ao verde extremo. Ou sair do mostrador, mas isso ninguém teve coragem.');
    }

    // ---------- Dóris ----------
    function decide() {
      const all = g.letters.size === Story.letters.length;
      const def = { ...Story.final, lock: all ? -1 : 2, lockText: `cartas extraviadas que faltam: ${Story.letters.length - g.letters.size}` };
      say(def.q, 'IA', { now: true, then: () => temper.ask(def, (i) => {
        g.ending = def.a[i][1];
        const end = Story.endings[g.ending];
        say(def.a[i][0], 'VALDIR', { now: true });
        end.out.forEach((t) => say(t, 'IA'));
        level.setFace({ demissao: ':)', promocao: ':(', greve: '>:D' }[g.ending], g.ending === 'promocao' ? '#ff8a5a' : '#7dffb0');
        temper.add(g.ending === 'greve' ? 10 : -25); Sfx.play.ok(); shake(0.3);
        openDoor(level.dorisDoor);
      }, { timeout: 1e9 }) });
    }
    function updateDoris() {
      level.doris.rotation.y = Math.atan2(player.pos.x - level.doris.position.x, player.pos.z - level.doris.position.z) * 0.6;
      level.doris.position.y = 2.5 + Math.sin(g.time * 0.9) * 0.05;
    }

    function target(near) {
      if (g.room === 7 && !how.mood) {
        const s = level.speakers.find((q) => q.on && near(q.pos, 2));
        if (s) return { text: 'tirar o coach da tomada', run: () => unplug(s) };
      }
      if (g.room === 16 && !g.ending && !temper.talking && near({ x: 0, y: 0, z: -369.8 }, 2.6)) {
        return g.lastLetter ? { text: 'decidir o destino da carta', run: decide } : { text: 'procurar no forro do sobretudo', run: () => loseLetter(decide) };
      }
      return null;
    }

    // Alvos que respondem ao chute nas salas novas.
    function kickables() {
      const list = [];
      if (g.room === 3) list.push({ x: 4, z: -34.8, r: 1.9, run: kickTotem });
      if (g.room === 4 && level.speaker.visible && !how.meet) list.push({ x: level.speaker.position.x, z: level.speaker.position.z, r: 1.8, run: () => { temper.add(6); say('Ótimo feedback! Vou incluir mais quarenta slides sobre ele.', 'PALESTRANTE', { now: true }); } });
      if (g.room === 7) level.speakers.forEach((s) => { if (s.on && Math.abs(player.pos.y - s.pos.y) < 1.5) list.push({ x: s.pos.x, z: s.pos.z, r: 1.9, run: () => unplug(s, true) }); });
      return list;
    }

    function update(dt) { updatePit(dt); updateMeeting(dt); updateMood(dt); updateDoris(); }

    return { trace, hideBeams, update, target, kickables, noise, st };
  }

  return { create };
})();
