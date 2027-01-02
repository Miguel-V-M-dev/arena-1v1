// js/hud.js — desenha o HUD e só toca no DOM quando um valor muda
const NET = { offline: 'Offline', online: 'Conectado', reconnecting: 'Reconectando…' };

export class Hud {
  #cache = new Map();

  constructor(root) {
    this.root = root;
    for (const button of root.querySelectorAll('.dash, .ability, .ultimate')) {
      button.append(Object.assign(document.createElement('b'), { className: 'cd' }));
    }
  }

  #write(key, value, apply) {
    if (this.#cache.get(key) === value) return;
    this.#cache.set(key, value);
    apply(value, (selector) => this.root.querySelector(selector));
  }

  setClass({ name, icon }) {
    this.#write('class', name, (_, $) => {
      $('#hud-class').textContent = name;
      $('#hud-icon path').setAttribute('d', icon);
    });
  }

  update({ player, match, dash, actions }) {
    const shield = Math.ceil(player.shield?.amount ?? 0);
    this.#write('life', `${Math.round(player.health)}|${shield}`, (_, $) => {
      $('#hud-life').style.width = `${(player.health / player.maxHealth) * 100}%`;
      $('#hud-life-text').textContent = `Vida ${Math.round(player.health)}${shield ? ` +${shield}` : ''}`;
    });
    this.#write('time', Math.floor(match.time), (s, $) => {
      $('#hud-time').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    });
    this.#write('mode', match.online ? 'Duelo 1x1' : 'Duelo 1x1 · treino', (text, $) => { $('#hud-mode').textContent = text; });
    this.#write('net', match.connection, (state, $) => {
      $('#hud-net').textContent = NET[state];
      $('#hud-net').dataset.state = state;
    });

    const foe = match.opponent;
    let info = 'Sem adversário';
    let angle = null;
    if (foe) {
      const dx = foe.position.x - player.position.x;
      const dz = foe.position.z - player.position.z;
      // Ângulo em relação à mira: 0 é à frente, positivo é à direita.
      angle = Math.round((Math.atan2(dx, -dz) + player.yaw) * 180 / Math.PI);
      info = `${Math.round(Math.hypot(dx, dz))} m`;
    }
    this.#write('foe', `${foe?.name}|${foe?.health}|${info}|${angle}`, (_, $) => {
      $('#hud-foe').textContent = foe?.name ?? 'Adversário';
      $('#hud-foe-life').style.width = `${((foe?.health ?? 0) / (foe?.maxHealth ?? 100)) * 100}%`;
      $('#hud-foe-info').textContent = info;
      $('#hud-arrow').hidden = angle === null;
      $('#hud-arrow').style.transform = `rotate(${angle}deg)`;
    });

    const powers = [
      ['dash', dash.cooldown, dash.total ?? 1],
      ['ability', match.cooldown.ability, match.powers.ability],
      ['ultimate', match.cooldown.ultimate, match.powers.ultimate]
    ];
    for (const [name, left, total] of powers) {
      this.#write(name, Math.ceil(left * 10), () => {
        const button = actions.buttons.get(name);
        button.style.setProperty('--p', (left / total).toFixed(3));
        button.classList.toggle('cooling', left > 0);
        button.classList.toggle('ready', left <= 0);
        button.querySelector('.cd').textContent = left > 0 ? Math.ceil(left) : '';
      });
    }
  }
}
