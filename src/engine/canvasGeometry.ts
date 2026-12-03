import { snapToGridPx } from './canvasGuides.ts';
import type { ElementStyle } from '../types/siteforge.ts';

export type ResizeAxis = 'width' | 'height' | 'both';

export interface ResizeOptions {
  axis: ResizeAxis;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  preserveAspect?: boolean;
  snapGrid?: boolean;
  gridStep?: number;
}

export interface ResizedResult {
  width: number;
  height: number;
  stylePatch: Partial<ElementStyle>;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function computeResizedDimensions(
  startWidth: number,
  startHeight: number,
  deltaX: number,
  deltaY: number,
  options: ResizeOptions
): ResizedResult {
  const minW = options.minWidth ?? 80;
  const minH = options.minHeight ?? 40;
  const maxW = options.maxWidth ?? 2400;
  const maxH = options.maxHeight ?? 2400;
  const safeStartW = Number.isFinite(startWidth) && startWidth > 0 ? startWidth : minW;
  const safeStartH = Number.isFinite(startHeight) && startHeight > 0 ? startHeight : minH;
  const safeDx = Number.isFinite(deltaX) ? deltaX : 0;
  const safeDy = Number.isFinite(deltaY) ? deltaY : 0;

  let rawW = safeStartW + (options.axis === 'height' ? 0 : safeDx);
  let rawH = safeStartH + (options.axis === 'width' ? 0 : safeDy);

  if (options.preserveAspect && options.axis === 'both') {
    const ratio = safeStartW / safeStartH;
    if (Math.abs(safeDx) >= Math.abs(safeDy)) {
      rawH = rawW / ratio;
    } else {
      rawW = rawH * ratio;
    }
  }

  const snappedW = snapToGridPx(rawW, options.gridStep ?? 8, Boolean(options.snapGrid));
  const snappedH = snapToGridPx(rawH, options.gridStep ?? 8, Boolean(options.snapGrid));
  const width = clamp(snappedW, minW, maxW);
  const height = clamp(snappedH, minH, maxH);

  const stylePatch: Partial<ElementStyle> = {};
  if (options.axis === 'width' || options.axis === 'both') {
    stylePatch.width = `${width}px`;
  }
  if (options.axis === 'height' || options.axis === 'both') {
    stylePatch.height = `${height}px`;
  }

  return { width, height, stylePatch };
}
