// js/state.js — gerenciador de estados
export const STATES = Object.freeze({
  LOADING: 'loading', MENU: 'menu', SETTINGS: 'settings',
  LOBBY: 'lobby', PLAYING: 'game', PAUSED: 'pause',
  CHARACTERS: 'characters', LOCKER: 'locker', CREDITS: 'credits', EXIT: 'exit'
});

const TRANSITIONS = {
  loading: ['menu'],
  menu: ['settings', 'lobby', 'characters', 'locker', 'credits', 'exit'],
  settings: ['menu', 'pause'],
  lobby: ['menu', 'game'],
  characters: ['menu'],
  locker: ['menu'],
  credits: ['menu'],
  exit: ['menu'],
  game: ['pause'],
  pause: ['game', 'menu', 'settings']
};

export class StateManager {
  current = STATES.LOADING;
  returnTo = STATES.MENU; // de onde as configurações foram abertas
  #listeners = new Set();

  onChange(listener) {
    this.#listeners.add(listener);
  }

  set(next) {
    if (!TRANSITIONS[this.current].includes(next)) return false;
    // Das configurações só se volta para a tela que as abriu.
    if (this.current === STATES.SETTINGS && next !== this.returnTo) return false;
    const previous = this.current;
    if (next === STATES.SETTINGS) this.returnTo = previous;
    this.current = next;
    this.#listeners.forEach((listener) => listener(next, previous));
    return true;
  }
}
