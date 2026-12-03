import type { SiteProject } from '../types/siteforge.ts';

import { collectElementImages } from './treeOps.ts';

export interface GeneratedAssetEntry {
  sourceUrl: string;
  exportPath: string;
  referencedOnPages: string[];
  kind: 'image' | 'icon' | 'asset';
}

export interface GeneratedAssetManifest {
  projectSlug: string;
  generatedAt: string;
  totalAssets: number;
  entries: GeneratedAssetEntry[];
}

function deriveFilename(url: string, index: number): string {
  const clean = url.split('?')[0].split('#')[0];
  const raw = clean.split('/').pop() || `asset-${index + 1}.png`;
  const safe = raw.replace(/[^a-zA-Z0-9._-]/g, '-');
  return safe || `asset-${index + 1}.png`;
}

export function buildGeneratedAssetManifest(
  project: SiteProject,
  generatedAt = new Date().toISOString()
): GeneratedAssetManifest {
  const byUrl = new Map<string, Set<string>>();

  for (const page of project.pages) {
    const urls = collectElementImages(page.elements);
    for (const url of urls) {
      if (!url || url.startsWith('data:')) continue;
      if (!byUrl.has(url)) byUrl.set(url, new Set());
      byUrl.get(url)!.add(page.slug);
    }
  }

  for (const asset of project.assets) {
    if (!asset.url || asset.url.startsWith('data:')) continue;
    if (!byUrl.has(asset.url)) {
      byUrl.set(asset.url, new Set());
    }
  }

  const usedFilenames = new Set<string>();
  const entries: GeneratedAssetEntry[] = [];
  let index = 0;

  for (const [sourceUrl, pageSlugs] of byUrl.entries()) {
    let filename = deriveFilename(sourceUrl, index);
    while (usedFilenames.has(filename)) {
      filename = `${index + 1}-${filename}`;
    }
    usedFilenames.add(filename);
    entries.push({
      sourceUrl,
      exportPath: `assets/images/${filename}`,
      referencedOnPages: Array.from(pageSlugs).sort(),
      kind: filename.endsWith('.svg') ? 'icon' : 'image',
    });
    index += 1;
  }

  return {
    projectSlug: project.slug,
    generatedAt,
    totalAssets: entries.length,
    entries,
  };
}

export function buildAssetPathMap(
  manifest: GeneratedAssetManifest
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const entry of manifest.entries) {
    map[entry.sourceUrl] = entry.exportPath;
  }
  return map;
}
