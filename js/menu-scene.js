// js/menu-scene.js — galpão industrial abandonado, exibido só atrás dos menus
import * as THREE from 'three';

function aged(base, marks, repeat = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d');
  c.fillStyle = base;
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    c.fillStyle = marks[i % marks.length];
    const size = i % 60 === 0 ? 24 : 1 + Math.random() * 4;
    c.beginPath();
    c.ellipse(Math.random() * 256, Math.random() * 256, size, size * (0.4 + Math.random()), 0, 0, 7);
    c.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.75, metalness: 0.25 });
}

export class MenuScene {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 60);

  constructor() {
    const { scene } = this;
    scene.background = new THREE.Color(0x090c12);
    scene.fog = new THREE.FogExp2(0x0d121c, 0.038);

    const concrete = aged('#55544f', ['#00000030', '#ffffff10', '#3b2a1c40'], 5);
    const brick = aged('#4a332a', ['#00000040', '#8a5a4020', '#20302530'], 4);
    const steel = aged('#4b5258', ['#7a3f1c55', '#00000035', '#ffffff12']);
    const rust = aged('#6e3f24', ['#2a150a66', '#b86a2a33', '#00000030']);
    const box = new THREE.BoxGeometry(1, 1, 1);
    const tube = new THREE.CylinderGeometry(1, 1, 1, 16);
    const glow = (color) => new THREE.MeshBasicMaterial({ color });
    const add = (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = mesh.receiveShadow = !material.isMeshBasicMaterial;
      scene.add(mesh);
      return mesh;
    };

    add(box, concrete, 0, -0.25, -2, 34, 0.5, 30);
    add(box, brick, 0, 5, -10, 34, 10, 0.5);
    // Colunas em perfil I e vigas do telhado quebrado.
    for (const x of [-11, -5, 7.5, 12]) {
      add(box, steel, x, 4, -8, 0.18, 8, 0.6);
      for (const side of [-0.3, 0.3]) add(box, steel, x, 4, -8 + side, 0.6, 8, 0.1);
    }
    for (let z = -9; z <= 3; z += 3) add(box, steel, 0, 8, z, 30, 0.25, 0.25);
    for (let x = -12; x <= 12; x += 3) add(box, steel, x, 8, -3, 0.15, 0.15, 12);
    // Claraboia ao fundo, com vidros faltando.
    for (let i = 0; i < 18; i++) {
      if (i % 5 === 2 || i === 11) continue;
      add(box, glow(0x7f9cc4), -3.2 + (i % 6) * 1.15, 5.2 + Math.floor(i / 6) * 0.95, -9.7, 1.05, 0.85, 0.05);
    }
    // Fornalha.
    add(box, steel, 3, 1.8, -8.8, 4.4, 3.6, 1.4);
    add(box, glow(0xff7a26), 3, 1.3, -8.05, 2.2, 1.4, 0.05);
    for (let x = 2.2; x <= 3.8; x += 0.4) add(box, steel, x, 1.3, -7.98, 0.09, 1.5, 0.08);
    add(tube, rust, 3, 6, -9, 0.7, 5, 0.7);
    // Plataforma de duelo com um farol para cada lado.
    add(tube, steel, 2.2, 0.15, -2, 3, 0.3, 3);
    for (const [x, color] of [[0, 0x37c8f0], [4.4, 0xff6b57]]) {
      add(box, rust, x, 1.1, -2, 0.3, 2.2, 0.3);
      add(box, glow(color), x, 2.35, -2, 0.42, 0.3, 0.42);
      const lamp = new THREE.PointLight(color, 14, 8);
      lamp.position.set(x, 2.4, -1.6);
      scene.add(lamp);
    }
    // Tambores, caixas, tubos e entulho.
    for (const [x, z] of [[-4, -5], [-3.1, -5.4], [-3.5, -4.4], [7, -3], [7.6, -3.8], [-8, -2]]) {
      add(tube, rust, x, 0.65, z, 0.45, 1.3, 0.45);
    }
    add(box, steel, 6.4, 0.6, -6, 1.2, 1.2, 1.2).rotation.y = 0.4;
    add(box, rust, 6.5, 1.65, -6, 0.9, 0.9, 0.9).rotation.y = -0.2;
    for (const y of [3.4, 4.1]) add(tube, rust, -6, y, -9.3, 0.22, 12, 0.22).rotation.z = Math.PI / 2;
    for (let i = 0; i < 50; i++) {
      const s = 0.06 + Math.random() * 0.22;
      add(box, concrete, Math.random() * 18 - 8, s / 3, Math.random() * 11 - 6, s * 2, s, s)
        .rotation.set(Math.random(), Math.random() * 3, Math.random());
    }
    // Luminária pendurada.
    add(tube, steel, -1.5, 6.3, -4, 0.03, 3.4, 0.03);
    add(new THREE.ConeGeometry(0.5, 0.4, 16, 1, true), steel, -1.5, 4.5, -4);
    add(new THREE.SphereGeometry(0.14, 8, 6), glow(0xffd9a0), -1.5, 4.35, -4);
    this.lamp = new THREE.PointLight(0xffb866, 18, 10);
    this.lamp.position.set(-1.5, 4.2, -4);

    // Feixes de luz (planos aditivos) e poeira.
    const fade = document.createElement('canvas');
    fade.width = 64;
    fade.height = 4;
    const f = fade.getContext('2d');
    const gradient = f.createLinearGradient(0, 0, 64, 0);
    gradient.addColorStop(0, '#000');
    gradient.addColorStop(0.5, '#fff');
    gradient.addColorStop(1, '#000');
    f.fillStyle = gradient;
    f.fillRect(0, 0, 64, 4);
    const beam = new THREE.MeshBasicMaterial({ color: 0x9dbdf0, alphaMap: new THREE.CanvasTexture(fade), transparent: true,
      opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (const [x, width] of [[-0.5, 1.4], [2.2, 2.2], [5, 1]]) {
      add(new THREE.PlaneGeometry(width, 10), beam, x, 3.6, -5).rotation.z = -0.45;
    }
    const points = Array.from({ length: 600 }, (_, i) => (Math.random() - 0.5) * [16, 8, 10][i % 3] + [1, 4, -3][i % 3]);
    const dust = new THREE.BufferGeometry();
    dust.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    this.dust = new THREE.Points(dust, new THREE.PointsMaterial({ color: 0xcfe0ff, size: 0.025, transparent: true, opacity: 0.6 }));

    this.moon = new THREE.DirectionalLight(0xbcd4ff, 3.4);
    this.moon.position.set(-6, 11, 5);
    this.moon.shadow.mapSize.set(1024, 1024);
    Object.assign(this.moon.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 35 });
    this.moon.shadow.bias = -0.002;
    const furnace = new THREE.PointLight(0xff7a26, 45, 14);
    furnace.position.set(3, 1.6, -7);
    scene.add(this.lamp, this.dust, this.moon, furnace, new THREE.HemisphereLight(0x8fa6c8, 0x2a1b10, 1.4));
  }

  update(seconds) {
    // Câmera em vaivém lento; o alvo à esquerda deixa a cena à direita do menu.
    this.camera.position.set(1 + Math.sin(seconds * 0.11) * 1.8, 3 + Math.sin(seconds * 0.07) * 0.3, 9.5 + Math.cos(seconds * 0.09) * 0.7);
    this.camera.lookAt(-2.1, 2.3, -3);
    this.lamp.intensity = 18 + Math.sin(seconds * 13) * Math.sin(seconds * 3.7) * 4;
    this.dust.position.y = Math.sin(seconds * 0.2) * 0.25;
    this.dust.position.x = Math.sin(seconds * 0.13) * 0.3;
  }
}
