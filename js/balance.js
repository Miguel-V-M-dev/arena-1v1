// js/balance.js — modelo teórico: dano médio por segundo e vida efetiva de cada classe
export function rate(c, rules) {
  const { attack, ability, ultimate, passive } = c;
  const hits = attack.hits ?? [attack];
  const sum = (key) => hits.reduce((total, hit) => total + hit[key], 0);
  const basic = (sum('damage') / sum('cooldown')) * rules.accuracy[attack.type];
  const skill = (ability.damage / ability.cooldown) * rules.accuracy[ability.type];
  let special;
  if (ultimate.type === 'buff') special = basic * (ultimate.attackSpeed - 1) * ultimate.duration;
  else {
    const ticks = ultimate.tick ? ultimate.duration / ultimate.tick : 1;
    special = ticks * ultimate.damage * rules.accuracy[ultimate.type];
  }
  // Dash que causa dano também conta, senão a classe ganha vantagem escondida.
  const dash = c.dash.damage ? (c.dash.damage / c.dash.cooldown) * rules.accuracy.dash : 0;
  let dps = basic + skill + dash + special / rules.window;
  if (passive.type === 'focus') dps *= 1 + passive.max * passive.perStack * rules.focusUptime;
  let health = c.health;
  if (passive.type === 'regen') health += passive.rate * rules.idleSeconds;
  if (ultimate.resist) health *= 1 + (ultimate.resist * ultimate.duration) / rules.window;
  // Classes de disparo têm o dano reduzido por armaduras.
  return { dps, health, ranged: attack.type !== 'combo' };
}

const survives = (target, attacker) =>
  target.health / (attacker.ranged && target.armor ? 1 - target.armor : 1) / attacker.dps;

// ratio 1 = os dois se derrotam no mesmo tempo; acima de 1, vantagem de "a".
export function matchups(classes, rules) {
  const list = [];
  classes.forEach((a, i) => classes.slice(i + 1).forEach((b) => {
    const x = { ...rate(a, rules), armor: a.passive.reduce }, y = { ...rate(b, rules), armor: b.passive.reduce };
    const ratio = survives(x, y) / survives(y, x);
    list.push({ a: a.name, b: b.name, ratio, fair: Math.abs(ratio - 1) <= rules.tolerance });
  }));
  return list;
}
