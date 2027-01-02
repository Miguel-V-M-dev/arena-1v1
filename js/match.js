// js/match.js — dados da partida: tempo, recargas, conexão e adversário
import { CONFIG } from '../config/settings.js';

export class Match {
  online = false; // em partida online a pausa não congela a simulação
  connection = 'offline'; // 'offline' | 'online' | 'reconnecting'
  opponent = null; // { name, health, position: { x, z } }

  constructor() {
    this.reset();
  }

  reset(powers = CONFIG.powers) {
    this.powers = powers;
    this.time = 0;
    this.cooldown = { ability: 0, ultimate: powers.ultimate };
  }

  update(dt) {
    this.time += dt;
    for (const name in this.cooldown) this.cooldown[name] = Math.max(0, this.cooldown[name] - dt);
  }

  use(name) {
    if (this.cooldown[name] > 0) return false;
    this.cooldown[name] = this.powers[name];
    return true;
  }

  get canRestart() {
    return !this.online;
  }
}
