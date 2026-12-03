import type { ElementStyle } from '../types/siteforge.ts';

export interface BoxSpacing {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

const DIMENSION_RE = /^(0|auto|fit-content|max-content|min-content|\d+(\.\d+)?(px|rem|em|%|vw|vh))$/;
const NEGATIVE_SPACING_RE = /^-?\d+(\.\d+)?(px|rem|em|%)$/;

export function isValidCssDimension(value: string | undefined): boolean {
  if (!value) return false;
  return DIMENSION_RE.test(value.trim());
}

export function isValidSpacingToken(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed === '0' || trimmed === 'auto') return true;
  return NEGATIVE_SPACING_RE.test(trimmed);
}

export function parseBoxSpacing(shorthand: string | undefined): BoxSpacing {
  const fallback: BoxSpacing = { top: '0px', right: '0px', bottom: '0px', left: '0px' };
  if (!shorthand) return fallback;
  const parts = shorthand.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0 || parts.length > 4) return fallback;
  if (!parts.every((part) => isValidSpacingToken(part))) return fallback;

  if (parts.length === 1) {
    return { top: parts[0], right: parts[0], bottom: parts[0], left: parts[0] };
  }
  if (parts.length === 2) {
    return { top: parts[0], right: parts[1], bottom: parts[0], left: parts[1] };
  }
  if (parts.length === 3) {
    return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[1] };
  }
  return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[3] };
}

export function formatBoxSpacing(spacing: BoxSpacing): string {
  const { top, right, bottom, left } = spacing;
  if (top === right && right === bottom && bottom === left) return top;
  if (top === bottom && right === left) return `${top} ${right}`;
  if (right === left) return `${top} ${right} ${bottom}`;
  return `${top} ${right} ${bottom} ${left}`;
}

export function sanitizeSpacingAndSizingPatch(
  patch: Partial<ElementStyle>
): Partial<ElementStyle> {
  const next: Partial<ElementStyle> = {};
  const dimensionKeys: Array<keyof ElementStyle> = [
    'width',
    'height',
    'minHeight',
    'maxWidth',
    'gap',
  ];
  for (const key of dimensionKeys) {
    const val = patch[key];
    if (typeof val === 'string' && isValidCssDimension(val)) {
      (next as Record<string, string>)[key] = val.trim();
    }
  }
  if (typeof patch.padding === 'string') {
    const tokens = patch.padding.trim().split(/\s+/).filter(Boolean);
    if (tokens.length >= 1 && tokens.length <= 4 && tokens.every(isValidSpacingToken)) {
      next.padding = formatBoxSpacing(parseBoxSpacing(patch.padding));
    }
  }
  if (typeof patch.margin === 'string') {
    const tokens = patch.margin.trim().split(/\s+/).filter(Boolean);
    if (tokens.length >= 1 && tokens.length <= 4 && tokens.every(isValidSpacingToken)) {
      next.margin = formatBoxSpacing(parseBoxSpacing(patch.margin));
    }
  }
  return next;
}
