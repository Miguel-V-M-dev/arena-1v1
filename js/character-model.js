// js/character-model.js — modelos provisórios feitos em código (usados quando não há GLB)
import { palette, box, ball, cap, tube, ring, crystal, part, pivot, merge } from './models/parts.js';
export { buildViewmodel, updateViewmodel } from './models/viewmodel.js';

const half = Math.PI / 2;

// Capacete fechado: Feral (crista e olhos em fenda) e Prisma (viseira e faixas).
function helmet(body, m, gear) {
  part(body, tube(0.075, 0.12), m.dark, 0, 1.55);
  part(body, ball(0.155), m.suit, 0, 1.7).scale.set(0.95, 1.1, 1.05);
  part(body, box(0.14, 0.09, 0.06), m.trim, 0, 1.62, 0.12);
  if (gear === 'claws') {
    for (const x of [-0.055, 0.055]) part(body, box(0.075, 0.022, 0.02), m.glow, x, 1.71, 0.158, 0, 0, x * 6);
    part(body, box(0.035, 0.1, 0.24), m.trim, 0, 1.87, -0.02);
  } else {
    part(body, box(0.22, 0.075, 0.04), m.dark, 0, 1.71, 0.142);
    part(body, box(0.02, 0.012, 0.24), m.glow, -0.08, 1.855, 0);
    part(body, box(0.02, 0.012, 0.24), m.white, 0.08, 1.855, 0);
  }
}

function head(body, m, gear) {
  if (gear !== 'magnet') return helmet(body, m, gear);
  part(body, tube(0.07, 0.12), m.skin, 0, 1.55);
  part(body, ball(0.135), m.skin, 0, 1.69).scale.set(0.95, 1.12, 1);
  for (const x of [-0.048, 0.048]) {
    part(body, ball(0.022), m.white, x, 1.7, 0.117);
    part(body, ball(0.011), m.dark, x, 1.7, 0.137);
    part(body, box(0.055, 0.012, 0.02), m.hair, x, 1.735, 0.128);
    part(body, ball(0.03), m.skin, x * 2.75, 1.69, 0);
  }
  part(body, tube(0.008, 0.05, 0.022), m.skin, 0, 1.665, 0.135);
  part(body, box(0.06, 0.012, 0.015), m.leather, 0, 1.62, 0.122);
  part(body, ball(0.14), m.hair, 0, 1.74, -0.025).scale.set(1, 0.85, 1);
  part(body, ring(0.15, 0.045), m.trim, 0, 1.69, 0.035); // capuz
  part(body, ball(0.175), m.suit, 0, 1.73, -0.055);
  part(body, box(0.16, 0.022, 0.02), m.glow, 0, 1.75, 0.14); // óculos
}

function arm(root, side, m) {
  const shoulder = pivot(root, side * 0.34, 1.43);
  part(shoulder, ball(0.11), m.trim);
  part(shoulder, cap(0.075, 0.2), m.suit, side * 0.02, -0.17);
  part(shoulder, ball(0.07), m.leather, side * 0.025, -0.32);
  part(shoulder, cap(0.062, 0.2), m.skin, side * 0.03, -0.46);
  part(shoulder, box(0.09, 0.1, 0.055), m.leather, side * 0.03, -0.65); // palma
  for (let i = 0; i < 4; i++) part(shoulder, cap(0.011, 0.055), m.skin, side * 0.03 - 0.033 + i * 0.022, -0.735, 0.01);
  part(shoulder, cap(0.013, 0.045), m.skin, side * -0.025, -0.67, 0.02, 0, 0, side * 0.6);
  return shoulder;
}

function leg(root, side, m) {
  const hip = pivot(root, side * 0.14, 0.92);
  part(hip, cap(0.1, 0.26), m.suit, 0, -0.2);
  part(hip, ball(0.085), m.leather, 0, -0.42, 0.04);
  part(hip, cap(0.08, 0.26), m.suit, 0, -0.61);
  part(hip, tube(0.095, 0.2), m.leather, 0, -0.77);
  part(hip, box(0.17, 0.11, 0.3), m.leather, 0, -0.862, 0.05); // bota
  part(hip, box(0.18, 0.035, 0.31), m.dark, 0, -0.9, 0.05);
  return hip;
}

