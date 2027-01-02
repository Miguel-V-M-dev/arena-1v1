// js/loader.js — carregamento de recursos com progresso
export async function loadResources(manifest, onProgress) {
  const resources = new Map();
  for (const [index, item] of manifest.entries()) {
    onProgress(index / manifest.length, item.label);
    resources.set(item.key, await item.load());
  }
  onProgress(1, 'Pronto');
  return resources;
}

export async function loadJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Falha ao carregar ${url}`);
  return response.json();
}
