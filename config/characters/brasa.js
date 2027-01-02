// config/characters/brasa.js — Feral: lutador de manoplas
export default {
  id: 'brasa', name: 'Feral', role: 'Lutador', icon: 'M12 3c2 5 7 6 7 11a7 7 0 01-14 0c0-3 2-4 3-6 1 2 2 3 3 3-1-3 0-6 1-8z',
  eyeHeight: 1.68, // altura dos olhos e da câmera, em metros
  // PLACEHOLDER: ainda não há arquivo GLB. Ao criar o modelo, informe aqui o caminho dele.
  // "animations": lista opcional de GLBs só com clipes (também é PLACEHOLDER).
  assets: { model: null, animations: null },
  health: 900, speed: 6.6,
  model: { suit: '#16171b', trim: '#2a2c33', skin: '#8d5a3c', glow: 0xff2b2b, gear: 'claws' },
  attack: { type: 'combo', name: 'Garras', reset: 1.1, sound: [150, 55, 'square', 0.12],
    hits: [{ damage: 45, range: 2.8, cooldown: 0.35 }, { damage: 50, range: 2.8, cooldown: 0.35 }, { damage: 80, range: 3, cooldown: 0.6 }] },
  ability: { type: 'lunge', name: 'Investida rasgante', speed: 20, duration: 0.3, damage: 130, cooldown: 8, sound: [420, 80, 'sawtooth', 0.3] },
  ultimate: { type: 'buff', name: 'Frenesi', attackSpeed: 1.6, resist: 0.3, duration: 6, cooldown: 30, sound: [80, 320, 'sawtooth', 0.7] },
  passive: { type: 'regen', name: 'Fôlego: recupera vida sem levar dano', delay: 5, rate: 20, limit: 0.6 },
  dash: { mode: 'forward', speed: 19, duration: 0.18, cooldown: 1.4, damage: 25, sound: [420, 90, 'triangle', 0.2] }
};
