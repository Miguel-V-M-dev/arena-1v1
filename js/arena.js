// js/arena.js — mapa COMPLEXO INDUSTRIAL (50 x 50 m), simétrico para os dois lados
import * as THREE from 'three';
import { CONFIG } from '../config/settings.js';
import { createMaterials } from './map/materials.js';
import { createKit } from './map/kit.js';
import * as P from './map/props.js';
import { box, tube, ring } from './models/parts.js';

export function buildArena(scene) {
  const size = CONFIG.arenaSize;
  const edge = size / 2;
  const k = createKit(scene, createMaterials());
  const { m } = k;

  k.add(box(size, 0.2, size), m.floor, 0, -0.1, 0);
  // Paredes externas com pilares.
  for (const s of [1, -1]) {
    k.block(size + 2, 7, 1, 0, 0, s * (edge + 0.5), m.wall);
    k.block(1, 7, size, s * (edge + 0.5), 0, 0, m.wall);
    for (let t = -20; t <= 20; t += 8) {
      // Pilares sólidos, para a câmera não entrar neles.
      k.block(0.3, 7, 0.5, s * (edge - 0.1), 0, t, m.rust);
      if (t) k.block(0.5, 7, 0.3, t * 1.15, 0, s * (edge - 0.1), m.rust);
    }
    P.gate(k, s * edge);
    for (const x of [-3.75, 3.75]) k.solid(0.5, 0.3, x, s * (edge - 0.06), 0, 5);
  }

  // Telhado parcialmente aberto: vigas em toda a área, telhas só nas bordas e em faixas.
  for (let t = -24; t <= 24; t += 8) {
    k.add(box(size, 0.35, 0.25), m.rust, 0, 8, t);
    k.add(box(0.25, 0.25, size), m.rust, t, 8.25, 0);
  }
  for (const s of [1, -1]) {
    for (let t = -20; t <= 20; t += 8) {
      k.add(box(7.8, 0.08, 7.6), t % 16 === 4 ? m.rust : m.steel, t, 8.45, s * 20);
      if (Math.abs(t) < 16) k.add(box(7.6, 0.08, 7.8), m.steel, s * 20, 8.45, t);
    }
  }

  // Passarelas nas laterais, cada uma com duas escadas.
  for (const s of [1, -1]) {
    P.walkway(k, s * 21, 0, 3, 18);
    for (const dir of [1, -1]) P.stairs(k, s * 21, dir * 9, dir);
  }

  // Objetos em simetria de ponto: o que há de um lado existe do outro.
  for (const s of [1, -1]) {
    P.barrier(k, 0, s * 16, 4, 0.6, 2.2); // proteção do nascimento
    P.barrier(k, s * 5, s * 1.5, 0.7, 2.6); // coberturas da área central
    P.crate(k, s * 1.5, s * 7);
    P.crate(k, s * 2.9, s * 7);
    P.crate(k, s * 2.2, s * 7, 1.1, 1.4);
    P.machine(k, s * -10, s * 5);
    P.generator(k, s * 12.5, s * 15);
    P.tank(k, s * 16, s * 20);
    P.tank(k, s * -16, s * 19.5, 1.6, 3.8);
    for (const [x, z] of [[-6, 12], [-6.8, 12.4], [-6.3, 13.2]]) P.barrel(k, s * x, s * z, m.rust);
    for (const [x, z] of [[11, -3], [11.8, -3.2]]) P.barrel(k, s * x, s * z, m.green);
    P.barrel(k, s * 11.4, s * -3.1, m.red, 1.1);
    P.fence(k, s * 14, s * 4, 6, 'z'); // grade
    P.crate(k, s * -14, s * -9, 1.6);
    P.pipe(k, [s * -7, 0.35, s * -8], [s * -2.5, 0.35, s * -8], 0.35); // tubo baixo
    k.solid(4.5, 0.7, s * -4.75, s * -8, 0, 0.7);
    // Tubulações nas paredes (acima da cabeça ou coladas, sem vãos).
    for (const y of [4.6, 5.4]) P.pipe(k, [s * 24.6, y, -23], [s * 24.6, y, 23], 0.25);
    P.pipe(k, [-22, 6, s * 24.5], [22, 6, s * 24.5], 0.35, m.green);
    P.pipe(k, [s * 16, 5.6, s * 20], [s * 24.6, 5.4, s * 20], 0.18);
    // Lâmpadas, ventiladores e placas.
    for (const x of [-10, 10]) P.lamp(k, x, 5.8, s * 9);
    P.fan(k, s * 12, 5, s * (edge - 0.2), s > 0 ? Math.PI : 0);
    P.fan(k, s * (edge - 0.2), 2.4 + 3.6, s * -16, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    const inward = s > 0 ? Math.PI : 0;
    P.sign(k, s > 0 ? 'SETOR A' : 'SETOR B', s * 6, 3.2, s * (edge - 0.15), inward, s > 0 ? '#3aa7c9' : '#d8603f');
    P.sign(k, 'PERIGO', s * -7, 2.4, s * (edge - 0.15), inward);
    P.sign(k, 'ALTA TENSÃO', s * (edge - 0.15), 2, s * 15, s > 0 ? -Math.PI / 2 : Math.PI / 2);
    // Cabos no chão (rentes, sem colisão) e fios pendurados acima das passarelas.
    P.cable(k, [[s * 12, 0.05, s * 14], [s * 9, 0.04, s * 11], [s * 11, 0.04, s * 7], [s * 8, 0.04, s * 2]]);
    P.cable(k, [[s * -10, 0.05, s * 6], [s * -13, 0.04, s * 10], [s * -18, 0.04, s * 14], [s * -24.4, 0.05, s * 15]]);
    for (const x of [-12, -3, 7, 15]) P.cable(k, [[s * x, 8, s * 12], [s * (x + 0.4), 6.2, s * 12.6], [s * (x + 0.1), 5.6, s * 12.4]], 0.02);
  }

  // Sinais de abandono: manchas de óleo, grelhas, entulho e poeira (sem colisão).
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stain = new THREE.CircleGeometry(1, 12);
  for (let i = 0; i < 38; i++) {
    const spot = k.add(stain, m.oil, random() * 46 - 23, 0.006 + i * 0.0001, random() * 46 - 23, -Math.PI / 2, 0, random() * 3);
    spot.scale.set(0.3 + random() * 1.2, 0.2 + random() * 0.7, 1);
  }
  for (const r of [1.4, 2.8]) k.add(ring(r, 0.04), m.hazard, 0, 0.01, 0, Math.PI / 2);
  const rock = new THREE.DodecahedronGeometry(0.13);
  for (let i = 0; i < 240; i++) {
    const wall = i % 3 === 0;
    const x = random() * 48 - 24;
    const z = wall ? (i % 2 ? 1 : -1) * (23 + random() * 1.5) : random() * 48 - 24;
    const piece = k.add(i % 4 ? rock : box(0.3, 0.04, 0.12), i % 4 ? m.wall : m.rust, x, 0.05, z, random() * 0.4, random() * 3, random() * 0.4);
    piece.scale.setScalar(0.4 + random() * 0.8);
  }
  CONFIG.spawns.forEach((spawn, i) => {
    k.add(ring(1.2, 0.09), new THREE.MeshBasicMaterial({ color: i ? 0xff6b57 : 0x37c8f0 }), spawn.x, 0.03, spawn.z, Math.PI / 2);
  });
  for (const x of [-23, 23]) for (const z of [-23, 23]) k.add(tube(0.4, 7), m.hazard, x, 3.5, z);
  for (const x of [-23, 23]) for (const z of [-23, 23]) k.column(0.4, x, z, 0, 7);
  k.finish();

  const points = [];
  for (let i = 0; i < 500; i++) points.push(random() * 46 - 23, random() * 7, random() * 46 - 23);
  const dustShape = new THREE.BufferGeometry();
  dustShape.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const dust = new THREE.Points(dustShape, new THREE.PointsMaterial({ color: 0xe8d8bd, size: 0.04, transparent: true, opacity: 0.5 }));
  scene.add(dust);

  // Céu de fim de tarde visto pelas aberturas, névoa leve e luzes.
  scene.background = new THREE.Color(0x8796a8);
  scene.fog = new THREE.FogExp2(0x6f6a66, 0.011);
  const sun = new THREE.DirectionalLight(0xffdfb0, 2.6);
  sun.position.set(14, 30, 9);
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 70 });
  sun.shadow.bias = -0.001;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, new THREE.HemisphereLight(0xb9cce6, 0x4a3d30, 1.5));
  for (const [x, z, color] of [[-10, 9, 0xffb866], [10, -9, 0xffb866], [12, 15, 0x7fd8ff], [-12, -15, 0xff8a5c]]) {
    const light = new THREE.PointLight(color, 30, 16);
    light.position.set(x, 4.8, z);
    scene.add(light);
  }

  const update = (time) => {
    for (const rotor of k.spinners) rotor.rotation.z = time * 2;
    dust.position.y = Math.sin(time * 0.25) * 0.3;
  };
  return { colliders: k.colliders, sun, update };
}
