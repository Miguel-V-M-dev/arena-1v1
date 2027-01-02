// js/combat.js — dano, mira, projéteis e efeitos com duração. Não conhece personagens.
import * as THREE from 'three';
import { ABILITIES } from './abilities.js';
import { updatePassive } from './passives.js';
import { movePlayer } from './physics.js';

// Distância até a caixa ao longo do raio (método das faixas), ou Infinity.
export function rayBox(o, d, box) {
  let near = 0, far = Infinity;
  for (const [p, v, min, max] of [[o.x, d.x, box.minX, box.maxX], [o.y, d.y, box.bottom, box.top], [o.z, d.z, box.minZ, box.maxZ]]) {
    if (Math.abs(v) < 1e-8) {
      if (p < min || p > max) return Infinity;
      continue;
    }
    const a = (min - p) / v, b = (max - p) / v;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
    if (near > far) return Infinity;
  }
  return near;
}

const around = (x, z, r, bottom, top) => ({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, bottom, top });

export class Combat {
  fighters = [];
  shots = [];
  timers = [];

  constructor(scene, colliders, effects) {
    this.scene = scene;
    this.effects = effects;
    this.colliders = colliders;
    this.walls = colliders.filter((s) => !s.fighter && !s.open).map((s) => (s.radius ? around(s.x, s.z, s.radius, s.bottom, s.top) : s));
    this.shard = new THREE.OctahedronGeometry(0.12);
  }

  reset(fighters) {
    this.shots.forEach((shot) => this.scene.remove(shot.mesh));
    this.shots = [];
    this.timers = [];
    this.effects.clear();
    this.fighters = fighters;
    for (const f of fighters) Object.assign(f, {
      health: f.maxHealth, shield: null, buff: null, heal: null, knock: null, motion: null, combo: null, velocityY: 0, stacks: 0, stackTime: 0, sinceHit: 0
    });
  }

  perform(caster, spec) {
    return ABILITIES[spec.type](this, caster, spec);
  }

  later(time, run) {
    this.timers.push({ time, run });
  }

  aim({ position, yaw, pitch, eyeHeight = 1.7 }) {
    return {
      origin: new THREE.Vector3(position.x, position.y + eyeHeight, position.z),
      dir: new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
    };
  }

  foes(caster) {
    return this.fighters.filter((f) => f !== caster && f.health > 0);
  }

  // Golpes e áreas não alcançam outro andar (passarelas).
  level(a, b) {
    return Math.abs(a.position.y - b.position.y) < 1.5;
  }

  sees(caster, foe) {
    const { origin } = this.aim(caster);
    const dir = new THREE.Vector3(foe.position.x, foe.position.y + 1.1, foe.position.z).sub(origin).normalize();
    return this.trace(caster, origin, dir, 60).target === foe;
  }

  // Há linha livre entre um ponto e o peito do alvo?
  clear(from, foe) {
    const dir = new THREE.Vector3(foe.position.x, foe.position.y + 1.1, foe.position.z).sub(from);
    const distance = dir.length();
    dir.normalize();
    return !this.walls.some((wall) => rayBox(from, dir, wall) < distance);
  }

  push(target, x, z, distance, speed) {
    target.knock = { x, z, left: distance, speed };
  }

  // Empurrões e gravidade respeitam as mesmas colisões do movimento do jogador.
  slide(f, dt) {
    const knock = f.knock;
    const step = knock ? Math.min(knock.left, knock.speed * dt) : 0;
    const proxy = { position: f.position, velocityY: f.velocityY ?? 0, yaw: knock ? Math.atan2(-knock.x, -knock.z) : 0 };
    const others = this.colliders.filter((s) => s !== f.body);
    movePlayer(proxy, { x: 0, y: knock ? 1 : 0 }, knock ? step / knock.speed : dt, others, knock?.speed ?? 0);
    f.velocityY = proxy.velocityY;
    // O corpo sólido acompanha o personagem, inclusive a altura.
    const { x, y, z } = f.position;
    if (f.body) Object.assign(f.body, { x, z, bottom: y, top: y + 1.85 });
    if (knock && (knock.left -= step) <= 0.001) f.knock = null;
  }

