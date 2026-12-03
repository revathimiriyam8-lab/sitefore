import type { ProjectAsset } from '../types/siteforge.ts';

export function addProjectAsset(
  assets: ProjectAsset[],
  asset: ProjectAsset
): ProjectAsset[] {
  const existingIdx = assets.findIndex(
    (a) => a.id === asset.id || a.url === asset.url
  );
  if (existingIdx >= 0) {
    const next = [...assets];
    next[existingIdx] = asset;
    return next;
  }
  return [asset, ...assets];
}

export function renameProjectAsset(
  assets: ProjectAsset[],
  assetId: string,
  nextName: string
): ProjectAsset[] {
  const trimmed = nextName.trim();
  if (!trimmed) return assets;
  return assets.map((a) => (a.id === assetId ? { ...a, name: trimmed } : a));
}

export function removeProjectAsset(
  assets: ProjectAsset[],
  assetId: string
): ProjectAsset[] {
  return assets.filter((a) => a.id !== assetId);
}

export function searchProjectAssets(
  assets: ProjectAsset[],
  query: string
): ProjectAsset[] {
  const q = query.trim().toLowerCase();
  if (!q) return assets;
  return assets.filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.filename.toLowerCase().includes(q) ||
      a.mimeType.toLowerCase().includes(q)
  );
}

export function getTotalAssetBytes(assets: ProjectAsset[]): number {
  return assets.reduce((sum, a) => sum + Math.max(0, a.size || 0), 0);
}
