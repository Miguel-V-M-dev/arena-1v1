// js/preview.js — palco 3D da seleção de personagem
import * as THREE from 'three';
import { createActor } from './models/actor.js';

const SHOWCASE = ['victory', 'attack', 'walk', 'ability', 'run', 'ultimate', 'dash', 'hit', 'death', 'idle'];

export class Preview {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
  models = new Map();

  constructor() {
    this.scene.background = new THREE.Color(0x10141d);
    const sun = new THREE.DirectionalLight(0xfff0dd, 2.4);
    sun.position.set(2, 4, 3);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.1, 0.12, 32), new THREE.MeshLambertMaterial({ color: 0x4a5058 }));
    disc.position.y = -0.06;
    this.scene.add(sun, disc, new THREE.HemisphereLight(0xbfd4ff, 0x302418, 1.6));
    this.camera.position.set(0, 1.4, 5.1);
    this.camera.lookAt(0, 1.02, 0);
  }

  show(character) {
    if (this.actor?.id === character.id) return;
    if (this.actor) this.scene.remove(this.actor.object);
    if (!this.models.has(character.id)) this.models.set(character.id, createActor(character));
    this.actor = this.models.get(character.id);
    this.scene.add(this.actor.object);
    this.actor.revive();
    this.step = 0;
    this.wait = 0.4;
  }

  setSize(width, height) {
    this.camera.aspect = width / height;
    // Desloca a imagem para o modelo ficar à direita do menu.
    this.camera.setViewOffset(width, height, -width * 0.3, 0, width, height);
  }

  update(time) {
    if (!this.actor) return;
    const dt = Math.min(time - (this.last ?? time), 0.05);
    this.last = time;
    // Mostra todas as animações em sequência.
    if ((this.wait -= dt) <= 0) {
      const state = SHOWCASE[this.step++ % SHOWCASE.length];
      this.actor.animator.rise();
      this.actor.speed = { walk: 2, run: 6 }[state] ?? 0;
      this.actor.play(state);
      this.wait = 2;
    }
    this.actor.object.rotation.y = Math.sin(time * 0.5) * 0.8;
    this.actor.update(dt, time);
  }
}
