// js/abilities/melee.js — golpe em arco à frente
export function melee(combat, caster, { damage, range }) {
  const { origin, dir } = combat.aim(caster);
  for (const foe of combat.foes(caster)) {
    const dx = foe.position.x - caster.position.x;
    const dz = foe.position.z - caster.position.z;
    const distance = Math.hypot(dx, dz) || 1;
    const facing = (-Math.sin(caster.yaw) * dx - Math.cos(caster.yaw) * dz) / distance;
    if (distance <= range && facing > 0.6 && combat.level(caster, foe) && combat.sees(caster, foe)) combat.damage(foe, damage, caster);
  }
  combat.effects.burst(origin.addScaledVector(dir, 1.3), caster.color, 4);
}

// Sequência: cada toque avança um golpe; parar por "reset" segundos recomeça.
export function combo(combat, caster, { hits, reset }) {
  const step = caster.combo?.left > 0 ? caster.combo.step % hits.length : 0;
  melee(combat, caster, hits[step]);
  caster.combo = { step: step + 1, left: reset };
  return hits[step].cooldown;
}

export function lunge(combat, caster, { speed, duration, damage }) {
  caster.motion = { left: duration, speed, damage, move: { x: 0, y: 1 } };
}
