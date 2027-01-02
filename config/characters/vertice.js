// config/characters/vertice.js — Prisma: atirador de rifle
export default {
  id: 'vertice', name: 'Prisma', role: 'Atirador', icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 1v7M12 16v7M1 12h7M16 12h7',
  eyeHeight: 1.72, // altura dos olhos e da câmera, em metros
  // PLACEHOLDER: ainda não há arquivo GLB. Ao criar o modelo, informe aqui o caminho dele.
  // "animations": lista opcional de GLBs só com clipes (também é PLACEHOLDER).
  assets: { model: null, animations: null },
  health: 900, speed: 6,
  model: { suit: '#1b1d25', trim: '#343846', skin: '#6f452f', glow: 0x8a5cff, gear: 'rifle' },
  attack: { type: 'beam', name: 'Rajada laser', damage: 38, range: 40, cooldown: 0.35, width: 0.03, sound: [520, 180, 'square', 0.09] },
  ability: { type: 'beam', name: 'Feixe perfurante', damage: 200, range: 60, pierce: true, width: 0.14, life: 0.3, cooldown: 8, sound: [240, 900, 'sawtooth', 0.3] },
  ultimate: { type: 'sustain', name: 'Ruptura óptica', duration: 2, tick: 0.2, damage: 45, range: 60, width: 0.09, cooldown: 35, sound: [100, 1300, 'sawtooth', 2] },
  passive: { type: 'focus', name: 'Foco: acertos seguidos aumentam o dano', max: 5, perStack: 0.05, decay: 3 },
  dash: { mode: 'side', speed: 20, duration: 0.15, cooldown: 1.1, sound: [350, 600, 'triangle', 0.15] }
};
