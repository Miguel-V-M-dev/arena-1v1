// js/models/actor.js — personagem de corpo inteiro: modelo, GLB externo e estados
import * as THREE from 'three';
import { buildCharacter } from '../character-model.js';
import { createAnimator } from './animator.js';
import { bodyClips, rootClips } from './clips.js';
import { loadGLB, externalClips } from './loader.js';

export function createActor(character) {
  const object = new THREE.Group();
  const placeholder = buildCharacter(character);
  object.add(placeholder);
  let orbit = placeholder.userData.orbit;

  const actor = {
    id: character.id,
    object,
    placeholder: true,
    speed: 0,
    animator: createAnimator(placeholder, bodyClips()),
    play(state, duration) {
      actor.animator.play(state, duration);
    },
    revive() {
      actor.speed = 0;
      actor.animator.revive();
    },
    update(dt, time) {
      if (orbit) orbit.rotation.y = time * 1.5;
      actor.animator.move(actor.speed);
      actor.animator.update(dt);
    }
  };

  const { model, animations = null } = character.assets ?? {};
  (async () => {
    let embedded = [];
    if (model) {
      const gltf = await loadGLB(model);
      // O GLB fica dentro de um grupo, que os clipes provisórios conseguem mover.
      const rig = new THREE.Group();
      rig.add(gltf.scene);
      object.remove(placeholder);
      object.add(rig);
      orbit = null;
      actor.animator = createAnimator(rig, rootClips());
      actor.placeholder = false;
      embedded = gltf.animations;
    }
    for (const [state, clip] of Object.entries(await externalClips(character, embedded, animations))) {
      // Entra com transição, sem interromper o que estiver tocando.
      actor.animator.set(state, clip, true);
    }
  })().catch((error) => console.warn(`GLB não carregado (${model}); usando o provisório.`, error.message));
  return actor;
}