// O modelo olha para +z, tem os pés em y = 0 e os olhos em y = 1.7.
export function buildCharacter({ id, model }) {
  const m = palette(model);
  const root = pivot({ add() {} });
  const body = pivot(root);
  part(body, tube(0.21, 0.2, 0.19), m.suit, 0, 0.98);
  part(body, cap(0.18, 0.16), m.suit, 0, 1.18).scale.set(1.15, 1, 0.8);
  part(body, cap(0.2, 0.1), m.trim, 0, 1.35).scale.set(1.3, 0.95, 0.8);
  part(body, tube(0.225, 0.07), m.leather, 0, 1.04).scale.set(1, 1, 0.8); // cinto
  part(body, box(0.07, 0.055, 0.02), m.metal, 0, 1.04, 0.185);
  for (const x of [-0.17, -0.09, 0.09, 0.17]) part(body, box(0.065, 0.09, 0.05), m.leather, x, 0.99, 0.16);
  head(body, m, model.gear);

  const legs = [-1, 1].map((side) => leg(root, side, m));
  const arms = [-1, 1].map((side) => arm(root, side, m));

  if (model.gear === 'claws') {
    for (const x of [-0.09, 0.09]) part(body, box(0.025, 0.3, 0.02), m.glow, x, 1.3, 0.19, 0, 0, x * 3.5);
    for (const [i, a] of arms.entries()) {
      const side = i ? 1 : -1;
      part(a, tube(0.005, 0.2, 0.085), m.trim, side * 0.09, 0.09, 0, 0, 0, -side * 0.8); // ombreira
      part(a, tube(0.095, 0.24, 0.11), m.trim, side * 0.03, -0.55);
      // Duas lâminas de energia por braço.
      for (const z of [-0.03, 0.05]) part(a, tube(0.02, 0.46, 0.003), m.glow, side * 0.03, -0.92, z);
    }
  } else if (model.gear === 'magnet') {
    for (const x of [-0.11, 0.11]) {
      for (const y of [1.18, 1.3, 1.42]) part(body, ring(0.07, 0.018), y === 1.3 ? m.glow : m.metal, x, y, -0.24, half); // bobinas
      part(body, ring(0.13, 0.016), m.dark, x * 1.7, 1.42, -0.06, 0, half);
    }
    part(arms[1], tube(0.09, 0.22), m.metal, 0.03, -0.5);
    part(arms[1], ring(0.075, 0.016), m.glow, 0.03, -0.78, 0, half);
    part(arms[0], tube(0.09, 0.22), m.metal, -0.03, -0.5);
  } else {
    part(body, box(0.07, 0.66, 0.02), m.leather, 0, 1.27, 0.175, 0, 0, 0.65); // bandoleira
    for (const i of [-2, -1, 0, 1, 2]) part(body, box(0.05, 0.07, 0.04), m.metal, -i * 0.065, 1.27 + i * 0.085, 0.18);
    const rifle = pivot(arms[1], 0.03, -0.68, 0.05);
    part(rifle, box(0.07, 0.5, 0.11), m.metal, 0, -0.1);
    part(rifle, tube(0.022, 0.42), m.dark, 0, -0.52);
    part(rifle, box(0.06, 0.18, 0.09), m.leather, 0, 0.23);
    part(rifle, tube(0.03, 0.22), m.dark, 0, -0.08, 0.095);
    part(rifle, crystal(0.035), m.glow, 0, -0.75);
  }

  const orbit = pivot(root, 0, 1.3);
  for (let i = 0; i < (model.orbit ?? 0); i++) {
    const angle = (i / model.orbit) * Math.PI * 2;
    part(orbit, box(0.11, 0.035, 0.07), m.metal, Math.cos(angle) * 0.75, Math.sin(angle * 2) * 0.2, Math.sin(angle) * 0.75, angle, i, angle);
  }
  merge(root);
  // Nomes usados pelas faixas de animação.
  [legs[0].name, legs[1].name, arms[0].name, arms[1].name, body.name] = ['legL', 'legR', 'armL', 'armR', 'body'];
  root.userData = { legs, arms, orbit, body, id };
  return root;
}
