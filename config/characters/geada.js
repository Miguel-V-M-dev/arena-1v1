// config/characters/geada.js — Vector: controlador de metal
export default {
  id: 'geada', name: 'Vector', role: 'Controlador', icon: 'M12 2v20M3 7l18 10M3 17L21 7',
  eyeHeight: 1.7, // altura dos olhos e da câmera, em metros
  // PLACEHOLDER: ainda não há arquivo GLB. Ao criar o modelo, informe aqui o caminho dele.
  // "animations": lista opcional de GLBs só com clipes (também é PLACEHOLDER).
  assets: { model: null, animations: null },
  health: 950, speed: 5.8,
  model: { suit: '#1f5f63', trim: '#b8763a', skin: '#c99576', glow: 0x4fe3d0, shot: 0xb9c2cc, gear: 'magnet', orbit: 5 },
  attack: { type: 'projectile', name: 'Estilhaços de metal', damage: 56, speed: 28, cooldown: 0.5, sound: [900, 1500, 'triangle', 0.1] },
  ability: { type: 'pulse', name: 'Pulso magnético', damage: 90, range: 7, push: 4, cooldown: 9, sound: [180, 60, 'sine', 0.35] },
  ultimate: { type: 'scrapstorm', name: 'Tempestade de sucata', radius: 6, duration: 4, tick: 0.5, damage: 60, cooldown: 30, sound: [200, 1400, 'sawtooth', 0.8] },
  passive: { type: 'armor', name: 'Armadura magnética: menos dano de disparos', reduce: 0.1 },
  dash: { mode: 'move', speed: 18, duration: 0.16, cooldown: 1.2, sound: [700, 1100, 'sine', 0.18] }
};
