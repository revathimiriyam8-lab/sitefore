import type { ElementStyle, SiteElement } from '../types/siteforge.ts';

export type ImageFitMode = 'cover' | 'contain' | 'fill' | 'scale-down';
export type ImageAspectRatio = 'auto' | '16:9' | '4:3' | '1:1' | '3:2';

export function normalizeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:')) {
    throw new Error('Unsafe image URL scheme.');
  }
  if (lower.startsWith('data:') && !lower.startsWith('data:image/')) {
    throw new Error('Only data:image/* data URLs are supported.');
  }
  return trimmed;
}

export function buildImageStylePatch(
  fit: ImageFitMode,
  aspectRatio: ImageAspectRatio
): Partial<ElementStyle> {
  const patch: Partial<ElementStyle> = {
    objectFit: fit,
  };
  if (aspectRatio === '1:1') {
    patch.height = '320px';
    patch.width = '320px';
  } else if (aspectRatio === '16:9') {
    patch.width = '100%';
    patch.height = '360px';
  } else if (aspectRatio === '4:3') {
    patch.width = '100%';
    patch.height = '420px';
  } else if (aspectRatio === '3:2') {
    patch.width = '100%';
    patch.height = '380px';
  }
  return patch;
}

export function updateImageAttributes(
  element: SiteElement,
  patch: { src?: string; alt?: string; loading?: 'lazy' | 'eager' }
): SiteElement {
  if (element.type !== 'image') return element;
  const nextAttrs = { ...element.attributes };
  if (patch.src !== undefined) {
    nextAttrs.src = normalizeImageUrl(patch.src);
  }
  if (patch.alt !== undefined) {
    nextAttrs.alt = patch.alt.trim().slice(0, 200) || 'Image';
  }
  if (patch.loading !== undefined) {
    nextAttrs.loading = patch.loading;
  }
  return {
    ...element,
    attributes: nextAttrs,
  };
}
