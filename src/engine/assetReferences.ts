import type { ProjectAsset, SiteElement, SiteProject } from '../types/siteforge.ts';

export interface AssetReference {
  pageSlug: string;
  elementId: string;
  elementName: string;
}

function walkElementRefs(
  elements: SiteElement[],
  pageSlug: string,
  refMap: Map<string, AssetReference[]>
): void {
  for (const el of elements) {
    const src = el.attributes?.src?.trim();
    if (src) {
      if (!refMap.has(src)) refMap.set(src, []);
      refMap.get(src)!.push({
        pageSlug,
        elementId: el.id,
        elementName: el.name,
      });
    }
    if (el.children.length > 0) {
      walkElementRefs(el.children, pageSlug, refMap);
    }
  }
}

export function buildAssetReferenceMap(
  project: SiteProject
): Map<string, AssetReference[]> {
  const refMap = new Map<string, AssetReference[]>();
  for (const page of project.pages) {
    walkElementRefs(page.elements, page.slug, refMap);
  }
  return refMap;
}

export function findUnusedProjectAssets(project: SiteProject): ProjectAsset[] {
  const refMap = buildAssetReferenceMap(project);
  return project.assets.filter((asset) => {
    const refs = refMap.get(asset.url);
    return !refs || refs.length === 0;
  });
}

export function deduplicateProjectAssets(
  assets: ProjectAsset[]
): ProjectAsset[] {
  const seenUrls = new Set<string>();
  const result: ProjectAsset[] = [];
  for (const asset of assets) {
    if (seenUrls.has(asset.url)) continue;
    seenUrls.add(asset.url);
    result.push(asset);
  }
  return result;
}
