// js/multiplayer.js — camada de rede independente do transporte
import { CONFIG } from '../config/settings.js';

export const MESSAGES = Object.freeze({ JOIN: 'join', STATE: 'state', LEAVE: 'leave' });

// Transporte offline. Um transporte real precisa ter os mesmos três métodos.
export class LocalTransport {
  async connect(onMessage) { this.onMessage = onMessage; }
  send() {}
  close() { this.onMessage = null; }
}

export class Multiplayer {
  #handlers = new Map();
  connected = false;

  constructor(transport = new LocalTransport()) {
    this.transport = transport;
  }

  on(type, handler) {
    this.#handlers.set(type, handler);
  }

  async connect() {
    await this.transport.connect((message) => {
      if (message?.v !== CONFIG.network.protocolVersion) return;
      this.#handlers.get(message.type)?.(message.data);
    });
    this.connected = true;
  }

  send(type, data) {
    if (this.connected) this.transport.send({ v: CONFIG.network.protocolVersion, type, data });
  }

  disconnect() {
    this.send(MESSAGES.LEAVE);
    this.transport.close();
    this.connected = false;
  }
}
