// js/game.js — cena, arena provisória e loop principal
import * as THREE from 'three';
import { CONFIG } from '../config/settings.js';
import { FirstPersonCamera } from './camera.js';
import { Player } from './player.js';
import { buildArena } from './arena.js';
import { Controls } from './controls.js';
import { movePlayer } from './physics.js';
import { Actions } from './actions.js';
import { Match } from './match.js';
import { Hud } from './hud.js';
import { MenuScene } from './menu-scene.js';
import { isFocused } from './passives.js';
import { Combat } from './combat.js';
import { Effects } from './effects.js';
import { Preview } from './preview.js';
import { buildViewmodel, updateViewmodel } from './character-model.js';
import { createActor } from './models/actor.js';
import { CLASSES } from '../config/classes.js';

export class Game {
  playing = false;
  dash = { left: 0, cooldown: 0, move: null };

  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    // A sombra do menu é calculada uma vez, pois o cenário é parado.
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene = new THREE.Scene();
    this.player = new Player('local', CONFIG.spawns[0]);
    this.controls = new Controls(document.getElementById('joystick'));
    this.actions = new Actions(document.querySelector('[data-screen="game"]'), canvas, (name) => this.onAction(name));
    this.match = new Match();
    this.hud = new Hud(document.querySelector('[data-screen="game"]'));
    this.view = new FirstPersonCamera(canvas, this.player);
    // Reage ao tamanho real do canvas (barra de endereço, rotação, tela cheia).
    // Mãos em cena própria, desenhada por cima: nunca atravessam paredes.
    this.hands = new THREE.Scene();
    this.handsCamera = new THREE.PerspectiveCamera(CONFIG.fov, 1, 0.01, 5);
    const light = new THREE.DirectionalLight(0xfff1d6, 2);
    light.position.set(1, 2, 1);
    this.hands.add(light, new THREE.HemisphereLight(0xdbe9ff, 0x55504a, 1.8));
    this.preview = new Preview();
    new ResizeObserver(() => this.resize()).observe(canvas);
  }

  buildArena() {
    this.arena = buildArena(this.scene);
    this.colliders = this.arena.colliders;
    // Boneco de treino: alvo parado, sólido, que volta 3 s depois de cair.
    this.dummy = { id: 'dummy', name: 'Boneco de treino', position: { x: 6, y: 0, z: 13 }, maxHealth: 1000, yaw: 0, color: 0xffffff };
    this.dummy.body = this.dummyBody = { x: 6, z: 13, radius: 0.45, bottom: 0, top: 1.85, fighter: true };
    this.colliders.push(this.dummyBody);
    this.combat = new Combat(this.scene, this.colliders, new Effects(this.scene));
    this.dummy.onDamage = (health) => {
      if (health > 0) this.dummyActor.play('hit');
      if (health > 0) return;
      this.dummyBody.top = 0;
      this.viewmodel.userData.animator.play('victory');
      this.dummyActor.play('death');
      // O corpo cai antes de sumir.
      this.combat.later(1.3, () => (this.dummyModel.visible = false));
      this.dummy.knock = null;
      this.combat.later(3, () => {
        // Renasce sempre no ponto de origem.
        Object.assign(this.dummy.position, { x: 6, y: 0, z: 13 });
        Object.assign(this.dummyBody, { x: 6, z: 13, bottom: 0 });
        this.dummy.velocityY = 0;
        this.dummy.health = this.dummy.maxHealth;
        this.dummyBody.top = 1.85;
        this.dummyModel.visible = true;
        this.dummyActor.revive();
      });
    };
  }

  buildMenu() {
    this.menu = new MenuScene();
  }

  onAction(name) {
    if (name === 'info') {
      const panel = document.getElementById('info');
      const { health, speed, attack, ability, ultimate, passive } = this.character;
      document.getElementById('info-powers').textContent =
        `Vida ${health}, velocidade ${speed} m/s. Básico: ${attack.name}. Habilidade: ${ability.name}. Ultimate: ${ultimate.name}. Passiva: ${passive.name}.`;
      panel.hidden = !panel.hidden;
    } else if (name === 'dash') {
      this.startDash();
    } else if (name === 'attack') {
      this.attack();
    } else if (!this.match.use(name)) {
      this.notify('Ainda recarregando');
    } else {
      this.use(this.character[name]);
      this.viewmodel.userData.animator.play(name);
      this.notify(this.character[name].name);
    }
  }

  // Boca da arma convertida do espaço das mãos para o mundo.
  muzzle() {
    const point = this.viewmodel.userData.muzzle;
    if (!point) return null;
    this.hands.updateMatrixWorld();
    this.view.followPlayer();
    this.view.camera.updateMatrixWorld();
    return point.getWorldPosition(new THREE.Vector3()).applyMatrix4(this.view.camera.matrixWorld);
  }

  use(spec) {
    const cooldown = this.combat.perform(this.player, spec);
    this.audio?.play(spec.sound);
    return cooldown;
  }

  attack() {
    if (this.attackWait > 0) return;
    const spec = this.character.attack;
    const cooldown = this.use(spec) ?? spec.cooldown;
    this.attackWait = cooldown / (this.player.buff?.attackSpeed ?? 1);
    const arms = this.viewmodel.userData;
    arms.punch = spec.hits ? (this.player.combo.step - 1) % 3 : 1;
    arms.animator.play(`attack${arms.punch}`, Math.min(0.4, this.attackWait + 0.05));
  }

  notify(text) {
    const notice = document.getElementById('notice');
    notice.textContent = text;
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => { notice.textContent = ''; }, 900);
  }

  startDash() {
    if (this.dash.cooldown > 0) return;
    const move = this.controls.getMove();
    const length = Math.hypot(move.x, move.y);
    const { dash } = this.character;
    // Cada classe escolhe a direção: investida, impulso livre ou esquiva lateral.
    const free = length ? { x: move.x / length, y: move.y / length } : { x: 0, y: 1 };
    const directions = { forward: { x: 0, y: 1 }, side: { x: move.x < 0 ? -1 : 1, y: 0 }, move: free };
    this.dash = { left: dash.duration, cooldown: dash.cooldown, total: dash.cooldown, speed: dash.speed, damage: dash.damage, move: directions[dash.mode] };
    this.audio?.play(dash.sound);
    this.viewmodel.userData.animator.play('dash');
  }

  // dt é limitado para a física; elapsed é o tempo real, usado no relógio e nas recargas.
  update(dt, elapsed = dt) {
    const { dash, player } = this;
    // Investida (habilidade) e dash movem o jogador do mesmo jeito.
    const burst = player.motion?.left > 0 ? player.motion : dash.left > 0 ? dash : null;
    // O último quadro é cortado para a distância não depender do FPS.
    const step = burst ? Math.min(dt, burst.left) : dt;
    const { x: fromX, z: fromZ } = player.position;
    movePlayer(player, burst ? burst.move : this.controls.getMove(), step, this.colliders,
      burst ? burst.speed : this.character.speed * (player.buff?.speed ?? 1));
    if (burst) burst.left = Math.max(0, burst.left - step);
    // Causa dano uma vez ao encostar no alvo.
    if (burst?.damage) {
      for (const foe of this.combat.foes(player)) {
        if (Math.hypot(foe.position.x - player.position.x, foe.position.z - player.position.z) > 1.4 || !this.combat.sees(player, foe) || !this.combat.level(player, foe)) continue;
        this.combat.damage(foe, burst.damage, player);
        burst.damage = 0;
      }
    }
    this.attackWait = Math.max(0, this.attackWait - elapsed);
    if (this.playing && this.actions.isHeld('attack')) this.attack();
    // Deslocamento real: contra uma parede as mãos não "correm".
    const moved = Math.hypot(player.position.x - fromX, player.position.z - fromZ);
    const pace = burst || !step ? 0 : moved / step;
    updateViewmodel(this.viewmodel, dt, this.match.time, pace);
    this.dummyActor.speed = this.dummy.knock?.speed ?? 0;
    this.dummyActor.update(dt, this.match.time);
    this.combat.update(dt, elapsed);
    dash.cooldown = Math.max(0, dash.cooldown - elapsed);
    this.match.update(elapsed);
  }

  applySettings({ sensitivity, quality, controlSize, character }) {
    const chosen = CLASSES.find((item) => item.id === character);
    document.querySelector('#info h2').textContent = `${chosen.name} · ${chosen.role}`;
    this.hud.setClass(chosen);
    this.character = chosen;
    this.preview.show(chosen);
    this.menu.moon.castShadow = quality !== 'low';
    // Sombras da arena só em "Alta": custam caro no celular.
    this.arena.sun.castShadow = quality === 'high';
    this.renderer.shadowMap.needsUpdate = true;
    document.documentElement.style.setProperty('--control-scale', controlSize);
    this.view.sensitivity = sensitivity;
    this.quality = quality;
    this.resize();
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.renderer.domElement;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, CONFIG.pixelRatio[this.quality] ?? 1);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.view.camera.aspect = width / height;
    this.view.camera.updateProjectionMatrix();
    this.preview.setSize(width, height);
    this.handsCamera.aspect = width / height;
    this.handsCamera.updateProjectionMatrix();
    if (!this.menu) return;
    this.menu.camera.aspect = width / height;
    this.menu.camera.updateProjectionMatrix();
  }

  restart() {
    const { character, player, dummy } = this;
    player.reset();
    Object.assign(dummy.position, { x: 6, y: 0, z: 13 });
    Object.assign(this.dummyBody, { x: 6, z: 13, bottom: 0 });
    player.passive = character.passive;
    Object.assign(player, { maxHealth: character.health, color: character.model.glow, eyeHeight: character.eyeHeight,
      shardColor: character.model.shot });
    player.muzzle = () => this.muzzle();
    this.match.reset({ ability: character.ability.cooldown, ultimate: character.ultimate.cooldown });
    this.combat.reset(this.match.online ? [player] : [player, dummy]);
    this.match.opponent = this.match.online ? null : dummy;
    this.attackWait = 0;
    this.dummyBody.top = this.match.online ? 0 : 1.85;
    // O boneco usa o modelo de outra classe.
    const other = CLASSES[(CLASSES.indexOf(character) + 1) % CLASSES.length];
    if (this.dummyActor?.id !== other.id) {
      this.scene.remove(this.dummyModel);
      // Reaproveita o personagem para não acumular texturas a cada troca de classe.
      this.dummyActors ??= new Map();
      if (!this.dummyActors.has(other.id)) this.dummyActors.set(other.id, createActor(other));
      this.dummyActor = this.dummyActors.get(other.id);
      this.dummyModel = this.dummyActor.object;
      this.dummyModel.position.copy(dummy.position);
      this.scene.add(this.dummyModel);
    }
    this.dummyActor.revive();
    this.dummyModel.visible = !this.match.online;
    if (this.viewmodel) this.hands.remove(this.viewmodel);
    this.viewmodel = buildViewmodel(character);
    this.hands.add(this.viewmodel);
    this.viewmodel.userData.animator.revive();
    updateViewmodel(this.viewmodel, 0, 0, 0);
    this.dash = { left: 0, cooldown: 0, move: null };
    document.getElementById('info').hidden = true;
  }

  setMode(state, previous) {
    this.screen = state;
    if (state === 'game' && previous !== 'pause') this.restart();
    this.playing = state === 'game';
    this.view.enabled = this.playing;
    this.controls.setEnabled(this.playing);
    this.actions.setEnabled(this.playing);
    if (!this.playing) {
      this.view.release();
      if (document.pointerLockElement) document.exitPointerLock();
    }
    // Configurações abertas pela pausa continuam dentro da partida.
    this.inMatch = this.playing || state === 'pause' || (state === 'settings' && previous === 'pause');
    if (!this.playing) {
      clearTimeout(this.noticeTimer);
      document.getElementById('notice').textContent = '';
    }
  }

  start() {
    let last = 0;
    this.renderer.setAnimationLoop((time) => {
      const elapsed = (time - last) / 1000;
      const dt = Math.min(elapsed, 0.05);
      last = time;
      // Offline a pausa congela tudo; online só o controle local é desligado.
      if (this.playing || (this.inMatch && this.match.online)) this.update(dt, elapsed);
      if (this.inMatch) this.hud.update(this);
      // Cada cenário calcula sua sombra estática ao voltar a ser exibido.
      if (this.inMatch !== this.shownMatch) {
        this.shownMatch = this.inMatch;
        this.renderer.shadowMap.needsUpdate = true;
      }
      if (this.inMatch) {
        this.view.followPlayer();
        this.arena.update(this.match.time);
        document.querySelector('.crosshair').classList.toggle('focused', isFocused(this.player));
        const { passive, stacks } = this.player;
        const meter = document.getElementById('streak');
        meter.hidden = passive.type !== 'focus';
        meter.firstElementChild.style.width = `${passive.type === 'focus' ? (stacks / passive.max) * 100 : 0}%`;
        this.dummyModel.position.copy(this.dummy.position);
        const { position } = this.player;
        this.dummyModel.rotation.y = Math.atan2(position.x - this.dummy.position.x, position.z - this.dummy.position.z);
        this.renderer.render(this.scene, this.view.camera);
        this.renderer.autoClear = false;
        this.renderer.clearDepth();
        this.renderer.render(this.hands, this.handsCamera);
        this.renderer.autoClear = true;
      } else if (this.screen === 'characters') {
        this.preview.update(time / 1000);
        this.renderer.render(this.preview.scene, this.preview.camera);
      } else {
        this.menu.update(time / 1000);
        this.renderer.render(this.menu.scene, this.menu.camera);
      }
    });
  }
}
