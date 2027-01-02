// js/models/loader.js — GLB de modelos e de animações
const files = new Map();

// Nomes esperados dos clipes; cada personagem pode trocar em "clips".
export const CLIP_NAMES = {
  idle: 'Idle', walk: 'Walk', run: 'Run', dash: 'Dash', attack: 'Attack', ability: 'Ability',
  ultimate: 'Ultimate', hit: 'Hit', death: 'Death', victory: 'Victory'
};

export async function loadGLB(url) {
  const [{ GLTFLoader }, { clone }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/utils/SkeletonUtils.js')
  ]);
  if (!files.has(url)) {
    // Um erro não fica guardado: a próxima tentativa carrega de novo.
    files.set(url, new GLTFLoader().loadAsync(url).catch((error) => {
      files.delete(url);
      throw error;
    }));
  }
  const gltf = await files.get(url);
  return { scene: clone(gltf.scene), animations: gltf.animations };
}

// Junta os clipes do modelo com os de arquivos separados. Um arquivo com erro é ignorado.
export async function externalClips(character, embedded, urls, prefix = '') {
  const clips = [...embedded];
  for (const url of urls ?? []) {
    try {
      clips.push(...(await loadGLB(url)).animations);
    } catch (error) {
      console.warn(`Animação não carregada (${url}).`, error.message);
    }
  }
  const found = {};
  for (const [state, name] of Object.entries({ ...CLIP_NAMES, ...character.clips })) {
    const wanted = state === 'ability' ? [name, 'Cast'] : [name];
    const clip = clips.find((c) => wanted.some((n) => c.name === prefix + n));
    if (clip) found[state] = clip;
  }
  return found;
}
