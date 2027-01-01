// Salas novas do prólogo: vão orçamentário, reunião, clima organizacional e a sala da Dóris.
const Rooms = (() => {
  const T = THREE;

  function build(kit) {
    const { scene, L, box, doorWall, room, lamp, sign, mesh, mat, person, canvasTex, section } = kit;
    const glow = (color) => new T.MeshBasicMaterial({ color });
    const scrawl = (lines, x, y, z, ry, w = 3) => {
      const tex = canvasTex(512, 256, (c) => {
        c.fillStyle = '#7a1f14'; c.font = '52px "Comic Sans MS", cursive'; c.textAlign = 'center';
        lines.forEach((l, i) => { c.save(); c.translate(256, 80 + i * 74); c.rotate((i % 2 ? 1 : -1) * 0.04); c.fillText(l, 0, 0, 490); c.restore(); });
      });
      const m = mesh(new T.PlaneGeometry(w, w / 2), new T.MeshBasicMaterial({ map: tex, transparent: true }), x, y, z, scene);
      m.rotation.y = ry;
    };

    // Painel holográfico que desce do teto no saguão.
    L.holo = mesh(new T.PlaneGeometry(2.6, 1.7), new T.MeshBasicMaterial({ transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false, map: canvasTex(640, 420, (c) => {
      c.fillStyle = 'rgba(20,110,210,.72)'; c.fillRect(0, 0, 640, 420);
      c.fillStyle = 'rgba(100,58,22,.6)'; c.beginPath(); c.arc(540, 90, 52, 0, 7); c.arc(590, 150, 18, 0, 7); c.fill();
      c.fillStyle = '#e4f6ff'; c.font = '30px "Comic Sans MS", cursive';
      ['AFAZERES DO VOLUNTÁRIO 02', '[ ] Assinar o termo (não adianta ler)', '[ ] Pegar leite na contenção', '[ ] Não incendiar o Cubo (de novo)', '[ ] Entregar o abaixo-assinado', '[ ] Lembrar onde deixou a carta'].forEach((l, i) => c.fillText(l, 24, 56 + i * 62, 590));
    }) }), 0, 6, -7.6, scene);
    L.holo.visible = false;
    scrawl(['O VALE-REFEIÇÃO', 'É MENTIRA', '— Vol. 01'], 3.98, 2.2, -7.6, -Math.PI / 2);

    // ---------- Teste 02: o vão orçamentário ----------
    box(-8.5, 9, -30.25, 8.5, 13, -29.75);                       // completa a parede alta
    box(-8.5, -0.5, -36.5, 8.5, 0, -30, 'floor');
    box(-8.5, -0.5, -50, 8.5, 0, -44, 'dark');
    box(-8.5, -4.5, -36.5, 8.5, -0.5, -36.1, 'dark'); box(-8.5, -4.5, -44.1, 8.5, -0.5, -43.7, 'dark');
    box(-8.5, -5, -44, 8.5, -4.5, -35, 'dark');
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-8.5, -8] : [8, 8.5];
      box(a, 0, -35, b, 13, -30, 'white'); box(a, -4.5, -50, b, 13, -35, 'dark');
    }
    box(-8.5, 13, -50, 8.5, 13.5, -30, 'dark');
    L.pitDoor = doorWall(-50, 8, 13, 'dark');
    const coffee = mesh(new T.PlaneGeometry(16, 7.6), mat(0x3a1d0c, { emissive: 0x140800 }), 0, -2.6, -40.2, scene); coffee.rotation.x = -Math.PI / 2;
    box(-8, 8.6, -33, -5.5, 9, -30, 'dark');                     // varanda alta
    lamp(0, 12, -33, 0xffffff, 0.5, 26); lamp(0, 9, -46, 0xffffff, 0.45, 24);
    sign(scene, ['TESTE 02: VÃO ORÇAMENTÁRIO', 'Caia de alto. Saia rápido.'], 3.6, 2.4, -30.3, 3.6, 1.5, Math.PI);
    sign(scene, ['VARANDA DA DIRETORIA', 'acesso restrito a quem não precisa'], -6.75, 8.8, -33.02, 2.4, 0.38, Math.PI, { size: 38, bg: '#0d3b78', fg: '#bfe6ff' });
    sign(scene, ['CAFÉ DE 1998', 'Não nade. Não beba.'], 7.98, 1.6, -37, 2.2, 0.9, -Math.PI / 2, { bg: '#5a2f14', fg: '#ffe2b8' });
    L.totem = box(3.2, 0, -34.95, 4.8, 9.2, -34.6, 'dark', { portal: false });
    L.totem.mesh.material = new T.MeshLambertMaterial({ map: canvasTex(128, 736, (c) => {
      c.fillStyle = '#123f7a'; c.fillRect(0, 0, 128, 736); c.fillStyle = '#ffd400'; c.fillRect(0, 0, 128, 90);
      c.fillStyle = '#fff'; c.font = '52px Impact, sans-serif'; c.textAlign = 'center';
      'VISTA A CAMISA'.split('').forEach((l, i) => c.fillText(l, 64, 150 + i * 42));
    }) });
    L.totem.mesh.geometry = new T.BoxGeometry(1.6, 9.2, 0.35);

    // ---------- Teste 03: a reunião que podia ser um e-mail ----------
    room(-66, -50, 7, 6, 'white');
    L.meetDoor = doorWall(-66, 7, 6, 'white');
    lamp(0, 5.4, -54, 0xfff4dd, 0.45, 18); lamp(0, 5.4, -62, 0xfff4dd, 0.45, 18);
    box(-2, 0, -60, 2, 0.8, -56, 'dark');
    for (const [x, z, ry, c] of [[-2.5, -57, 1, 0x556677], [-2.5, -59, 1, 0x775544], [2.5, -57, -1, 0x446655], [2.5, -59, -1, 0x665577]]) {
      const p = person(c); p.position.set(x, -0.25, z); p.rotation.y = ry * Math.PI / 2; p.rotation.z = ry * 0.06; scene.add(p);
    }
    L.speaker = person(0x1e3f8a); L.speaker.position.set(4, 0, -63.5); scene.add(L.speaker);
    sign(scene, ['SLIDE 1 DE 412', 'Agenda da agenda'], 4, 3.2, -65.7, 3.2, 1.8, 0, { bg: '#fff', fg: '#123f7a' });
    L.projector = mesh(new T.BoxGeometry(0.5, 0.4, 0.5), mat(0x2b2f35), -6.75, 1.4, -54, scene);
    mesh(new T.SphereGeometry(0.1, 12, 10), glow(0xff3030), -6.5, 1.4, -54, scene);
    L.beamFrom = new T.Vector3(-6.45, 1.4, -54);
    L.receptor = box(-7, 3.6, -62.6, -6.75, 4.8, -61.4, 'dark', { portal: false });
    L.receptor.mesh.material = mat(0x443333);
    sign(scene, ['ATENÇÃO DO DIRETOR', '(aponte o laser aqui)'], -6.98, 5.3, -62, 2.6, 0.7, Math.PI / 2);
    sign(scene, ['TESTE 03: REUNIÃO', 'Só acaba se o diretor acordar'], -4, 3.2, -65.7, 3.2, 1.4);
    sign(scene, ['PONTEIRO LASER', 'atravessa portais e paciência'], -6.98, 2.3, -54, 2.4, 0.7, Math.PI / 2);

    // ---------- Teste 04: clima organizacional ----------
    room(-120, -104, 8, 7, 'white');
    box(-9.5, 6, -104.25, 9.5, 7, -103.75);
    L.moodDoor = doorWall(-120, 8, 7, 'white');
    lamp(0, 6.3, -108, 0xffe6ee, 0.5, 20); lamp(0, 6.3, -116, 0xffe6ee, 0.5, 20);
    box(5, 0, -114, 8, 3.2, -109, 'dark');
    box(-8, 0, -114.1, -4, 2.6, -113.9, 'glass'); box(-4.1, 0, -119.75, -3.9, 2.6, -114.1, 'glass');
    L.speakers = [[-7.7, 1.6, -107.5, 1], [7.7, 4.7, -112, -1], [-7.7, 1.6, -117, 1]].map(([x, y, z, d]) => {
      const grp = new T.Group(); grp.position.set(x, y, z); grp.rotation.y = d * Math.PI / 2; scene.add(grp);
      mesh(new T.BoxGeometry(0.8, 1.2, 0.5), mat(0x191c20), 0, 0, 0, grp);
      const cone = mesh(new T.CylinderGeometry(0.28, 0.16, 0.12, 18), mat(0xff4f9a, { emissive: 0x661133 }), 0, -0.18, 0.28, grp); cone.rotation.x = Math.PI / 2;
      mesh(new T.CylinderGeometry(0.12, 0.08, 0.1, 14), mat(0xffd400), 0, 0.34, 0.28, grp).rotation.x = Math.PI / 2;
      return { group: grp, cone, on: true, pos: new T.Vector3(x, y - 1.6, z) };
    });
    L.mat = new T.Vector3(0, 0, -116);
    L.matMesh = mesh(new T.CylinderGeometry(1.1, 1.1, 0.05, 30), mat(0xff8fc0), 0, 0.025, -116, scene);
    sign(scene, ['TESTE 04: CLIMA ORGANIZACIONAL', 'Fique zen no tapete. É uma ordem.'], 4.2, 3.4, -119.72, 4.2, 1.4, 0, { bg: '#ffd0e4' });
    L.dial = new T.Group(); L.dial.position.set(0, 4.5, -119.7); scene.add(L.dial);
    mesh(new T.CircleGeometry(1.1, 40), new T.MeshBasicMaterial({ map: canvasTex(256, 256, (c) => {
      c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256);
      [['#45c06a', Math.PI, 1.2], ['#ffd23c', Math.PI * 1.2, 1.7], ['#e02b2b', Math.PI * 1.7, 2]].forEach(([col, a, b]) => { c.strokeStyle = col; c.lineWidth = 34; c.beginPath(); c.arc(128, 140, 84, a, Math.PI * b); c.stroke(); });
      c.fillStyle = '#222'; c.font = '30px Impact'; c.textAlign = 'center'; c.fillText('HUMOR', 128, 205);
    }) }), 0, 0, 0, L.dial);
    L.needle = new T.Group(); L.needle.position.set(0, -0.1, 0.03); L.dial.add(L.needle);
    mesh(new T.BoxGeometry(0.06, 0.8, 0.02), mat(0x111111), 0, 0.36, 0, L.needle);

    // ---------- Sala da Dóris (fica depois do capítulo 1) ----------
    section(-240, () => {
    room(-136, -120, 6, 7, 'dark');
    box(-8.5, 0, -120.2, -6.5, 7, -119.8, 'dark');
    L.dorisDoor = doorWall(-136, 6, 7, 'dark');
    lamp(0, 6, -126, 0x7fb8ff, 0.7, 18); lamp(0, 4.6, -129.8, 0xffb060, 0.7, 12);
    box(-1.7, 0, -133.4, 1.7, 1.1, -131.4, 'dark');
    for (let i = 0; i < 150; i++) {                              // cartas nunca entregues
      const a = Math.random() * 6.3, r = 1.6 + Math.random() * 3.6;
      const m = mesh(new T.PlaneGeometry(0.34, 0.22), mat([0xf3ead0, 0xe7dcc0, 0xfff7df][i % 3], { side: T.DoubleSide }), Math.cos(a) * r, 0.02 + Math.random() * 0.1, -131 + Math.sin(a) * r, scene);
      m.rotation.set(-Math.PI / 2 + Math.random() * 0.3, 0, Math.random() * 6);
    }
    const d = L.doris = new T.Group(); d.position.set(0, 2.5, -132.3); scene.add(d);
    mesh(new T.BoxGeometry(1.7, 1.35, 1.1), mat(0xc9bfa2), 0, 0, 0, d);        // monitor de tubo
    mesh(new T.BoxGeometry(1.1, 0.9, 0.5), mat(0xa89e82), 0, 0, -0.75, d);
    mesh(new T.CylinderGeometry(0.16, 0.3, 0.8, 12), mat(0x77705c), 0, -1.0, 0, d);
    mesh(new T.BoxGeometry(0.5, 0.16, 0.05), mat(0xffd400), 0, -0.58, 0.57, d);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {       // braços de gavetas de arquivo
      const b = mesh(new T.BoxGeometry(0.75, 0.42, 0.7), mat(0x66727c), s * (1.35 + i * 0.62), 0.5 + Math.sin(i * 1.2) * 0.5, -0.3, d); b.rotation.z = s * (0.25 + i * 0.16);
    }
    const faceCanvas = document.createElement('canvas'); faceCanvas.width = 256; faceCanvas.height = 192;
    const faceTex = new T.CanvasTexture(faceCanvas);
    mesh(new T.PlaneGeometry(1.35, 1), new T.MeshBasicMaterial({ map: faceTex }), 0, 0.05, 0.56, d);
    L.setFace = (face, color = '#7dffb0') => {
      const c = faceCanvas.getContext('2d');
      c.fillStyle = '#06140c'; c.fillRect(0, 0, 256, 192);
      c.fillStyle = color; c.font = 'bold 76px monospace'; c.textAlign = 'center'; c.fillText(face, 128, 122);
      c.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < 192; y += 6) c.fillRect(0, y, 256, 2);
      faceTex.needsUpdate = true;
    };
    L.setFace(':|');
    scrawl(['ENTREGA', 'EM MÃOS'], -5.98, 2.4, -126, Math.PI / 2);

    });

    // ---------- cartas e gato ----------
    const env = canvasTex(128, 84, (c) => { c.fillStyle = '#f6ecd0'; c.fillRect(0, 0, 128, 84); c.strokeStyle = '#a33'; c.lineWidth = 5; c.strokeRect(3, 3, 122, 78); c.beginPath(); c.moveTo(4, 4); c.lineTo(64, 48); c.lineTo(124, 4); c.stroke(); });
    L.letters = Story.letters.map((data) => {
      const m = mesh(new T.PlaneGeometry(0.5, 0.33), new T.MeshBasicMaterial({ map: env, side: T.DoubleSide }), data.at[0], data.at[1] + 0.35, data.at[2], scene);
      return { data, mesh: m, pos: new T.Vector3(...data.at), got: false };
    });
    L.cat = makeCat(mesh, mat); scene.add(L.cat);
  }

  function makeCat(mesh, mat) {
    const c = new T.Group(), fur = mat(0x2b2b30), eye = new T.MeshBasicMaterial({ color: 0xd9ff5a });
    mesh(new T.BoxGeometry(0.26, 0.3, 0.34), fur, 0, 0.17, 0, c);
    mesh(new T.BoxGeometry(0.24, 0.21, 0.2), fur, 0, 0.42, 0.14, c);
    for (const s of [-1, 1]) {
      mesh(new T.ConeGeometry(0.055, 0.12, 4), fur, s * 0.075, 0.57, 0.13, c);
      mesh(new T.BoxGeometry(0.04, 0.04, 0.01), eye, s * 0.055, 0.44, 0.245, c);
      mesh(new T.BoxGeometry(0.07, 0.1, 0.08), mat(0xe8e8e8), s * 0.07, 0.05, 0.18, c);
    }
    c.tail = mesh(new T.BoxGeometry(0.05, 0.4, 0.05), fur, 0.1, 0.34, -0.2, c);
    return c;
  }

  return { build };
})();
