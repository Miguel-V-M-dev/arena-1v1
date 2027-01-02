// js/main.js — ponto de entrada
import { loadSettings, saveSettings } from '../config/settings.js';
import { StateManager, STATES } from './state.js';
import { UI } from './ui.js';
import { loadResources } from './loader.js';
import { AudioManager } from './audio.js';

const ui = new UI();
const state = new StateManager();
const audio = new AudioManager();
const settings = loadSettings();

function enterFullscreen() {
  if (!matchMedia('(pointer: coarse)').matches || document.fullscreenElement) return;
  document.documentElement.requestFullscreen?.()
    .then(() => screen.orientation?.lock?.('landscape'))
    .catch(() => {});
}

async function boot() {
  let game;
  await loadResources([
    { key: 'engine', label: 'Carregando motor 3D…', load: async () => {
      const { Game } = await import('./game.js');
      game = new Game(document.getElementById('scene'));
      game.audio = audio;
    } },
    { key: 'arena', label: 'Montando a arena…', load: async () => game.buildArena() },
    { key: 'menu', label: 'Preparando o menu…', load: async () => game.buildMenu() }
  ], (ratio, label) => ui.setProgress(ratio, label));

  state.onChange((next, previous) => {
    ui.show(next);
    game.setMode(next, previous);
    if (next === STATES.PAUSED) ui.setPause(game.match);
  });
  ui.bindNavigation((target) => {
    audio.unlock();
    audio.click();
    if (target === 'back') target = state.returnTo;
    if (target === 'restart') {
      if (!game.match.canRestart) return;
      game.restart();
      target = STATES.PLAYING;
    }
    if (target === STATES.PLAYING) enterFullscreen();
    state.set(target);
    if (target === STATES.EXIT && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  });
  ui.bindTabs();
  ui.bindClasses(settings, (values) => {
    game.applySettings(values);
    saveSettings(values);
  });
  ui.bindSettings(settings, (values) => {
    audio.volume = values.volume;
    game.applySettings(values);
    saveSettings(values);
  });

  audio.volume = settings.volume;
  game.applySettings(settings);
  // set() ignora a pausa quando não há partida em andamento.
  const pause = () => {
    if (state.current === STATES.PLAYING) state.set(STATES.PAUSED);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) pause();
  });
  matchMedia('(orientation: portrait) and (pointer: coarse)')
    .addEventListener('change', (e) => { if (e.matches) pause(); });
  // Celulares podem derrubar o WebGL (pouca memória, troca de app).
  document.getElementById('scene').addEventListener('webglcontextlost', pause);
  // A sombra do menu é calculada uma vez: refaz se o WebGL for restaurado.
  document.getElementById('scene').addEventListener('webglcontextrestored', () => {
    game.renderer.shadowMap.needsUpdate = true;
  });
  // O Safari do iOS só aplica :active se houver um ouvinte de toque.
  document.addEventListener('touchstart', () => {}, { passive: true });
  // Sem rolagem nem elástico (iOS) durante a partida.
  document.addEventListener('touchmove', (e) => {
    if (state.current === STATES.PLAYING && !e.target.closest('#info')) e.preventDefault();
  }, { passive: false });
  // No computador, o Esc solta o mouse; isso também pausa.
  let unlockedAt = -1000;
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement) return;
    unlockedAt = performance.now();
    pause();
  });
  // iOS ignora user-scalable=no: bloqueia o zoom com dois dedos.
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  // Com um dedo no joystick, o toque em "Pausar" não gera click.
  document.querySelector('[data-go="pause"]').addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch' && !e.isPrimary) pause();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.repeat || performance.now() - unlockedAt < 300) return;
    state.set(state.current === STATES.PAUSED ? STATES.PLAYING : STATES.PAUSED);
  });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  game.start();
  state.set(STATES.MENU);
}

boot().catch((error) => {
  console.error(error);
  ui.setProgress(0, 'Não foi possível iniciar. Verifique a internet, atualize o navegador (iOS 16.4 ou mais recente) e recarregue a página.');
});
