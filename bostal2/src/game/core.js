// Base do jogo: cena, jogador e estado. Os outros arquivos de src/game/ penduram suas funções em `Game`.
const Game = (() => {
  const T = THREE;
  const $ = (id) => document.getElementById(id);
  const canvas = $('view');

  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new T.Scene();
  scene.background = new T.Color(0x05060a);
  const camera = new T.PerspectiveCamera(75, 1, 0.05, 90);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const level = Level.build(scene);
  const portals = Portals.create(scene, renderer);
  const handGun = Level.makeGun(true);
  handGun.position.set(0.22, -0.18, -0.45);
  handGun.scale.setScalar(0.55);
  handGun.visible = false;

  // Arma e perna ficam numa cena própria, desenhada por cima do cenário.
  const leg = Kick.create();
  leg.scene.add(handGun);
  const legCam = new T.PerspectiveCamera(75, 1, 0.05, 10);

  const player = { pos: new T.Vector3(0, 0, 6), vel: new T.Vector3(), hw: 0.3, h: 1.7, ground: true };
  const keys = {};
  const stick = { x: 0, y: 0 };
  const g = {
    mode: 'start', time: 0, yaw: 0, pitch: 0, held: null, how: {}, letters: new Set(), room: 0, maxRoom: 0, wake: 0, lastLetter: false, ending: null, gun: false, signed: false, kicks: 0,
    bostal: 0, idle: 0, shake: 0, fovKick: 0, ticket: -1, queueDone: false, petition: false,
    outside: false, slow: 0, loop: null, said: {}, doors: [], parts: [], fails: 0, solution: null,
  };
  const TASKS = [
    ['consent', 'Assinar o termo de consentimento (não adianta ler)'],
    ['milk', 'Pegar leite no setor de contenção'],
    ['cube', 'Não incendiar o Cubo de Companhia (de novo)'],
    ['petition', 'Entregar o abaixo-assinado ao Núcleo Central'],
    ['stamps', 'Carimbar o formulário (3 carimbos)'],
  ];
  const done = { consent: false, milk: false, cube: true, petition: false, stamps: false };
  const SAVE = 'bostal2-save';

  return { T, $, canvas, renderer, scene, camera, level, portals, handGun, leg, legCam, player, keys, stick, g, TASKS, done, SAVE, cine: null };
})();
