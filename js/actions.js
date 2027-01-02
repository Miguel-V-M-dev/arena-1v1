// js/actions.js — botões de ação (Pointer Events), teclado e mouse
const KEYS = { ShiftLeft: 'dash', ShiftRight: 'dash', KeyE: 'ability', KeyQ: 'ultimate', KeyI: 'info', KeyF: 'attack' };

export class Actions {
  enabled = false;
  #sources = new Map(); // ação -> dedos/teclas que a mantêm pressionada

  constructor(hud, canvas, onPress) {
    this.onPress = onPress;
    this.buttons = new Map();
    for (const button of hud.querySelectorAll('[data-action]')) {
      const name = button.dataset.action;
      this.buttons.set(name, button);
      button.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!this.enabled || e.button !== 0 || document.pointerLockElement) return;
        try { button.setPointerCapture(e.pointerId); } catch {}
        this.press(name, e.pointerId);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(type, (e) => this.release(name, e.pointerId));
      }
    }
    window.addEventListener('keydown', (e) => {
      const name = KEYS[e.code];
      // Ctrl+F e outros atalhos do navegador não são comandos do jogo.
      if (!name || !this.enabled || e.repeat || e.ctrlKey || e.metaKey) return;
      this.press(name, e.code);
    });
    window.addEventListener('keyup', (e) => {
      if (KEYS[e.code]) this.release(KEYS[e.code], e.code);
    });
    // Ataque no mouse só com o cursor travado (o primeiro clique apenas trava).
    canvas.addEventListener('mousedown', (e) => {
      if (this.enabled && e.button === 0 && document.pointerLockElement === canvas) this.press('attack', 'mouse');
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.release('attack', 'mouse');
    });
    window.addEventListener('blur', () => this.releaseAll());
  }

  press(name, source) {
    const sources = this.#sources.get(name) ?? new Set();
    this.#sources.set(name, sources);
    const first = sources.size === 0;
    sources.add(source);
    this.buttons.get(name)?.classList.add('pressed');
    if (first) this.onPress(name);
  }

  release(name, source) {
    const sources = this.#sources.get(name);
    sources?.delete(source);
    if (!sources?.size) this.buttons.get(name)?.classList.remove('pressed');
  }

  isHeld(name) {
    return Boolean(this.#sources.get(name)?.size);
  }

  releaseAll() {
    this.#sources.clear();
    this.buttons.forEach((button) => button.classList.remove('pressed'));
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) this.releaseAll();
  }
}
