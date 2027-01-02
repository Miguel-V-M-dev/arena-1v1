// js/abilities/control.js — empurrar, puxar e explodir
const offset = (from, to) => {
  const dx = to.x - from.x, dz = to.z - from.z;
  const distance = Math.hypot(dx, dz) || 1;
  return { x: dx / distance, z: dz / distance, distance };
};

export function pulse(combat, caster, { damage, range, push }) {
  for (const foe of combat.foes(caster)) {
    const d = offset(caster.position, foe.position);
    const facing = -Math.sin(caster.yaw) * d.x - Math.cos(caster.yaw) * d.z;
    if (d.distance > range || facing < 0.5 || !combat.sees(caster, foe) || !combat.level(caster, foe)) continue;
    combat.damage(foe, damage, caster, 'area');
    combat.push(foe, d.x, d.z, push, 14);
  }
  const { origin, dir } = combat.aim(caster);
  // O desenho cobre o mesmo alcance do dano.
  combat.effects.sphere(origin.addScaledVector(dir, range / 2), range / 2, caster.color, 0.35);
}

export function vortex(combat, caster, { range, radius, duration, tick, pull, tickDamage, blast }) {
  const { origin, dir } = combat.aim(caster);
  const { distance } = combat.trace(caster, origin, dir, range);
  const center = origin.addScaledVector(dir, Math.max(0, distance - 0.4));
  // Altura limitada para o centro não cair dentro de um obstáculo baixo.
  center.y = Math.min(2.5, Math.max(1, center.y));
  combat.effects.sphere(center, radius * 0.4, caster.color, duration);
  const inside = (area) => combat.foes(caster).filter((f) => offset(f.position, center).distance <= area && combat.clear(center, f));
  for (let i = 1; i <= Math.round(duration / tick); i++) {
    combat.later(i * tick, () => {
      for (const foe of inside(radius)) {
        const d = offset(foe.position, center);
        combat.push(foe, d.x, d.z, Math.min(pull * tick, d.distance), pull);
        combat.damage(foe, tickDamage, caster);
      }
    });
  }
  combat.later(duration + 0.05, () => {
    combat.effects.sphere(center, blast.radius, 0xffffff, 0.4);
    combat.effects.burst(center, caster.color, 30);
    for (const foe of inside(blast.radius)) combat.damage(foe, blast.damage, caster);
  });
}

// Sucata girando em volta de quem usa, ferindo quem estiver perto e à vista.
export function scrapstorm(combat, caster, { radius, duration, tick, damage }) {
  combat.effects.scrap(caster, radius, duration);
  for (let i = 1; i <= Math.round(duration / tick); i++) {
    combat.later(i * tick, () => {
      for (const foe of combat.foes(caster)) {
        if (offset(caster.position, foe.position).distance <= radius && combat.level(caster, foe) && combat.sees(caster, foe)) combat.damage(foe, damage, caster, 'area');
      }
    });
  }
}
