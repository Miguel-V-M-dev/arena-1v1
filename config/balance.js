// config/balance.js — premissas do teste de equilíbrio (estimativas, ajuste após jogar)
export const BALANCE = Object.freeze({
  window: 40,       // segundos analisados
  tolerance: 0.1,   // diferença máxima aceita entre os tempos para derrotar
  // Fração do tempo/disparos que realmente acerta.
  accuracy: { combo: 0.45, projectile: 0.7, beam: 0.65, lunge: 0.7, pulse: 0.8, vortex: 0.75, charged: 0.6, dash: 0.35, scrapstorm: 0.5, sustain: 0.55 },
  idleSeconds: 5,   // tempo fora de combate em que a passiva de regeneração age
  focusUptime: 0.33 // barra média com 65% de acerto, pois errar zera
});
