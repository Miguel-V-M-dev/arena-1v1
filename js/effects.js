// js/effects.js — partículas, rastros e auras de curta duração
import * as THREE from 'three';

export class Effects {
  items = [];
  materials = new Map();
  cube = new THREE.BoxGeometry(1, 1, 1);
  auraShape = new THREE.IcosahedronGeometry(1.1, 1);

  constructor(scene) {
    this.scene = scene;
  }

  material(color, wireframe = false) {
    const key = `${color}${wireframe}`;
    if (!this.materials.has(key)) {
      this.materials.set(key, new THREE.MeshBasicMaterial({ color, wireframe, transparent: wireframe, opacity: wireframe ? 0.35 : 1 }));
    }
    return this.materials.get(key);
  }

  add(mesh, life, animate) {
    this.scene.add(mesh);
    this.items.push({ mesh, life, max: life, animate });
    if (this.items.length > 90) this.scene.remove(this.items.shift().mesh);
  }

  burst(at, color, count) {
    for (let i = 0; i < count; i++) {
      const bit = new THREE.Mesh(this.cube, this.material(color));
      bit.position.copy(at);
      const speed = new THREE.Vector3(Math.random() - 0.5, Math.random(), Math.random() - 0.5).multiplyScalar(4);
      this.add(bit, 0.4, (dt, left) => {
        speed.y -= 9 * dt;
        bit.position.addScaledVector(speed, dt);
        bit.scale.setScalar(0.09 * left);
      });
    }
  }

  tracer(from, to, color, width = 0.04, life = 0.12) {
    const ray = new THREE.Mesh(this.cube, this.material(color));
    ray.position.lerpVectors(from, to, 0.5);
    ray.lookAt(to);
    const length = from.distanceTo(to);
    this.add(ray, life, (dt, left) => ray.scale.set(width * left, width * left, length));
    ray.scale.set(width, width, length);
  }

  aura(fighter, color, life) {
    const shell = new THREE.Mesh(this.auraShape, this.material(color, true));
    const follow = (dt) => {
      shell.position.set(fighter.position.x, fighter.position.y + 1, fighter.position.z);
      shell.rotation.y += dt;
    };
    follow(0);
    this.add(shell, life, follow);
  }

  // Esfera que cresce até "radius" e gira enquanto durar.
  sphere(at, radius, color, life) {
    const shell = new THREE.Mesh(this.sphere3d ??= new THREE.IcosahedronGeometry(1, 2), this.material(color, true));
    shell.position.copy(at);
    shell.scale.setScalar(0.2);
    this.add(shell, life, (dt, left) => {
      shell.scale.setScalar(radius * Math.min(1, (1 - left) * 6 + 0.2));
      shell.rotation.y += dt * 4;
    });
  }

  // Sucata metálica girando em volta de quem usa o poder.
  scrap(fighter, radius, life) {
    const group = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const piece = new THREE.Mesh(this.cube, this.material(i % 3 ? 0xb9c2cc : 0x8a5a38));
      // Três anéis, até perto da borda da área que causa dano.
      const r = radius * (0.35 + (i % 3) * 0.3);
      piece.position.set(Math.cos(angle) * r, 0.5 + (i % 5) * 0.32, Math.sin(angle) * r);
      piece.scale.set(0.3, 0.07, 0.15);
      piece.rotation.set(angle, i, angle * 2);
      group.add(piece);
    }
    const follow = (dt) => {
      group.position.copy(fighter.position);
      group.rotation.y += dt * 6;
    };
    follow(0);
    this.add(group, life, follow);
  }

  update(dt) {
    this.items = this.items.filter((item) => {
      item.life -= dt;
      if (item.life <= 0) {
        this.scene.remove(item.mesh);
        return false;
      }
      item.animate(dt, item.life / item.max);
      return true;
    });
  }

  clear() {
    this.items.forEach((item) => this.scene.remove(item.mesh));
    this.items = [];
  }
}
