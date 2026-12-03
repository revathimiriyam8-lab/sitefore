import type { ProjectAsset } from '../types/siteforge.ts';

export const IMAGE_BUDGET_BYTES = 500 * 1024;

export interface ImageOptimizationPlan {
  targetWidth: number;
  targetHeight: number;
  recommendedFormat: 'webp' | 'avif' | 'svg';
  loading: 'lazy' | 'eager';
  decoding: 'async';
  needsCompression: boolean;
}

export function planImageOptimization(
  asset: ProjectAsset,
  options: { width?: number; height?: number; aboveTheFold?: boolean } = {}
): ImageOptimizationPlan {
  const rawWidth = options.width ?? 1600;
  const rawHeight = options.height ?? 900;
  const maxDim = 1920;
  const scale = rawWidth > maxDim ? maxDim / rawWidth : 1;

  const isSvg = asset.mimeType === 'image/svg+xml';
  const recommendedFormat = isSvg
    ? 'svg'
    : asset.size > IMAGE_BUDGET_BYTES
      ? 'webp'
      : 'webp';

  return {
    targetWidth: Math.max(1, Math.round(rawWidth * scale)),
    targetHeight: Math.max(1, Math.round(rawHeight * scale)),
    recommendedFormat,
    loading: options.aboveTheFold ? 'eager' : 'lazy',
    decoding: 'async',
    needsCompression: !isSvg && asset.size > IMAGE_BUDGET_BYTES,
  };
}

export function findOversizedImageAssets(
  assets: ProjectAsset[],
  thresholdBytes = IMAGE_BUDGET_BYTES
): ProjectAsset[] {
  return assets.filter(
    (a) => a.mimeType !== 'image/svg+xml' && a.size > thresholdBytes
  );
}
