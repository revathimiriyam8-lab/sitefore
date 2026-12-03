import type { ElementStyle } from '../types/siteforge.ts';

export interface RulerTick {
  offsetPx: number;
  major: boolean;
  label?: string;
}

export function generateRulerTicks(
  totalPx: number,
  minorStepPx = 20,
  majorEvery = 5
): RulerTick[] {
  if (!Number.isFinite(totalPx) || totalPx <= 0) return [];
  const step = Number.isFinite(minorStepPx) && minorStepPx >= 4 ? Math.round(minorStepPx) : 20;
  const majorModulo = Number.isInteger(majorEvery) && majorEvery > 0 ? majorEvery : 5;
  const ticks: RulerTick[] = [];

  let index = 0;
  for (let px = 0; px <= totalPx; px += step) {
    const major = index % majorModulo === 0;
    ticks.push({
      offsetPx: px,
      major,
      ...(major ? { label: `${px}` } : {}),
    });
    index += 1;
  }
  return ticks;
}

export function formatSpacingOverlay(style: ElementStyle): string | null {
  const parts: string[] = [];
  if (style.padding?.trim()) {
    parts.push(`P: ${style.padding.trim()}`);
  }
  if (style.margin?.trim()) {
    parts.push(`M: ${style.margin.trim()}`);
  }
  if (style.gap?.trim()) {
    parts.push(`G: ${style.gap.trim()}`);
  }
  return parts.length > 0 ? parts.join(' · ') : null;
}
