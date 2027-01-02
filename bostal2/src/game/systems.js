// Liga o pavio, os testes, o capítulo 1 e a repartição ao resto do jogo.
(() => {
  const { scene, level, portals, player, g, keys, done, say, once, quiet, bostal, drawTasks: draw, card, meter, burst, flash, shake: quake, setDoor, eye, look } = Game;
  // Estas só existem depois que todos os arquivos carregam.
  const respawn = (it) => Game.respawn(it), toSpawn = () => Game.toSpawn(), readLast = (then) => Game.readLast(then);

  const temper = Temper.create({ g, say, keys, shake: (v) => quake(v), onSurge: () => {
    once('surge', 'Pavio aceso. Nesse estado o seu chute quebra vidro, derruba móveis e processos. Não é um elogio. Segure C para respirar.');
  } });
  const trials = Trials.create({ scene, level, portals, player, g, temper, say, once, bostal, burst, flash, shake: (v) => quake(v),
    quiet, openDoor: (d) => setDoor(d, true), loseLetter: (then) => readLast(then) });
  const chapter = Chapter.create({ scene, level, portals, player, g, temper, trials, say, once, bostal, burst, flash, shake: (v) => quake(v), respawn: (it) => respawn(it),
    quiet, openDoor: (d) => setDoor(d, true), drawTasks: () => draw(), look: () => look(), eye: () => eye(),
    setSpawn: (p) => { g.spawn = p; }, toSpawn: () => toSpawn(), card, meter });
  const office = Office.create({ temper, scene, level, portals, player, g, say, once, bostal, burst, flash, done,
    shake: (v) => quake(v), drawTasks: () => draw(), openDoor: (d) => setDoor(d, true) });

  Object.assign(Game, { temper, trials, chapter, office });
})();
