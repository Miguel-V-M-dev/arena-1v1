// js/models/viewmodel.js — mãos e armas em primeira pessoa (coordenadas da câmera)
import * as THREE from 'three';
import { createAnimator } from './animator.js';
import { handClips } from './clips.js';
import { externalClips } from './loader.js';
import { palette, box, ball, cap, tube, ring, crystal, part, pivot, merge } from './parts.js';

const cache = new Map();
const half = Math.PI / 2;
const REST_Z = -0.45;

function hand(root, side, m, gear) {
  const group = pivot(root, side * 0.22, -0.19, REST_Z);
  part(group, cap(0.038, 0.2), m.suit, side * 0.05, -0.08, 0.15, 1.15, 0, side * 0.3); // antebraço
  part(group, cap(0.03, 0.06), m.skin, side * 0.012, -0.022, 0.055, 1.2);
  part(group, box(0.07, 0.038, 0.07), m.leather);
  const open = gear === 'magnet';
  for (let i = 0; i < 4; i++) {
    const x = -0.026 + i * 0.017;
    part(group, cap(0.008, 0.028), m.skin, x, 0.008, -0.048, half - (open ? -0.3 : 0.2));
    part(group, cap(0.0075, 0.022), m.skin, x, open ? 0.028 : -0.012, -0.068, open ? 0.7 : 0.25);
  }
  part(group, cap(0.01, 0.032), m.skin, -side * 0.043, 0.006, -0.02, half, side * 0.5);
  if (gear === 'claws') {
    part(group, tube(0.038, 0.09, 0.048), m.suit, side * 0.012, -0.02, 0.07, 1.25);
    part(group, box(0.08, 0.028, 0.05), m.trim, 0, 0.024, -0.025);
    const blades = pivot(group, 0, 0.042, -0.04);
    blades.name = 'blades';
    for (const x of [-0.018, 0.018]) part(blades, tube(0.0008, 0.28, 0.0075), m.glow, x, 0.018, -0.14, -half + 0.12);
  }
  return group;
}

export function buildViewmodel(character) {
  const { id, model, assets } = character;
  if (cache.has(id)) return cache.get(id);
  const m = palette(model);
  const gear = model.gear;
  const root = new THREE.Group();
  const hands = [-1, 1].map((side) => hand(root, side, m, gear));
  const shards = [];
  // As lâminas ficam fora da união de malhas para poderem abrir.
  const blades = hands.map((h) => h.getObjectByName('blades')).filter(Boolean);
  blades.forEach((b) => b.removeFromParent());
  let muzzle = null;

  if (gear === 'magnet') {
    for (const h of hands) {
      const halo = pivot(h, 0, 0.07, -0.04);
      part(halo, ring(0.055, 0.004), m.glow, 0, 0, 0, half);
      for (const x of [-0.055, 0.055]) part(halo, box(0.025, 0.008, 0.016), m.metal, x, 0, 0, x * 20, 1);
      part(halo, tube(0.016, 0.012), m.metal, 0, 0.012, 0, 0.5); // porca flutuante
      shards.push(halo);
    }
    muzzle = pivot(hands[1], 0, 0.07, -0.08);
  } else if (gear === 'rifle') {
    hands[0].position.set(0.05, -0.19, -0.55);
    hands[1].position.set(0.17, -0.2, -0.4);
    const rifle = pivot(root, 0.12, -0.16, -0.5);
    rifle.rotation.y = 0.05;
    part(rifle, box(0.055, 0.085, 0.3), m.metal);
    part(rifle, box(0.045, 0.1, 0.1), m.leather, 0, -0.02, 0.19);
    part(rifle, tube(0.016, 0.24), m.dark, 0, 0.012, -0.26, half);
    part(rifle, tube(0.022, 0.13), m.dark, 0, 0.066, 0.01, half);
    part(rifle, ball(0.017), m.glow, 0, 0.066, -0.06);
    part(rifle, box(0.058, 0.012, 0.18), m.glow, 0, -0.012, -0.03);
    part(rifle, crystal(0.026), m.glow, 0, 0.012, -0.39);
    muzzle = pivot(rifle, 0, 0.012, -0.41);
  }
  merge(root);
  blades.forEach((b, i) => {
    merge(b);
    hands[i].add(b);
  });
  [hands[0].name, hands[1].name] = ['handL', 'handR'];
  const animator = createAnimator(root, handClips(gear, hands.map((h) => h.position.clone())));
  root.userData = { blades, hands, shards, muzzle, gear, punch: 0, animator };
  // Clipes externos das mãos usam o prefixo "FP_" (ex.: FP_Idle, FP_Attack).
  if (assets?.animations) {
    externalClips(character, [], assets.animations, 'FP_').then((found) => {
      for (const [state, clip] of Object.entries(found)) {
        const names = state === 'attack' ? ['attack0', 'attack1', 'attack2'] : [state];
        for (const name of names) animator.set(name, clip, true);
      }
      animator.revive();
    });
  }
  cache.set(id, root);
  return root;
}

export function updateViewmodel(root, dt, time, speed) {
  const { shards, blades, animator } = root.userData;
  shards.forEach((halo, i) => (halo.rotation.y = time * (i ? 2 : -2)));
  // "time" é o relógio da partida: a abertura das garras não depende do FPS.
  blades.forEach((b) => b.scale.set(1, 1, Math.min(1, 0.05 + time * 4)));
  animator.move(speed);
  animator.update(dt);
}
