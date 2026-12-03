export const ZOOM_PRESETS = [50, 75, 90, 100, 125, 150] as const;
export const MIN_ZOOM_PERCENT = 50;
export const MAX_ZOOM_PERCENT = 150;
export const DEFAULT_PAN_LIMIT_PX = 1200;

export interface PanOffset {
  x: number;
  y: number;
}

export function clampZoomPercent(value: number): number {
  if (!Number.isFinite(value)) return 100;
  return Math.max(MIN_ZOOM_PERCENT, Math.min(MAX_ZOOM_PERCENT, Math.round(value)));
}

export function stepZoomPercent(current: number, direction: 'in' | 'out'): number {
  const safe = clampZoomPercent(current);
  if (direction === 'in') {
    const next = ZOOM_PRESETS.find((preset) => preset > safe);
    return next ?? MAX_ZOOM_PERCENT;
  }
  for (let i = ZOOM_PRESETS.length - 1; i >= 0; i--) {
    if (ZOOM_PRESETS[i] < safe) return ZOOM_PRESETS[i];
  }
  return MIN_ZOOM_PERCENT;
}

export function clampPanOffset(
  offset: PanOffset,
  maxOffset = DEFAULT_PAN_LIMIT_PX
): PanOffset {
  const limit = Number.isFinite(maxOffset) && maxOffset > 0 ? maxOffset : DEFAULT_PAN_LIMIT_PX;
  const x = Number.isFinite(offset.x) ? Math.max(-limit, Math.min(limit, Math.round(offset.x))) : 0;
  const y = Number.isFinite(offset.y) ? Math.max(-limit, Math.min(limit, Math.round(offset.y))) : 0;
  return { x, y };
}

export function buildCanvasStageTransform(zoom: number, pan: PanOffset): string | undefined {
  const safeZoom = clampZoomPercent(zoom);
  const safePan = clampPanOffset(pan);
  if (safeZoom === 100 && safePan.x === 0 && safePan.y === 0) {
    return undefined;
  }
  return `translate(${safePan.x}px, ${safePan.y}px) scale(${safeZoom / 100})`;
}
