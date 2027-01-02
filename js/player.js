// js/player.js — dados do jogador, prontos para sincronizar pela rede
export class Player {
  constructor(id, spawn) {
    this.id = id;
    this.spawn = spawn;
    this.reset();
  }

  reset() {
    this.position = { x: this.spawn.x, y: 0, z: this.spawn.z };
    this.velocityY = 0;
    this.yaw = this.spawn.yaw;
    this.pitch = 0;
    this.health = 100;
  }

  toNetwork() {
    const { id, position, yaw, pitch, health } = this;
    return { id, position: { ...position }, yaw, pitch, health };
  }
}
