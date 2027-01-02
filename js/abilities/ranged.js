// js/abilities/ranged.js — projéteis, feixes e chuva de estilhaços
export function projectile(combat, caster, { damage, speed }) {
  const { origin, dir } = combat.aim(caster);
  combat.shoot(caster, origin, dir, damage, speed);
}

export function beam(combat, caster, { damage, range, radius, pierce, width, life }) {
  const { origin, dir } = combat.aim(caster);
  const { distance, target } = combat.trace(caster, origin, dir, range, { radius, pierce });
  const muzzle = caster.muzzle?.() ?? origin.clone().addScaledVector(dir, 0.6);
  combat.effects.tracer(muzzle, origin.addScaledVector(dir, distance), caster.color, width, life);
  if (target) combat.damage(target, damage, caster, 'ranged');
  else caster.stacks = 0; // errar quebra a sequência de acertos
  combat.effects.burst(origin, caster.color, 3);
}

export function storm(combat, caster, { count, damage, duration }) {
  for (let i = 0; i < count; i++) {
    combat.later((i * duration) / count, () => {
      const { origin, dir } = combat.aim(caster);
      const foe = combat.foes(caster)[0];
      const goal = foe ? origin.set(foe.position.x, 1, foe.position.z) : origin.addScaledVector(dir, 10);
      const start = goal.clone();
      start.x += Math.random() * 5 - 2.5;
      start.z += Math.random() * 5 - 2.5;
      start.y = 7;
      combat.shoot(caster, start, goal.clone().sub(start).normalize(), damage, 20);
    });
  }
}

export function charged(combat, caster, spec) {
  combat.effects.aura(caster, caster.color, spec.charge);
  combat.later(spec.charge, () => beam(combat, caster, spec));
}

// Feixe contínuo: acompanha a mira e causa dano em intervalos.
export function sustain(combat, caster, spec) {
  for (let i = 0; i < Math.round(spec.duration / spec.tick); i++) {
    combat.later(i * spec.tick, () => beam(combat, caster, { ...spec, life: spec.tick * 1.2 }));
  }
}
