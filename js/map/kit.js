// js/map/kit.js — junta geometria estática e registra colisões
import * as THREE from 'three';
import { part, box, tube, merge } from '../models/parts.js';

export function createKit(scene, materials) {
  const static_ = new THREE.Group();
  const colliders = [];
  const spinners = [];
  const kit = {
    m: materials,
    scene,
    colliders,
    spinners,
    add: (geometry, material, x, y, z, rx, ry, rz) => part(static_, geometry, material, x, y, z, rx, ry, rz),
    // Colisão em caixa; open = barra o jogador, mas deixa tiros passarem (grades).
    solid(w, d, x, z, bottom, top, open = false) {
      colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, bottom, top, open });
    },
    column(radius, x, z, bottom, top) {
      colliders.push({ x, z, radius, bottom, top });
    },
    // Bloco visível e sólido; y é a base.
    block(w, h, d, x, y, z, material) {
      kit.add(box(w, h, d), material, x, y + h / 2, z);
      kit.solid(w, d, x, z, y, y + h);
    },
    cylinder(radius, h, x, y, z, material, solid = true) {
      kit.add(tube(radius, h), material, x, y + h / 2, z);
      if (solid) kit.column(radius, x, z, y, y + h);
    },
    finish() {
      merge(static_);
      // Textura por coordenadas do mundo: mesma escala em paredes, piso e máquinas.
      for (const mesh of static_.children) {
        const { position, normal, uv } = mesh.geometry.attributes;
        for (let i = 0; i < position.count; i++) {
          const nx = Math.abs(normal.getX(i)), ny = Math.abs(normal.getY(i)), nz = Math.abs(normal.getZ(i));
          const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
          if (ny >= nx && ny >= nz) uv.setXY(i, x / 4, z / 4);
          else if (nx >= nz) uv.setXY(i, z / 4, y / 4);
          else uv.setXY(i, x / 4, y / 4);
        }
        mesh.receiveShadow = true;
        mesh.castShadow = !mesh.material.transparent && !mesh.material.isMeshBasicMaterial;
      }
      scene.add(static_);
    }
  };
  return kit;
}
