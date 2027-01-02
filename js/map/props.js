// js/map/props.js — objetos reutilizáveis do cenário
import * as THREE from 'three';
import { box, tube, ball, ring, part } from '../models/parts.js';

const half = Math.PI / 2;

export function barrel(k, x, z, material = k.m.rust, y = 0) {
  k.cylinder(0.38, 1.1, x, y, z, material);
  for (const h of [0.08, 0.38, 0.72, 1.02]) k.add(ring(0.385, 0.025), k.m.dark, x, y + h, z, half);
  k.add(tube(0.07, 0.04), k.m.steel, x + 0.18, y + 1.12, z);
}

export function crate(k, x, z, size = 1.4, y = 0) {
  k.block(size, size, size, x, y, z, k.m.steel);
  const e = size / 2;
  for (const a of [-e, e]) {
    for (const b of [-e, e]) {
      k.add(box(0.1, size + 0.04, 0.1), k.m.rust, x + a, y + e, z + b);
      k.add(box(size, 0.1, 0.1), k.m.rust, x, y + e + a, z + b);
      k.add(box(0.1, 0.1, size), k.m.rust, x + a, y + e + b, z);
    }
  }
}

export function tank(k, x, z, radius = 2, height = 4.6) {
  k.cylinder(radius, height, x, 0, z, k.m.green);
  k.add(ball(1), k.m.green, x, height, z).scale.set(radius, 0.7, radius);
  for (const h of [0.4, height / 2, height - 0.3]) k.add(ring(radius, 0.07), k.m.rust, x, h, z, half);
  k.add(tube(0.18, 2), k.m.rust, x, height + 1.4, z);
}

// Tubo reto entre dois pontos, com flanges.
export function pipe(k, from, to, radius = 0.3, material = k.m.rust) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const middle = a.clone().add(b).multiplyScalar(0.5);
  const length = a.distanceTo(b);
  const turn = new THREE.Euler().setFromQuaternion(
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
  k.add(tube(radius, length), material, middle.x, middle.y, middle.z, turn.x, turn.y, turn.z);
  for (const p of [a, b, middle]) k.add(tube(radius * 1.35, 0.14), k.m.dark, p.x, p.y, p.z, turn.x, turn.y, turn.z);
}

export function machine(k, x, z) {
  k.block(3.4, 0.5, 2, x, 0, z, k.m.dark);
  k.block(3, 1.7, 1.7, x, 0.5, z, k.m.red);
  k.add(tube(0.55, 1.1), k.m.steel, x - 0.6, 2.75, z);
  k.add(ring(0.55, 0.07), k.m.hazard, x - 0.6, 3.1, z, half);
  k.add(box(0.9, 0.6, 1.4), k.m.rust, x + 0.8, 2.5, z);
  for (const face of [-0.87, 0.87]) {
    for (let i = 0; i < 4; i++) k.add(box(0.5, 0.06, 0.04), k.m.dark, x + 0.7, 1 + i * 0.16, z + face);
    k.add(box(0.7, 0.45, 0.05), k.m.steel, x - 0.6, 1.45, z + face);
    k.add(ball(0.06), k.m.amber, x - 0.8, 1.52, z + face * 1.04);
    k.add(ball(0.06), k.m.cyan, x - 0.5, 1.52, z + face * 1.04);
  }
}

export function generator(k, x, z) {
  k.block(3.2, 0.3, 1.8, x, 0, z, k.m.hazard);
  k.add(tube(0.75, 2.2), k.m.green, x - 0.3, 1.05, z, 0, 0, half);
  for (const dx of [-1.1, -0.6, -0.1, 0.4]) k.add(ring(0.77, 0.05), k.m.dark, x + dx, 1.05, z, 0, half);
  k.add(box(0.8, 1.4, 1.4), k.m.steel, x + 1.2, 1, z);
  k.add(tube(0.12, 1.2), k.m.dark, x + 1.2, 2.2, z);
  k.solid(3.2, 1.6, x, z, 0.3, 1.8);
}

// Cobertura de concreto com faixa de aviso.
export function barrier(k, x, z, w, d, h = 1.1) {
  k.block(w, h - 0.18, d, x, 0, z, k.m.wall);
  k.block(w, 0.18, d, x, h - 0.18, z, k.m.hazard);
}

