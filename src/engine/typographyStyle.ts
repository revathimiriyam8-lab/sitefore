import type { ElementStyle } from '../types/siteforge.ts';

export const ALLOWED_FONT_WEIGHTS = [
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  'normal',
  'bold',
] as const;

const CSS_LENGTH_RE = /^\d+(\.\d+)?(px|rem|em|%)$/;
const LINE_HEIGHT_RE = /^(\d+(\.\d+)?(px|rem|em|%)?|normal)$/;
const LETTER_SPACING_RE = /^-?\d+(\.\d+)?(px|rem|em)$/;

export function isValidFontWeight(value: string | undefined): boolean {
  if (!value) return false;
  return (ALLOWED_FONT_WEIGHTS as readonly string[]).includes(value.trim());
}

export function isValidFontSize(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!CSS_LENGTH_RE.test(trimmed)) return false;
  const numeric = Number.parseFloat(trimmed);
  return numeric > 0 && numeric <= 256;
}

export function isValidLineHeight(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!LINE_HEIGHT_RE.test(trimmed)) return false;
  if (trimmed === 'normal') return true;
  const numeric = Number.parseFloat(trimmed);
  return numeric > 0 && numeric <= 128;
}

export function isValidLetterSpacing(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed === '0' || trimmed === 'normal') return true;
  if (!LETTER_SPACING_RE.test(trimmed)) return false;
  const numeric = Number.parseFloat(trimmed);
  return numeric >= -20 && numeric <= 40;
}

export function sanitizeTypographyPatch(
  patch: Partial<ElementStyle>
): Partial<ElementStyle> {
  const next: Partial<ElementStyle> = {};
  if (patch.fontFamily !== undefined && patch.fontFamily.trim().length > 0) {
    next.fontFamily = patch.fontFamily.trim();
  }
  if (patch.fontSize !== undefined && isValidFontSize(patch.fontSize)) {
    next.fontSize = patch.fontSize.trim();
  }
  if (patch.fontWeight !== undefined && isValidFontWeight(patch.fontWeight)) {
    next.fontWeight = patch.fontWeight.trim();
  }
  if (patch.lineHeight !== undefined && isValidLineHeight(patch.lineHeight)) {
    next.lineHeight = patch.lineHeight.trim();
  }
  if (patch.letterSpacing !== undefined && isValidLetterSpacing(patch.letterSpacing)) {
    next.letterSpacing = patch.letterSpacing.trim();
  }
  if (patch.textAlign !== undefined) {
    next.textAlign = patch.textAlign;
  }
  return next;
}
