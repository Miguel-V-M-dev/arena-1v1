// js/physics.js — gravidade e colisão (jogador cilíndrico contra caixas e colunas)
import { CONFIG } from '../config/settings.js';

const EPS = 0.001;
const STEP = 0.35; // altura que o jogador sobe andando (degraus)
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Devolve o empurrão [x, z] necessário para sair do sólido, ou null.
export function overlap(p, s, r) {
  if (s.radius) {
    const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), min = r + s.radius;
    if (d >= min - EPS) return null;
    return d ? [dx * (min - d) / d, dz * (min - d) / d] : [min, 0];
  }
  const dx = p.x - clamp(p.x, s.minX, s.maxX);
  const dz = p.z - clamp(p.z, s.minZ, s.maxZ);
  const d = Math.hypot(dx, dz);
  if (d > 0) return d < r - EPS ? [dx * (r - d) / d, dz * (r - d) / d] : null;
  // Centro dentro da caixa: sai pelo lado mais próximo.
  return [[s.minX - r - p.x, 0], [s.maxX + r - p.x, 0], [0, s.minZ - r - p.z], [0, s.maxZ + r - p.z]]
    .sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0];
}

export function movePlayer(player, move, dt, colliders, speed = CONFIG.player.speed) {
  const { radius, height } = CONFIG.player;
  const p = player.position;
  const limit = CONFIG.arenaSize / 2 - radius;
  const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
  const vx = (cos * move.x - sin * move.y) * speed;
  const vz = (-sin * move.x - cos * move.y) * speed;
  // Passos curtos impedem atravessar sólidos quando o FPS cai.
  const steps = Math.max(1, Math.ceil(dt * 120), Math.ceil((speed * dt) / 0.05));
  const h = dt / steps;

  // Topos até STEP acima dos pés não bloqueiam: viram chão.
  const touches = (q, s) => s.top - q.y > STEP + EPS && q.y + height > s.bottom + EPS;

  for (let i = 0; i < steps; i++) {
    const fromX = p.x, fromZ = p.z;
    p.x = clamp(p.x + vx * h, -limit, limit);
    p.z = clamp(p.z + vz * h, -limit, limit);
    // Em quinas, sair de um sólido pode empurrar para dentro de outro: repete.
    let blocked = true;
    for (let pass = 0; pass < 4 && blocked; pass++) {
      blocked = false;
      for (const s of colliders) {
        const push = touches(p, s) && overlap(p, s, radius);
        if (push) {
          p.x += push[0];
          p.z += push[1];
          blocked = true;
        }
      }
    }
    // Se ainda houver invasão, desfaz o passo.
    if (blocked && colliders.some((s) => touches(p, s) && overlap(p, s, radius))) {
      p.x = fromX;
      p.z = fromZ;
    }

    player.velocityY -= CONFIG.gravity * h;
    const previous = p.y;
    p.y += player.velocityY * h;
    let ground = 0;
    for (const s of colliders) {
      if (previous >= s.top - STEP - EPS && overlap(p, s, radius)) ground = Math.max(ground, s.top);
    }
    if (p.y <= ground) {
      p.y = ground;
      player.velocityY = 0;
    }
  }
}
