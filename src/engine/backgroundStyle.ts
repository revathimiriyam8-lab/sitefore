import type { ElementStyle } from '../types/siteforge.ts';

import { isSafeColorToken } from './designTokens.ts';

export interface LinearGradientStop {
  color: string;
  position?: string;
}

const ANGLE_RE = /^(\d{1,3}deg|to\s+(top|bottom|left|right)(\s+(left|right|top|bottom))?)$/;
const PERCENT_RE = /^\d{1,3}%$/;
const SAFE_IMAGE_URL_RE = /^url\(["']?(https:\/\/|\/)[^"')\s]+["']?\)$/;

export function buildLinearGradient(
  angle: string,
  stops: LinearGradientStop[]
): string | null {
  const cleanAngle = angle.trim();
  if (!ANGLE_RE.test(cleanAngle)) return null;
  if (stops.length < 2) return null;

  const formattedStops: string[] = [];
  for (const stop of stops) {
    const color = stop.color.trim();
    if (!isSafeColorToken(color)) return null;
    if (stop.position) {
      const pos = stop.position.trim();
      if (!PERCENT_RE.test(pos)) return null;
      formattedStops.push(`${color} ${pos}`);
    } else {
      formattedStops.push(color);
    }
  }
  return `linear-gradient(${cleanAngle}, ${formattedStops.join(', ')})`;
}

export function buildColorOverlayBackground(
  overlayColor: string,
  baseBackgroundImage: string
): string | null {
  const color = overlayColor.trim();
  const base = baseBackgroundImage.trim();
  if (!isSafeColorToken(color)) return null;
  if (!SAFE_IMAGE_URL_RE.test(base) && !base.startsWith('linear-gradient(')) {
    return null;
  }
  return `linear-gradient(${color}, ${color}), ${base}`;
}

export function sanitizeBackgroundPatch(
  patch: Partial<ElementStyle>
): Partial<ElementStyle> {
  const next: Partial<ElementStyle> = {};
  if (patch.backgroundColor !== undefined && isSafeColorToken(patch.backgroundColor)) {
    next.backgroundColor = patch.backgroundColor.trim();
  }
  if (patch.backgroundImage !== undefined) {
    const trimmed = patch.backgroundImage.trim();
    if (
      trimmed === 'none' ||
      SAFE_IMAGE_URL_RE.test(trimmed) ||
      (trimmed.startsWith('linear-gradient(') && !/[;{}]/.test(trimmed))
    ) {
      next.backgroundImage = trimmed;
    }
  }
  return next;
}
