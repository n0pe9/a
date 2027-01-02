// Teclado, mouse, toque e botões dos menus.
(() => {
  const { $, canvas, level, portals, keys, stick, g, SAVE, say, temper, target, shoot, freeKick, respawn, closePaper,
    closeTerm, signPaper, checkRead, toSpawn, load, restore, bag } = Game;

  const isTouch = matchMedia('(pointer: coarse)').matches;
  function lock() {
    if (isTouch || !canvas.requestPointerLock) return;
    try { canvas.requestPointerLock()?.catch?.(() => {}); } catch (e) { /* segue com arrastar para olhar */ }
  }
  function turn(dx, dy, s) {
    if (Game.cine.active) return;
    g.yaw -= dx * s;
    g.pitch = Math.max(-1.5, Math.min(1.5, g.pitch - dy * s));
  }
  function use() { if (g.mode === 'play' && !Game.cine.active) target()?.run(); }
  function pause(on) {
    if (g.mode === 'start' || g.mode === 'end') return;
    g.mode = on ? 'pause' : 'play';
    $('pause').hidden = !on;
    for (const k in keys) keys[k] = false;
    Sfx.pauseVoice(on);
    if (on) document.exitPointerLock?.(); else lock();
  }

  let drag = null, wasLocked = false;
  canvas.addEventListener('pointerdown', (e) => {
    if (g.mode !== 'play') return;
    if (e.pointerType === 'mouse') {
      const locked = document.pointerLockElement === canvas;
      if (e.button === 2) shoot(1);
      else if (locked) shoot(0);
      else { lock(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; }
    } else {
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 99 };
    }
  });
  addEventListener('pointermove', (e) => {
    if (g.mode !== 'play') return;
    if (document.pointerLockElement === canvas) { turn(e.movementX, e.movementY, 0.0023); return; }
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    turn(dx, dy, 0.005);
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.type === 'pointerup' && drag.moved < 6 && document.pointerLockElement !== canvas) shoot(0);
    drag = null;
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === canvas;
    if (!locked && wasLocked && g.mode === 'play') pause(true);
    wasLocked = locked;
  });
  addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault(); bag(g.mode !== 'bag'); return; }
    if (g.mode === 'bag') { if (e.code === 'Escape') bag(false); return; }
    if (g.mode === 'read') { if (e.code === 'Escape') closePaper(); return; }
    if (e.code === 'Escape') pause(g.mode === 'play');
    if (g.mode !== 'play') return;
    if (e.code === 'KeyE') use();
    if (e.code === 'KeyV') freeKick();
    if (/^(Digit|Numpad)[123]$/.test(e.code)) temper.choose(+e.code.slice(-1) - 1);
    if (e.code === 'KeyQ') shoot(0);
    if (e.code === 'KeyF') shoot(1);
    if (e.code === 'KeyR') portals.clear();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  const stickEl = $('stick'), knob = stickEl.firstElementChild;
  let stickId = null;
  function moveStick(e) {
    const r = stickEl.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / 50, y = (e.clientY - r.top - r.height / 2) / 50;
    const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l;
    stick.x = x; stick.y = y;
    knob.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
  }
  stickEl.addEventListener('pointerdown', (e) => { stickId = e.pointerId; stickEl.setPointerCapture(e.pointerId); moveStick(e); });
  stickEl.addEventListener('pointermove', (e) => { if (e.pointerId === stickId) moveStick(e); });
  const releaseStick = () => { stickId = null; stick.x = stick.y = 0; knob.style.transform = ''; };
  stickEl.addEventListener('pointerup', releaseStick);
  stickEl.addEventListener('pointercancel', releaseStick);
  const padUp = () => { keys.KeyC = false; };
  $('touch').querySelector('[data-pad=breathe]').addEventListener('pointerup', padUp);
  $('touch').querySelector('[data-pad=breathe]').addEventListener('pointercancel', padUp);
  const pads = { kick: freeKick, breathe: () => { keys.KeyC = true; }, blue: () => shoot(0), orange: () => shoot(1), use, jump: () => { keys.Space = true; setTimeout(() => { keys.Space = false; }, 120); } };
  document.querySelectorAll('[data-pad]').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); pads[b.dataset.pad](); }));

  document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
    b.blur();
    const act = b.dataset.act;
    if (act === 'pause') pause(true);
    if (act === 'bag') bag(true);
    if (act === 'mute') { Sfx.setMuted(!Sfx.state.muted); $('btn-mute').textContent = `Som: ${Sfx.state.muted ? 'não' : 'sim'}`; }
    if (act === 'voice') { Sfx.state.voice = !Sfx.state.voice; window.speechSynthesis?.cancel(); $('btn-voice').textContent = `Voz: ${Sfx.state.voice ? 'sim' : 'não'}`; }
  }));

  function begin() {
    Sfx.init();
    g.mode = 'play';
    $('start').hidden = true; $('hud').hidden = false;
    if (isTouch) { document.body.classList.add('touch'); $('touch').hidden = false; }
    lock();
  }
  const saved = load();
  if (saved) { $('btn-continue').hidden = false; $('btn-start').textContent = 'Recomeçar do zero'; }
  $('btn-continue').addEventListener('click', () => {
    $('btn-continue').blur(); begin(); restore(saved);
    say('Você cochilou no expediente. Vou fingir que não vi e descontar mesmo assim.');
  });
  $('btn-start').addEventListener('click', () => {
    $('btn-start').blur(); begin();
    Sfx.play.gear();
    g.wake = 4; $('lids').hidden = false; setTimeout(() => { $('lids').hidden = true; }, 4200);
    say('Bom dia, Valdir. Você esteve suspenso por [NÚMERO INVÁLIDO] dias.');
    say('Sua esposa mandou mensagem. Ela não disse "oi", só mandou um boleto e bloqueou o número.');
    say('Eu só vim entregar uma carta.', 'VALDIR');
    say('E não entregou. Por isso está aqui. A porta emperrou. O procedimento oficial é chutar três vezes.');
  });
  $('term-text').addEventListener('scroll', checkRead);
  setInterval(() => { if (g.mode === 'read') checkRead(); }, 500);
  $('btn-sign').addEventListener('click', () => { closeTerm(); signPaper(); });
  $('btn-term-close').addEventListener('click', () => { $('btn-term-close').blur(); closeTerm(); });
  $('btn-resume').addEventListener('click', () => { $('btn-resume').blur(); pause(false); });
  $('btn-letter').addEventListener('click', closePaper);
  $('btn-bag-close').addEventListener('click', () => { $('btn-bag-close').blur(); bag(false); });
  const wipe = () => { try { localStorage.removeItem(SAVE); } catch (e) { /* sem armazenamento */ } location.reload(); };
  $('btn-restart').addEventListener('click', wipe);
  $('btn-again').addEventListener('click', wipe);
  $('btn-checkpoint').addEventListener('click', () => {
    $('btn-checkpoint').blur();
    toSpawn(); portals.clear();
    for (const it of level.items) if (!it.gone && !it.held && it.id !== 'milk' && (it.clue || !g.solution)) respawn(it);
    pause(false);
  });

  Object.assign(Game, { lock, use });
})();
