// tests/balance.test.js — rode com: node tests/balance.test.js
import { CLASSES } from '../config/classes.js';
import { BALANCE } from '../config/balance.js';
import { rate, matchups } from '../js/balance.js';

for (const c of CLASSES) {
  const { dps, health } = rate(c, BALANCE);
  console.log(`${c.name}: dano/s ${dps.toFixed(1)}, vida efetiva ${health.toFixed(0)}`);
}
let failed = false;
for (const m of matchups(CLASSES, BALANCE)) {
  console.log(`${m.a} x ${m.b}: ${m.ratio.toFixed(2)} ${m.fair ? 'ok' : 'DESEQUILIBRADO'}`);
  failed ||= !m.fair;
}
// Mostra o quanto o resultado depende da premissa do corpo a corpo.
for (const combo of [0.35, 0.55]) {
  const rules = { ...BALANCE, accuracy: { ...BALANCE.accuracy, combo } };
  console.log(`com acerto corpo a corpo ${combo}:`, matchups(CLASSES, rules).map((m) => `${m.a}/${m.b} ${m.ratio.toFixed(2)}`).join(', '));
}
if (failed) process.exitCode = 1;
