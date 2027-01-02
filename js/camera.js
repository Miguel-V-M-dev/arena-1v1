// js/camera.js — câmera em primeira pessoa (toque e mouse)
import * as THREE from 'three';
import { CONFIG } from '../config/settings.js';

export class FirstPersonCamera {
  enabled = false;
  sensitivity = 1;
  #pointer = null;

  constructor(element, player) {
    this.player = player;
    this.camera = new THREE.PerspectiveCamera(CONFIG.fov, 1, 0.1, 250);
    this.camera.rotation.order = 'YXZ';

    element.addEventListener('pointerdown', (e) => {
      // Com o mouse travado, setPointerCapture gera erro; o mousemove já cuida da câmera.
      if (!this.enabled || document.pointerLockElement) return;
      // Mouse trava o cursor; no toque, só o lado direito gira a câmera.
      if (e.pointerType === 'mouse') element.requestPointerLock?.()?.catch?.(() => {});
      else if (e.clientX < window.innerWidth / 2) return;
      if (this.#pointer) return;
      this.#pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
      // O Chrome recusa a captura enquanto o mouse está sendo travado.
      try { element.setPointerCapture(e.pointerId); } catch {}
    });
    element.addEventListener('pointermove', (e) => {
      const last = this.#pointer;
      if (!this.enabled || last?.id !== e.pointerId || document.pointerLockElement) return;
      this.look(e.clientX - last.x, e.clientY - last.y, 0.005);
      last.x = e.clientX;
      last.y = e.clientY;
    });
    document.addEventListener('mousemove', (e) => {
      if (this.enabled && document.pointerLockElement === element) this.look(e.movementX, e.movementY, 0.0025);
    });
    const end = (e) => {
      if (this.#pointer?.id === e.pointerId) this.release();
    };
    element.addEventListener('pointerup', end);
    element.addEventListener('pointercancel', end);
    element.addEventListener('lostpointercapture', end);
  }

  look(dx, dy, base) {
    const speed = base * this.sensitivity;
    this.player.yaw -= dx * speed;
    this.player.pitch = THREE.MathUtils.clamp(this.player.pitch - dy * speed, -1.4, 1.4);
  }

  release() {
    this.#pointer = null;
  }

  followPlayer() {
    const { position, yaw, pitch } = this.player;
    const eye = position.y + (this.player.eyeHeight ?? CONFIG.eyeHeight);
    // Suaviza os degraus; saltos grandes (reinício) são imediatos.
    this.eye = this.eye === undefined || Math.abs(eye - this.eye) > 0.8 ? eye : this.eye + (eye - this.eye) * 0.35;
    this.camera.position.set(position.x, this.eye, position.z);
    this.camera.rotation.set(pitch, yaw, 0);
  }
}
