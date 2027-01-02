// js/abilities/support.js — cura, escudo e reforço
export function heal(combat, caster, { amount, duration }) {
  caster.heal = { time: duration, rate: amount / duration };
  combat.effects.aura(caster, 0x5fe08a, duration);
}

export function shield(combat, caster, { amount, duration }) {
  caster.shield = { amount, time: duration };
  combat.effects.aura(caster, caster.color, duration);
}

export function buff(combat, caster, { speed = 1, damage = 1, attackSpeed = 1, regen = 0, resist = 0, duration }) {
  caster.buff = { speed, damage, attackSpeed, resist, time: duration };
  if (regen) caster.heal = { time: duration, rate: regen };
  combat.effects.aura(caster, caster.color, duration);
}
