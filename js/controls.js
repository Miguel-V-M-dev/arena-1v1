// js/controls.js — joystick virtual e teclado (WASD / setas)
export class Controls {
  #keys = new Set();
  #stick = { x: 0, y: 0 };
  #pointer = null;
  enabled = false;

  constructor(base) {
    this.knob = base.firstElementChild;
    const update = (e) => {
      const rect = base.getBoundingClientRect();
      const max = rect.width / 2;
      let x = (e.clientX - rect.left - max) / max;
      let y = (rect.top + max - e.clientY) / max;
      const length = Math.hypot(x, y);
      if (length > 1) { x /= length; y /= length; }
      this.#stick = length < 0.15 ? { x: 0, y: 0 } : { x, y };
      this.knob.style.transform = `translate(${x * max * 0.6}px, ${-y * max * 0.6}px)`;
    };
    base.addEventListener('pointerdown', (e) => {
      if (!this.enabled || this.#pointer !== null || document.pointerLockElement) return;
      this.#pointer = e.pointerId;
      base.setPointerCapture(e.pointerId);
      update(e);
    });
    base.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.#pointer) update(e);
    });
    const end = (e) => {
      if (e.pointerId === this.#pointer) this.#releaseStick();
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) base.addEventListener(type, end);

    window.addEventListener('keydown', (e) => {
      if (!this.enabled) return;
      this.#keys.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.#keys.delete(e.code));
    window.addEventListener('blur', () => this.#keys.clear());
  }

  #releaseStick() {
    this.#pointer = null;
    this.#stick = { x: 0, y: 0 };
    this.knob.style.transform = '';
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (enabled) return;
    this.#keys.clear();
    this.#releaseStick();
  }

  getMove() {
    const key = (a, b) => (this.#keys.has(a) || this.#keys.has(b) ? 1 : 0);
    let x = this.#stick.x + key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft');
    let y = this.#stick.y + key('KeyW', 'ArrowUp') - key('KeyS', 'ArrowDown');
    const length = Math.hypot(x, y);
    if (length > 1) { x /= length; y /= length; }
    return { x, y };
  }
}
