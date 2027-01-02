// js/map/materials.js — materiais PBR com texturas geradas em código
import * as THREE from 'three';

function surface(base, marks, { roughness = 0.8, metalness = 0, draw } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d');
  c.fillStyle = base;
  c.fillRect(0, 0, 256, 256);
  draw?.(c);
  for (let i = 0; i < 1100; i++) {
    c.fillStyle = marks[i % marks.length];
    const size = i % 90 === 0 ? 20 : 1 + Math.random() * 3;
    c.beginPath();
    c.ellipse(Math.random() * 256, Math.random() * 256, size, size * (0.3 + Math.random()), Math.random() * 3, 0, 7);
    c.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.6, roughness, metalness });
}

const grime = ['#00000030', '#6b3a1a44', '#ffffff12'];
const stripes = (c) => {
  c.fillStyle = '#17171a';
  for (let x = -256; x < 256; x += 64) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 32, 0);
    c.lineTo(x + 288, 256);
    c.lineTo(x + 256, 256);
    c.fill();
  }
};
const joints = (c) => {
  c.strokeStyle = '#00000066';
  c.lineWidth = 3;
  c.strokeRect(0, 0, 256, 256);
};
const plate = (c) => {
  c.fillStyle = '#ffffff30';
  for (let x = 16; x < 256; x += 32) for (let y = 16; y < 256; y += 32) c.fillRect(x, y, 14, 4);
};

export function createMaterials() {
  return {
    floor: surface('#77766f', grime, { draw: joints }),
    wall: surface('#6d6a63', [...grime, '#2b3a2433']),
    rust: surface('#7d4526', ['#2a120866', '#c2702e44', '#00000040'], { roughness: 0.65, metalness: 0.4 }),
    steel: surface('#5b646c', ['#7a3f1c66', '#00000040', '#ffffff18'], { roughness: 0.5, metalness: 0.55 }),
    deck: surface('#4c5258', ['#7a3f1c55', '#00000040'], { roughness: 0.5, metalness: 0.5, draw: plate }),
    red: surface('#7c2f24', ['#3a1a0c88', '#b0653033', '#00000030'], { roughness: 0.6, metalness: 0.3 }),
    green: surface('#48604f', ['#6b3a1a77', '#00000030'], { roughness: 0.6, metalness: 0.3 }),
    hazard: surface('#c99a1e', ['#00000022', '#6b3a1a44'], { draw: stripes }),
    dark: surface('#1d1f22', ['#ffffff10', '#6b3a1a33'], { roughness: 0.6, metalness: 0.2 }),
    oil: new THREE.MeshStandardMaterial({ color: 0x0b0a08, roughness: 0.15, metalness: 0.4, transparent: true, opacity: 0.75, depthWrite: false }),
    amber: new THREE.MeshBasicMaterial({ color: 0xffc46a }),
    cyan: new THREE.MeshBasicMaterial({ color: 0x9fe6ff })
  };
}