// Grade: postes e barras finas. Segura o jogador; os tiros atravessam.
export function fence(k, x, z, length, axis, y = 0, height = 1.1) {
  const along = (offset) => (axis === 'x' ? [x + offset, z] : [x, z + offset]);
  const count = Math.ceil(length / 1);
  for (let i = 0; i <= count; i++) {
    const [px, pz] = along((i / count - 0.5) * length);
    k.add(tube(0.035, height), k.m.steel, px, y + height / 2, pz);
  }
  for (const h of [height * 0.55, height]) {
    k.add(axis === 'x' ? box(length, 0.06, 0.06) : box(0.06, 0.06, length), k.m.hazard, x, y + h, z);
  }
  k.solid(axis === 'x' ? length : 0.1, axis === 'x' ? 0.1 : length, x, z, y, y + height, true);
}

// Escada sólida: "dir" aponta do topo para o chão ao longo de z.
export function stairs(k, x, topZ, dir, height = 3, width = 2.4) {
  const rise = 0.3, tread = 0.45;
  const steps = Math.round(height / rise) - 1;
  for (let i = 0; i < steps; i++) {
    const h = height - rise * (i + 1);
    const z = topZ + dir * tread * (i + 0.5);
    k.block(width, h, tread, x, 0, z, k.m.deck);
    k.add(box(width, 0.04, 0.08), k.m.hazard, x, h + 0.01, z + dir * tread * 0.45);
  }
}

export function walkway(k, x, z, width, length, height = 3) {
  k.block(width, 0.2, length, x, height - 0.2, z, k.m.deck);
  for (const dz of [-length / 2 + 0.3, 0, length / 2 - 0.3]) {
    for (const dx of [-width / 2 + 0.15, width / 2 - 0.15]) k.cylinder(0.12, height - 0.2, x + dx, 0, z + dz, k.m.rust);
  }
  for (const dx of [-width / 2 + 0.05, width / 2 - 0.05]) fence(k, x + dx, z, length, 'z', height, 1);
}

export function lamp(k, x, y, z, ceiling = 8) {
  k.add(tube(0.02, ceiling - y), k.m.dark, x, (ceiling + y) / 2, z);
  k.add(tube(0.15, 0.3, 0.45), k.m.green, x, y, z);
  k.add(ball(0.13), k.m.amber, x, y - 0.16, z);
}

// Ventilador de parede (a hélice gira). ry vira a frente para dentro da arena.
export function fan(k, x, y, z, ry) {
  k.add(ring(1, 0.12), k.m.rust, x, y, z, 0, ry);
  k.add(tube(0.98, 0.05), k.m.dark, x - Math.sin(ry) * 0.12, y, z - Math.cos(ry) * 0.12, half, 0, -ry);
  const rotor = new THREE.Group();
  rotor.position.set(x, y, z);
  rotor.rotation.order = 'YXZ';
  rotor.rotation.y = ry;
  for (let i = 0; i < 4; i++) part(rotor, box(0.34, 0.85, 0.04), k.m.steel, -Math.sin(i * half) * 0.48, Math.cos(i * half) * 0.48, 0, 0, 0.5, i * half);
  part(rotor, ball(0.16), k.m.hazard);
  k.scene.add(rotor);
  k.spinners.push(rotor);
}

export function sign(k, text, x, y, z, ry, color = '#d8a421') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const c = canvas.getContext('2d');
  c.fillStyle = color;
  c.fillRect(0, 0, 256, 96);
  c.strokeStyle = c.fillStyle = '#16140f';
  c.lineWidth = 8;
  c.strokeRect(8, 8, 240, 80);
  c.font = 'bold 34px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 128, 50, 224);
  for (let i = 0; i < 160; i++) {
    c.fillStyle = '#5a2c1455';
    c.fillRect(Math.random() * 256, Math.random() * 96, 3, 2 + Math.random() * 8);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.75), new THREE.MeshStandardMaterial({ map, roughness: 0.7 }));
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  k.scene.add(mesh);
}

export function cable(k, points, radius = 0.035) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  k.add(new THREE.TubeGeometry(curve, 24, radius, 5), k.m.dark, 0, 0, 0);
}

export function gate(k, z) {
  const face = z - Math.sign(z) * 0.06;
  k.add(box(7, 4.6, 0.1), k.m.steel, 0, 2.3, face);
  for (let y = 0.4; y < 4.5; y += 0.45) k.add(box(6.8, 0.1, 0.12), k.m.dark, 0, y, face - Math.sign(z) * 0.04);
  for (const x of [-3.75, 3.75]) k.add(box(0.5, 5, 0.3), k.m.hazard, x, 2.5, face);
  k.add(box(8, 0.6, 0.4), k.m.rust, 0, 5.1, face);
}
