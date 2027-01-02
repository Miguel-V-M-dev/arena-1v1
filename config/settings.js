// config/settings.js
import { CLASSES } from './classes.js';

export const CONFIG = Object.freeze({
  fov: 75,
  eyeHeight: 1.7,
  arenaSize: 50,
  gravity: 18,
  powers: { ability: 6, ultimate: 30 }, // recargas provisórias, em segundos
  dash: { speed: 18, duration: 0.16, cooldown: 1.2 },
  player: { radius: 0.4, height: 1.8, speed: 6 },
  spawns: [{ x: 0, z: 20, yaw: 0 }, { x: 0, z: -20, yaw: Math.PI }],
  pixelRatio: { low: 0.75, medium: 1, high: 1.5 },
  network: { protocolVersion: 1, tickRate: 20 }
});

const KEY = 'arena1v1.settings';
const DEFAULTS = { sensitivity: 1, volume: 0.8, controlSize: 1, quality: 'medium', character: 'brasa' };

export function loadSettings() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    // Dados inválidos ou armazenamento bloqueado: usa o padrão.
  }
  const number = (value, min, max, fallback) =>
    Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  return {
    sensitivity: number(saved.sensitivity, 0.4, 2, DEFAULTS.sensitivity),
    volume: number(saved.volume, 0, 1, DEFAULTS.volume),
    controlSize: number(saved.controlSize, 0.8, 1.3, DEFAULTS.controlSize),
    quality: ['low', 'medium', 'high'].includes(saved.quality) ? saved.quality : DEFAULTS.quality,
    character: CLASSES.some((item) => item.id === saved.character) ? saved.character : DEFAULTS.character
  };
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Armazenamento bloqueado: as opções valem apenas nesta sessão.
  }
}
