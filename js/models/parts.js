// js/models/parts.js — materiais PBR, texturas em código e montagem de peças
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function texture(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d');
  c.fillStyle = '#d8d8d8';
  c.fillRect(0, 0, 128, 128);
  if (kind === 'cloth') {
    for (let i = 0; i < 128; i += 4) {
      c.fillStyle = '#0000002a';
      c.fillRect(i, 0, 1, 128);
      c.fillRect(0, i, 128, 1);
    }
  }
  for (let i = 0; i < 500; i++) {
    c.fillStyle = i % 2 ? '#00000026' : '#ffffff55';
    const scratch = kind === 'metal';
    c.fillRect(Math.random() * 128, Math.random() * 128, scratch ? 14 : 3, scratch ? 1 : 3);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

const maps = {};
export function pbr(color, kind, roughness = 0.8, metalness = 0) {
  const map = kind ? (maps[kind] ??= texture(kind)) : null;
  return new THREE.MeshStandardMaterial({ color, map, bumpMap: map, bumpScale: 0.5, roughness, metalness });
}

export function palette({ suit, trim, skin, glow }) {
  return {
    suit: pbr(suit, 'cloth'),
    trim: pbr(trim, 'cloth', 0.7),
    leather: pbr(0x3b2a20, 'leather', 0.6),
    skin: pbr(skin, 'leather', 0.65),
    hair: pbr(0x21140d, 'cloth', 0.9),
    white: pbr(0xe9e6df, null, 0.4),
    dark: pbr(0x121214, null, 0.5),
    metal: pbr(0x9aa3ad, 'metal', 0.35, 0.7),
    glow: new THREE.MeshBasicMaterial({ color: glow })
  };
}

const geometries = new Map();
function cached(key, build) {
  if (!geometries.has(key)) geometries.set(key, build());
  return geometries.get(key);
}
export const box = (x, y, z) => cached(`b${x},${y},${z}`, () => new THREE.BoxGeometry(x, y, z));
export const ball = (r) => cached(`s${r}`, () => new THREE.SphereGeometry(r, 14, 10));
export const cap = (r, l) => cached(`c${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 3, 10));
export const tube = (r, h, r2 = r) => cached(`t${r},${h},${r2}`, () => new THREE.CylinderGeometry(r, r2, h, 14));
export const ring = (r, t) => cached(`r${r},${t}`, () => new THREE.TorusGeometry(r, t, 6, 18));
export const crystal = (r) => cached(`o${r}`, () => new THREE.OctahedronGeometry(r));

export function part(parent, geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

export function pivot(parent, x = 0, y = 0, z = 0) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

// Une as peças de mesmo material em cada articulação: menos chamadas de desenho no celular.
export function merge(group) {
  const lists = new Map();
  for (const child of [...group.children]) {
    if (!child.isMesh) {
      merge(child);
      continue;
    }
    child.updateMatrix();
    const geometry = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
    if (!lists.has(child.material)) lists.set(child.material, []);
    lists.get(child.material).push(geometry.applyMatrix4(child.matrix));
    group.remove(child);
  }
  for (const [material, list] of lists) group.add(new THREE.Mesh(mergeGeometries(list), material));
}