  trace(caster, origin, dir, range, { radius = 0, pierce = false } = {}) {
    let distance = dir.y < 0 ? Math.min(range, -origin.y / dir.y) : range;
    if (!pierce) for (const wall of this.walls) distance = Math.min(distance, rayBox(origin, dir, wall));
    let target = null;
    for (const foe of this.foes(caster)) {
      const { x, y, z } = foe.position;
      const hit = rayBox(origin, dir, around(x, z, 0.45 + radius, y - radius, y + 1.85 + radius));
      if (hit <= distance) {
        distance = hit;
        target = foe;
      }
    }
    return { distance, target };
  }

  shoot(caster, origin, dir, damage, speed) {
    const mesh = new THREE.Mesh(this.shard, this.effects.material(caster.shardColor ?? caster.color));
    mesh.position.copy(origin);
    mesh.scale.set(1, 1, 2.5);
    mesh.lookAt(origin.clone().add(dir));
    this.scene.add(mesh);
    // Só o desenho parte da arma; a trajetória que causa dano continua saindo dos olhos.
    const offset = caster.muzzle && origin.distanceTo(this.aim(caster).origin) < 0.01 ? caster.muzzle().sub(origin) : new THREE.Vector3();
    mesh.position.add(offset);
    this.shots.push({ mesh, caster, dir: dir.clone(), at: origin.clone(), offset, age: 0, damage, speed, life: 2 });
  }

  // kind: 'ranged' (disparos, reduzidos pela armadura), 'area' ou corpo a corpo.
  damage(target, amount, source, kind) {
    if (target.health <= 0) return;
    target.sinceHit = 0;
    const focus = source?.passive?.type === 'focus' ? source.passive : null;
    let value = amount * (source?.buff?.damage ?? 1) * (focus ? 1 + source.stacks * focus.perStack : 1);
    value *= 1 - (target.buff?.resist ?? 0);
    if (kind === 'ranged' && target.passive?.type === 'armor') value *= 1 - target.passive.reduce;
    value = Math.round(value);
    if (focus) {
      source.stacks = Math.min(focus.max, source.stacks + 1);
      source.stackTime = focus.decay;
    }
    if (target.shield) {
      const absorbed = Math.min(target.shield.amount, value);
      target.shield.amount -= absorbed;
      value -= absorbed;
      if (target.shield.amount <= 0) target.shield = null;
    }
    target.health = Math.max(0, target.health - value);
    const { x, y, z } = target.position;
    this.effects.burst(new THREE.Vector3(x, y + 1.3, z), source?.color ?? 0xffffff, 8);
    target.onDamage?.(target.health);
  }

  // elapsed (tempo real) governa as durações; dt limitado, o movimento dos projéteis.
  update(dt, elapsed = dt) {
    for (const timer of [...this.timers]) {
      timer.time -= elapsed;
      if (timer.time > 0) continue;
      this.timers.splice(this.timers.indexOf(timer), 1);
      timer.run();
    }
    this.shots = this.shots.filter((shot) => {
      const step = shot.speed * dt;
      // Testa o trecho percorrido, para não atravessar alvo nem parede.
      const { distance, target } = this.trace(shot.caster, shot.at, shot.dir, step);
      shot.at.addScaledVector(shot.dir, distance);
      shot.age += dt;
      shot.mesh.position.copy(shot.at).addScaledVector(shot.offset, Math.max(0, 1 - shot.age / 0.2));
      shot.life -= dt;
      if (!target && distance >= step && shot.life > 0) return true;
      if (target) this.damage(target, shot.damage, shot.caster, 'ranged');
      else this.effects.burst(shot.at, shot.caster.color, 3);
      this.scene.remove(shot.mesh);
      return false;
    });
    for (const f of this.fighters) {
      if ((f.knock || f.body) && f.health > 0) this.slide(f, dt);
      if (f.combo) f.combo.left -= elapsed;
      updatePassive(this, f, elapsed);
      if (f.heal) f.health = Math.min(f.maxHealth, f.health + f.heal.rate * Math.min(elapsed, f.heal.time));
      for (const key of ['heal', 'shield', 'buff']) {
        if (f[key] && (f[key].time -= elapsed) <= 0) f[key] = null;
      }
    }
    this.effects.update(dt);
  }
}
