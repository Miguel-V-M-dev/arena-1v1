// js/passives.js — efeitos permanentes de cada classe
export function updatePassive(combat, f, elapsed) {
  const passive = f.passive;
  if (!passive || f.health <= 0) return;
  if (passive.type === 'regen') {
    f.sinceHit += elapsed;
    const limit = f.maxHealth * passive.limit;
    if (f.sinceHit >= passive.delay && f.health < limit) f.health = Math.min(limit, f.health + passive.rate * elapsed);
  } else if (passive.type === 'focus') {
    // Sem novos acertos por "decay" segundos, a energia zera.
    if ((f.stackTime -= elapsed) <= 0) f.stacks = 0;
  }
}

export const isFocused = (f) => f?.passive?.type === 'focus' && f.stacks >= f.passive.max;
