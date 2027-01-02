// Narrador: a fila de falas (nenhuma é cortada) e a conduta Bostal.
(() => {
  const { $, g, drawTasks } = Game;

  const speech = { queue: [], left: 0, cur: null };

  // Nenhuma fala é cortada: tudo entra na fila e toca até o fim.
  function say(text, who = 'IA', opts = {}) {
    if (speech.cur?.text === text || speech.queue.some((q) => q.text === text)) return;
    const line = { text, who, opts };
    if (opts.reply) { let i = 0; while (speech.queue[i]?.opts.reply) i++; speech.queue.splice(i, 0, line); }
    // Fala urgente só passa à frente de avisos soltos, nunca no meio de uma conversa.
    else if (opts.now && !Game.cine?.active && !speech.queue.some((q) => q.opts.then || q.opts.reply || q.opts.talk)) speech.queue.unshift(line);
    else speech.queue.push(line);
  }
  function once(id, text, who, opts) { if (!g.said[id]) { g.said[id] = true; say(text, who, opts); } }
  const quiet = () => !speech.cur && !speech.queue.length && !Game.temper.talking;
  function updateSpeech(dt) {
    speech.left -= dt;
    if (speech.left > 0) return;
    const cur = speech.cur;
    if (cur) {
      // Espera a voz terminar (com um limite, para o caso de o navegador engasgar).
      if (cur.who === 'IA' && Sfx.speaking() && speech.left > -6) return;
      speech.cur = null;
      cur.opts.then?.();
    }
    if (Game.temper.talking) return; // a pergunta fica na tela até a resposta
    const next = speech.queue.shift();
    if (!next) { $('sub').textContent = ''; return; }
    speech.cur = next;
    const span = document.createElement('span'), name = document.createElement('em');
    name.textContent = (next.who === 'IA' && g.letters.has('l2') ? 'DÓRIS' : next.who) + ': ';
    name.className = next.who === 'VALDIR' ? 'valdir' : '';
    span.append(name, next.text);
    $('sub').replaceChildren(span);
    speech.left = 1.6 + next.text.length * 0.062;
    // A voz do narrador é só da IA; os outros falam por legenda.
    if (next.who === 'IA') Sfx.speak(next.text, { panic: g.bostal >= 4, whisper: next.opts.whisper });
  }

  function bostal(points = 1) {
    const before = g.bostal;
    g.bostal += points;
    if (before < 4 && g.bostal >= 4) say('Atenção: o RH foi acionado. Eu NÃO sou pago para isso. Aliás, eu não sou pago.', 'IA', { now: true });
    drawTasks();
  }

  Object.assign(Game, { speech, say, once, quiet, updateSpeech, bostal });
})();
