// js/ui.js — telas, navegação e formulário de opções
import { CLASSES } from '../config/classes.js';

export class UI {
  show(name) {
    document.querySelectorAll('.screen').forEach((screen) => {
      const active = screen.dataset.screen === name;
      // Menus que saem continuam visíveis durante a animação, sem aceitar toques.
      if (!active && screen.classList.contains('active') && screen.classList.contains('side')) {
        screen.classList.add('closing');
        screen.closingTimer = setTimeout(() => screen.classList.remove('closing'), 180);
      }
      if (active) {
        clearTimeout(screen.closingTimer);
        screen.classList.remove('closing');
      }
      screen.classList.toggle('active', active);
    });
  }

  bindNavigation(onNavigate) {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-go]');
      if (button) onNavigate(button.dataset.go);
    });
  }

  bindSettings(settings, onChange) {
    document.querySelectorAll('[data-setting]').forEach((input) => {
      const key = input.dataset.setting;
      input.value = settings[key];
      input.addEventListener('input', () => {
        settings[key] = input.type === 'range' ? Number(input.value) : input.value;
        onChange(settings);
      });
    });
  }

  setPause(match) {
    document.getElementById('restart').hidden = !match.canRestart;
    document.getElementById('pause-title').textContent = match.online ? 'A partida continua' : 'Pausa';
  }

  bindTabs() {
    const tabs = document.querySelectorAll('[data-tab]');
    tabs.forEach((tab) => tab.addEventListener('click', () => {
      tabs.forEach((other) => other.setAttribute('aria-selected', String(other === tab)));
      document.querySelectorAll('[data-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.panel !== tab.dataset.tab;
      });
    }));
  }

  bindClasses(settings, onChange) {
    const list = document.getElementById('classes');
    const mark = () => {
      [...list.children].forEach((card) =>
        card.setAttribute('aria-pressed', String(card.dataset.id === settings.character)));
      const c = CLASSES.find((item) => item.id === settings.character);
      document.getElementById('class-detail').textContent =
        `Vida ${c.health} · Velocidade ${c.speed}. ${c.attack.name}, ${c.ability.name}, ${c.ultimate.name}. Passiva: ${c.passive.name}.`;
    };
    for (const { id, name, icon, role } of CLASSES) {
      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.id = id;
      card.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>${name}<small>${role}</small>`;
      card.addEventListener('click', () => {
        settings.character = id;
        mark();
        onChange(settings);
      });
      list.append(card);
    }
    mark();
  }

  setProgress(ratio, label) {
    document.getElementById('progress').value = ratio;
    document.getElementById('loading-text').textContent = label;
  }
}
