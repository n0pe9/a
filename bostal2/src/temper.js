// Temperamento do Valdir: o pavio (0 a 100), o surto e as respostas em três tons.
const Temper = (() => {
  const NAMES = ['calmo', 'irritado', 'EM SURTO'];

  function create({ g, say, keys, shake, onSurge }) {
    const $ = (id) => document.getElementById(id);
    const st = { value: 20, surge: false, surges: 0, tones: { calm: 0, sarc: 0, rage: 0, mute: 0 }, count: 0, beat: 0 };
    const cool = {};
    let talk = null;

    const tier = () => (st.surge ? 2 : st.value >= 35 ? 1 : 0);

    function add(n) {
      st.value = Math.min(100, Math.max(0, st.value + n));
      if (!st.surge && st.value >= 80) {
        st.surge = true; st.surges++; shake(0.35); Sfx.play.surge(); onSurge();
      } else if (st.surge && st.value < 50) st.surge = false;
    }

    // Valdir comenta conforme o humor; cada assunto tem um intervalo mínimo.
    function react(topic, n = 0, opts = {}) {
      if (n) add(n);
      if (cool[topic] > g.time) return;
      cool[topic] = g.time + (opts.every || 9);
      say(Story.valdir[topic][tier()], 'VALDIR', { ...opts, bark: true });
    }

    function ask(def, pick, { timeout = 14 } = {}) {
      talk = { def, pick, left: timeout };
      $('talk').hidden = false;
      $('talk-options').replaceChildren(...def.a.map(([text], i) => {
        const b = document.createElement('button');
        b.textContent = `${i + 1}. ${text}`;
        b.className = ['calm', 'sarc', 'rage'][i];
        b.disabled = def.lock === i;
        if (b.disabled) b.textContent += ` (${def.lockText})`;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); choose(i); });
        return b;
      }));
    }
    function converse(key) {
      const def = Story.talks[key];
      say(def.q, def.who || 'IA', { then: () => ask(def, (i) => {
        const tone = ['calm', 'sarc', 'rage'][i];
        st.tones[tone]++; add([-12, 2, 24][i]);
        say(def.a[i][0], 'VALDIR', { reply: true });
        say(def.a[i][1], def.who || 'IA', { reply: true });
      }) });
    }
    function choose(i) {
      if (!talk || g.mode !== 'play' || i >= talk.def.a.length || talk.def.lock === i) return;
      const t = talk; close(); t.pick(i);
    }
    function close() { talk = null; $('talk').hidden = true; }

    function update(dt, { noise = 0 } = {}) {
      if (talk) {
        talk.left -= dt;
        if (talk.left <= 0) { close(); st.tones.mute++; say('Silêncio. Anotei como "concorda".'); }
      }
      // Respirar fundo: segura a tecla e conta até dez.
      g.breathing = !!keys.KeyC && g.mode === 'play';
      if (g.breathing) {
        add(-15 * Math.max(0, 1 - noise * 0.34) * dt); st.count += dt * 1.6;
      } else { st.count = 0; if (st.value > 20 && !noise) add(-0.7 * dt); }
      $('fuse-fill').style.width = `${st.value}%`;
      $('fuse').classList.toggle('surge', st.surge);
      $('fuse-name').textContent = `PAVIO: ${NAMES[tier()]}`;
      $('rage').style.opacity = st.surge ? 0.55 + 0.3 * Math.sin(g.time * 7) : Math.max(0, st.value - 50) / 120;
      if (st.surge && (st.beat -= dt) <= 0) { st.beat = 0.7; Sfx.play.heart(); }
    }

    function breathText() {
      const n = Math.floor(st.count) + 1;
      return n <= 10 ? `Respirando... ${n}` : 'Dez. Continuo aqui. Que pena.';
    }

    function profile() {
      // Conta o que ele respondeu e também o que ele fez.
      const rude = Object.values(g.how).filter((v) => v === 'bostal').length;
      const score = { ...st.tones, rage: st.tones.rage + st.surges + rude * 0.5, calm: st.tones.calm + (Object.keys(g.how).length - rude) * 0.25 };
      return Story.tones[Object.entries(score).sort((a, b) => b[1] - a[1])[0][0]];
    }

    return { st, tier, add, react, ask, converse, choose, close, update, breathText, profile, get talking() { return !!talk; } };
  }

  return { create };
})();
