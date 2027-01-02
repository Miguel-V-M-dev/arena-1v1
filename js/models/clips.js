// js/models/clips.js — animações provisórias, usadas enquanto não houver clipes em GLB
import { makeClip } from './animator.js';

const wave = (a) => [0, a, 0, -a, 0];
const build = (table, base) =>
  Object.fromEntries(Object.entries(table).map(([name, [duration, channels]]) => [name, makeClip(name, duration, channels, base)]));

function gait(leg, arm, bob, lean) {
  return {
    'legL.rotation[x]': wave(leg), 'legR.rotation[x]': wave(-leg),
    'armL.rotation[x]': wave(-arm), 'armR.rotation[x]': wave(arm),
    '.position[y]': [0, bob, 0, bob, 0], '.rotation[x]': [lean, lean]
  };
}

// Corpo inteiro (adversário e pré-visualização). Todos os nós começam em zero.
export const bodyClips = () => build({
  idle: [2.4, { 'armL.rotation[x]': [0, 0.06, 0], 'armR.rotation[x]': [0, 0.06, 0], '.position[y]': [0, 0.012, 0] }],
  walk: [1, gait(0.45, 0.35, 0.025, 0.02)],
  run: [0.62, gait(0.9, 0.8, 0.055, 0.14)],
  dash: [0.3, { '.rotation[x]': [0, 0.45, 0.35, 0], 'armL.rotation[x]': [0, 1, 0.8, 0], 'armR.rotation[x]': [0, 1, 0.8, 0] }],
  attack: [0.45, { 'armR.rotation[x]': [0, 0.35, -1.8, -0.5, 0], 'body.rotation[y]': [0, -0.3, 0.35, 0.1, 0] }],
  ability: [0.6, { 'armL.rotation[x]': [0, -1.7, -1.6, 0], 'armR.rotation[x]': [0, -1.7, -1.6, 0] }],
  ultimate: [1.1, { 'armL.rotation[z]': [0, -1.4, -2.3, -2.3, 0], 'armR.rotation[z]': [0, 1.4, 2.3, 2.3, 0], '.rotation[x]': [0, -0.15, -0.2, -0.1, 0] }],
  hit: [0.3, { '.rotation[x]': [0, -0.28, 0], 'armL.rotation[x]': [0, 0.45, 0], 'armR.rotation[x]': [0, 0.3, 0] }],
  death: [0.9, {
    '.rotation[x]': [0, -0.25, -0.8, -1.55], '.position[y]': [0, 0, 0.08, 0.18],
    'armL.rotation[x]': [0, -0.9, -0.5, -0.2], 'armR.rotation[x]': [0, -0.7, -0.4, -0.1], 'legL.rotation[x]': [0, 0.25, 0.1, 0]
  }],
  victory: [1.4, { 'armL.rotation[z]': [0, -2.6, -2.2, -2.6, 0], 'armR.rotation[z]': [0, 2.6, 2.2, 2.6, 0], '.position[y]': [0, 0.12, 0, 0.08, 0] }]
});

// Para um GLB sem o clipe: move o modelo inteiro, sem depender dos nomes dos ossos.
export const rootClips = () => build({
  idle: [2.4, { '.position[y]': [0, 0.012, 0] }],
  walk: [1, { '.position[y]': [0, 0.03, 0, 0.03, 0] }],
  run: [0.62, { '.position[y]': [0, 0.06, 0, 0.06, 0], '.rotation[x]': [0.12, 0.12] }],
  dash: [0.3, { '.rotation[x]': [0, 0.4, 0] }],
  attack: [0.45, { '.rotation[x]': [0, 0.2, 0] }],
  ability: [0.6, { '.position[y]': [0, 0.08, 0] }],
  ultimate: [1.1, { '.position[y]': [0, 0.25, 0.2, 0] }],
  hit: [0.3, { '.rotation[x]': [0, -0.25, 0] }],
  death: [0.9, { '.rotation[x]': [0, -0.8, -1.55], '.position[y]': [0, 0.08, 0.18] }],
  victory: [1.4, { '.position[y]': [0, 0.2, 0, 0.15, 0] }]
});

