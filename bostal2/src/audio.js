// Efeitos sintetizados (sem arquivos) e a voz do narrador.
const Sfx = (() => {
  let ctx, out, noiseBuf;
  const state = { muted: false, voice: true };

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      out = ctx.createGain(); out.gain.value = state.muted ? 0 : 0.5; out.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const hum = ctx.createOscillator(), g = ctx.createGain();
      hum.frequency.value = 55; g.gain.value = 0.04; hum.connect(g).connect(out); hum.start();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(f0, f1, dur, type = 'sine', vol = 0.3, when = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur);
  }

  function noise(dur, freq, vol = 0.4, type = 'lowpass') {
    if (!ctx) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur);
  }

  const play = {
    gear: () => { for (let i = 0; i < 6; i++) tone(140 - i * 9, 60, 0.18, 'square', 0.12, i * 0.16); },
    blue: () => tone(900, 220, 0.22, 'sawtooth', 0.18),
    orange: () => tone(600, 150, 0.22, 'sawtooth', 0.18),
    fail: () => tone(120, 70, 0.18, 'square', 0.2),
    warp: () => { tone(200, 900, 0.2, 'sine', 0.25); noise(0.25, 1800, 0.15, 'bandpass'); },
    swoosh: () => noise(0.22, 900, 0.2, 'bandpass'),
    kick: () => { tone(150, 40, 0.22, 'triangle', 0.6); noise(0.15, 500, 0.5); },
    pssh: () => noise(0.9, 3500, 0.25, 'highpass'),
    clang: () => { noise(0.4, 2500, 0.4, 'bandpass'); tone(300, 80, 0.5, 'square', 0.2); },
    ok: () => { tone(660, 660, 0.1, 'square', 0.12); tone(990, 990, 0.18, 'square', 0.12, 0.1); },
    pick: () => tone(300, 500, 0.08, 'triangle', 0.25),
    burn: () => noise(1.2, 900, 0.5),
    scream: () => { tone(700, 380, 0.5, 'sawtooth', 0.07); tone(730, 420, 0.5, 'sawtooth', 0.05, 0.05); },
    bark: () => { tone(420, 180, 0.12, 'sawtooth', 0.35); tone(460, 190, 0.12, 'sawtooth', 0.35, 0.2); },
    heart: () => { tone(62, 40, 0.14, 'sine', 0.5); tone(56, 36, 0.14, 'sine', 0.4, 0.17); },
    surge: () => { tone(90, 400, 0.5, 'sawtooth', 0.2); noise(0.5, 700, 0.3); },
    coach: () => { tone(520, 660, 0.12, 'square', 0.06); tone(660, 880, 0.16, 'square', 0.06, 0.13); },
    splash: () => { noise(0.6, 700, 0.5); tone(240, 60, 0.3, 'sine', 0.3); },
    purr: () => { for (let i = 0; i < 8; i++) tone(48, 40, 0.07, 'sawtooth', 0.14, i * 0.09); },
    glass: () => { noise(0.5, 5200, 0.45, 'highpass'); tone(2100, 900, 0.25, 'triangle', 0.12); },
    tick: () => tone(1250, 1100, 0.04, 'square', 0.08),
    warn: () => { tone(420, 420, 0.1, 'square', 0.14); tone(420, 420, 0.1, 'square', 0.14, 0.18); },
    crackle: () => noise(0.05, 3000, 0.12, 'highpass'),
  };

  let talking = null;
  function speak(text, { panic = false, whisper = false } = {}) {
    if (!state.voice || state.muted || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR';
    u.rate = panic ? 1.3 : whisper ? 0.8 : 1.02;
    u.pitch = panic ? 1.5 : whisper ? 0.6 : 0.9;
    u.volume = whisper ? 0.5 : 1;
    // Só conta como "falando" a voz que de fato começou.
    u.onstart = () => { talking = u; };
    u.onend = u.onerror = () => { if (talking === u) talking = null; };
    speechSynthesis.speak(u);
  }

  const speaking = () => !!talking && state.voice && !state.muted && speechSynthesis.speaking;
  // Pausa segura a fala no meio, sem jogar fora.
  function pauseVoice(on) { if (on) window.speechSynthesis?.pause(); else window.speechSynthesis?.resume(); }

  function setMuted(m) {
    state.muted = m;
    if (out) out.gain.value = m ? 0 : 0.5;
    if (m) window.speechSynthesis?.cancel();
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { ctx.suspend(); pauseVoice(true); } else { ctx.resume(); pauseVoice(false); }
  });

  return { init, play, speak, speaking, pauseVoice, setMuted, state };
})();
