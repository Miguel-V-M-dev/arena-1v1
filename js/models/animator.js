// js/models/animator.js — camadas sobre o AnimationMixer com transições por peso
import * as THREE from 'three';

const LOCOMOTION = ['idle', 'walk', 'run'];
const LOWER_BODY = /hips|leg|knee|foot|toe/i;
// Só estas ações deixam as pernas com a caminhada; dash e vitória usam o corpo todo.
const UPPER_BODY = ['attack', 'attack0', 'attack1', 'attack2', 'ability', 'ultimate', 'hit'];

// Valor de um canal (quadros igualmente espaçados) na fração u da duração.
function sample(values, u) {
  const at = u * (values.length - 1);
  const i = Math.min(Math.floor(at), values.length - 2);
  return values[i] + (values[i + 1] - values[i]) * (at - i);
}

// channels: {'no.rotation[x]' ou 'no.position[y]': [quadros]}; base: posição de repouso de cada nó.
// Gera quaternion e position, os mesmos formatos do glTF, para clipes externos se misturarem.
export function makeClip(name, duration, channels, base = {}) {
  const nodes = {};
  for (const [path, values] of Object.entries(channels)) {
    const [, node, property, axis] = path.match(/^(.*)\.(rotation|position)\[([xyz])\]$/);
    ((nodes[`${node}|${property}`] ??= {}))[axis] = values;
  }
  const times = Array.from({ length: 25 }, (_, i) => (i / 24) * duration);
  const euler = new THREE.Euler();
  const quaternion = new THREE.Quaternion();
  const tracks = Object.entries(nodes).map(([key, axes]) => {
    const [node, property] = key.split('|');
    const turn = property === 'rotation';
    const values = times.flatMap((_, i) => {
      const [x, y, z] = ['x', 'y', 'z'].map((axis) =>
        axes[axis] ? sample(axes[axis], i / 24) : turn ? 0 : base[node]?.[axis] ?? 0);
      return turn ? quaternion.setFromEuler(euler.set(x, y, z)).toArray() : [x, y, z];
    });
    return turn
      ? new THREE.QuaternionKeyframeTrack(`${node}.quaternion`, times, values)
      : new THREE.VectorKeyframeTrack(`${node}.position`, times, values);
  });
  return new THREE.AnimationClip(name, duration, tracks);
}

export function createAnimator(root, provisional) {
  const mixer = new THREE.AnimationMixer(root);
  const layers = {};
  let speed = 0;
  let last = 'idle';

  // Clipes provisórios de ações são aditivos: somam ao andar sem travar as pernas.
  function set(name, source, external = false) {
    if (layers[name]) {
      layers[name].action.stop();
      mixer.uncacheClip(layers[name].clip);
    }
    const loop = LOCOMOTION.includes(name);
    let clip = source.clone();
    if (external && UPPER_BODY.includes(name)) clip.tracks = clip.tracks.filter((t) => !LOWER_BODY.test(t.name));
    if (!external && !loop && name !== 'death') clip = THREE.AnimationUtils.makeClipAdditive(clip);
    const action = mixer.clipAction(clip);
    if (!external && !loop && name !== 'death') action.blendMode = THREE.AdditiveAnimationBlendMode;
    if (!loop) {
      action.setLoop(THREE.LoopOnce);
      action.clampWhenFinished = true;
    }
    action.setEffectiveWeight(0);
    if (loop) action.play();
    layers[name] = { action, clip, external, loop, weight: 0, left: 0 };
  }
  for (const [name, clip] of Object.entries(provisional)) set(name, clip);

  const animator = {
    layers,
    set,
    get dead() {
      return layers.death?.left > 0;
    },
    move(value) {
      speed = value;
    },
    play(name, duration) {
      const layer = layers[name];
      if (!layer || (animator.dead && name !== 'death')) return;
      layer.left = name === 'death' ? Infinity : duration ?? layer.clip.duration;
      layer.action.reset().setDuration(duration ?? layer.clip.duration).play();
    },
    // Levanta depois da morte com transição, sem salto.
    rise() {
      if (layers.death) layers.death.left = 0;
    },
    revive() {
      for (const layer of Object.values(layers)) {
        layer.left = 0;
        layer.weight = 0;
        if (!layer.loop) layer.action.stop();
      }
      speed = 0;
      if (layers.idle) layers.idle.weight = 1;
      animator.update(0);
    },
    update(dt) {
      const gait = speed < 0.1 ? 'idle' : speed < 3.5 || !layers.run ? 'walk' : 'run';
      // Ao trocar caminhar/correr, mantém a fase do passo para as pernas não se anularem.
      if (gait !== last && gait !== 'idle' && last !== 'idle') {
        const from = layers[last], to = layers[gait];
        to.action.time = ((from.action.time / from.clip.duration) % 1) * to.clip.duration;
      }
      last = gait;
      for (const [name, layer] of Object.entries(layers)) {
        let target;
        if (layer.loop) target = !animator.dead && name === gait ? 1 : 0;
        else {
          layer.left -= dt;
          target = layer.left > 0 ? 1 : 0;
        }
        const step = dt / (layer.loop ? 0.2 : target ? 0.07 : 0.15);
        layer.weight += THREE.MathUtils.clamp(target - layer.weight, -step, step);
        // Clipe externo de ação não é aditivo: precisa pesar mais que o de andar.
        layer.action.setEffectiveWeight(layer.weight * (layer.external && !layer.loop && name !== 'death' ? 10 : 1));
      }
      mixer.update(dt);
    }
  };
  animator.revive();
  return animator;
}