// Primeira pessoa: mãos ('handL', 'handR') e o conjunto todo (raiz). rest = posições de repouso.
export function handClips(gear, rest) {
  const still = (bob) => ({
    'handL.position[y]': [rest[0].y, rest[0].y + bob, rest[0].y], 'handR.position[y]': [rest[1].y, rest[1].y + bob, rest[1].y]
  });
  const sweep = (hand, side) => ({
    [`${hand}.position[x]`]: [0, -0.04 * side, 0.2 * side, 0], [`${hand}.position[z]`]: [0, 0.02, -0.1, 0],
    [`${hand}.rotation[z]`]: [0, 0.4 * side, -0.9 * side, 0], [`${hand}.rotation[y]`]: [0, 0, 0.5 * side, 0]
  });
  const attacks = {
    claws: [sweep('handL', 1), sweep('handR', -1), { ...sweep('handL', 1), ...sweep('handR', -1) }],
    magnet: [{ 'handR.position[z]': [0, 0.03, -0.1, 0], 'handR.position[y]': [0, 0.04, 0.02, 0], 'handR.rotation[x]': [0, 0.4, -0.2, 0] }],
    rifle: [{ '.position[z]': [0, 0.055, 0], '.rotation[x]': [0, 0.06, 0] }]
  }[gear];
  const ability = {
    claws: { 'handL.position[z]': [0, 0.05, -0.16, 0], 'handR.position[z]': [0, 0.05, -0.16, 0], 'handL.position[y]': [0, 0, 0.04, 0], 'handR.position[y]': [0, 0, 0.04, 0] },
    magnet: { 'handL.position[y]': [0, 0.09, 0.08, 0], 'handR.position[y]': [0, 0.09, 0.08, 0], 'handL.rotation[x]': [0, 0.7, 0.6, 0], 'handR.rotation[x]': [0, 0.7, 0.6, 0] },
    rifle: { '.position[z]': [0, 0.03, 0.08, 0], '.position[y]': [0, 0.02, 0, 0] }
  }[gear];
  const ultimate = gear === 'rifle'
    ? { '.position[y]': [0, -0.035, 0.025, 0.02, 0], '.rotation[z]': [0, 0.14, -0.06, -0.04, 0] }
    : {
        'handL.position[x]': [0, -0.07, -0.05, -0.05, 0], 'handR.position[x]': [0, 0.07, 0.05, 0.05, 0],
        'handL.position[y]': [0, 0.03, 0.11, 0.1, 0], 'handR.position[y]': [0, 0.03, 0.11, 0.1, 0]
      };
  const table = {
    idle: [2.4, { ...still(0.005), '.position[y]': [0, 0.002, 0] }],
    walk: [0.9, { ...still(0.01), '.position[x]': wave(0.008), '.position[y]': [0, -0.008, 0, -0.008, 0] }],
    run: [0.6, { ...still(0.016), '.position[x]': wave(0.016), '.position[y]': [0, -0.018, 0, -0.018, 0] }],
    dash: [0.3, { '.position[z]': [0, 0.09, 0], '.position[y]': [0, -0.04, 0] }],
    ability: [0.55, ability],
    ultimate: [1, ultimate],
    hit: [0.3, { '.position[y]': [0, -0.045, 0], '.rotation[z]': [0, 0.09, 0] }],
    death: [1, { '.position[y]': [0, -0.12, -0.45], '.rotation[x]': [0, -0.2, -0.8] }],
    victory: [1.4, { 'handL.position[y]': [0, 0.13, 0.09, 0.12, 0], 'handR.position[y]': [0, 0.13, 0.09, 0.12, 0] }]
  };
  for (let i = 0; i < 3; i++) table[`attack${i}`] = [0.35, attacks[i] ?? attacks[0]];
  return build(table, { handL: rest[0], handR: rest[1] });
}
