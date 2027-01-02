// Acontecimentos do prólogo: a porta da cela, o contribuinte, a fila e o Núcleo.
(() => {
  const { T, level, player, g, done, say, drawTasks, burst, flash, shake, setDoor, temper } = Game;

  function kickHit() {
    g.kicks++;
    g.jolt = 1;
    flash('#fff', 0.18);
    Sfx.play.kick(); shake(0.18); burst(new T.Vector3(0, 1, 0.2), 0x999999, 10);
    if (g.kicks < 3) { say(g.kicks === 1 ? 'A porta foi feita pelo menor preço da licitação.' : 'Mais um. A violência é o único protocolo homologado.', 'IA', { now: true }); return; }
    level.cellDoor.open = true; level.cellDoor.on = false;
    Sfx.play.clang(); shake(0.35); burst(new T.Vector3(0, 0.3, -0.5), 0x999999, 40);
    g.fallen = 0;
    temper.react('door', 6, { now: true });
    say('Porta aberta. O valor será descontado do seu salário.');
    say('A Aperture... perdão, a Bostal Corp preza pela ciência. E pela fila do banco.');
    temper.converse('wake');
    say('Se usar a arma de portais para encurtar o caminho até o caixa, o sistema vai considerar isso "conduta antissocial". Por favor, não faça isso.');
  }

  function rant(auto) {
    const lines = [
      'Vinte e sete por cento! Em cima de um salário que eu nem recebi!',
      'Eu declarei o cubo como dependente. Caí na malha fina.',
      'Tem imposto sobre portal agora. Na entrada E na saída.',
    ];
    g.rants = (g.rants || 0) + 1;
    say(lines[(g.rants - 1) % lines.length], 'CONTRIBUINTE', auto ? { bark: true } : { talk: true });
  }

  function takeTicket() {
    g.ticket = 20; Sfx.play.ok();
    say('Senha B-4012. Estão atendendo a B-003. Fique parado e seja um bom cidadão.', 'IA', { now: true });
  }
  function clearQueue(angry) {
    g.queueDone = true; g.how.queue ||= 'certo';
    for (const q of level.queue) { q.solid.on = false; q.mesh.visible = false; burst(q.mesh.position.clone().setY(1), 0x888888, 8); }
    Sfx.play.ok();
    if (angry) { say('A fila inteira correu. Você gritou "EXTRAVIOU!" e funcionou. Trauma coletivo é uma ferramenta de gestão.', 'IA', { now: true }); return; }
    temper.add(-10);
    say('O sistema caiu. Todos foram embora. Parabéns, você venceu a fila do único jeito possível: por desistência alheia.', 'IA', { now: true });
  }
  function deliver() {
    if (!g.queueDone && player.pos.z > -73) return;
    g.petition = true; done.petition = true; drawTasks(); Sfx.play.ok();
    level.eye.material.color.setHex(0xff3030);
    say('Abaixo-assinado recebido. Arquivado com carinho no incinerador.', 'NÚCLEO', { now: true });
    say('Recusado: faltam três carimbos. Dirija-se à Repartição Pública. Ela fecha em cinco minutos desde 1988.', 'NÚCLEO');
    drawTasks();
    setDoor(level.exitDoor, true); drawTasks();
  }

  Object.assign(Game, { kickHit, rant, takeTicket, clearQueue, deliver });
})();
