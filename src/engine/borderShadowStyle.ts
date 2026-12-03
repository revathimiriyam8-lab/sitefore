import type { ElementStyle } from '../types/siteforge.ts';

export const SHADOW_PRESETS: Record<string, string> = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.12)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
};

export const ALLOWED_BORDER_STYLES = ['none', 'solid', 'dashed', 'dotted', 'double'] as const;

const RADIUS_RE = /^(0|9999px|\d+(\.\d+)?(px|rem|em|%))$/;
const BORDER_WIDTH_RE = /^(0|\d+(\.\d+)?(px|rem|em))$/;
const UNSAFE_CSS_RE = /(url\s*\(|expression\s*\(|javascript:|;|\{|\})/i;

export function isValidBorderRadius(value: string | undefined): boolean {
  if (!value) return false;
  const parts = value.trim().split(/\s+/).filter(Boolean);
  return parts.length >= 1 && parts.length <= 4 && parts.every((p) => RADIUS_RE.test(p));
}

export function isValidBorderWidth(value: string | undefined): boolean {
  if (!value) return false;
  return BORDER_WIDTH_RE.test(value.trim());
}

export function isValidBorderStyle(value: string | undefined): boolean {
  if (!value) return false;
  return (ALLOWED_BORDER_STYLES as readonly string[]).includes(value.trim());
}

export function isValidBoxShadow(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (UNSAFE_CSS_RE.test(trimmed)) return false;
  if (trimmed === 'none') return true;
  return trimmed.length <= 160 && /^[-0-9a-zA-Zpxrem.,()\s#%]+$/.test(trimmed);
}

export function resolveShadowPreset(presetOrValue: string): string {
  const trimmed = presetOrValue.trim();
  return SHADOW_PRESETS[trimmed] ?? trimmed;
}

export function sanitizeBorderAndShadowPatch(
  patch: Partial<ElementStyle>
): Partial<ElementStyle> {
  const next: Partial<ElementStyle> = {};
  if (patch.borderRadius !== undefined && isValidBorderRadius(patch.borderRadius)) {
    next.borderRadius = patch.borderRadius.trim();
  }
  if (patch.borderWidth !== undefined && isValidBorderWidth(patch.borderWidth)) {
    next.borderWidth = patch.borderWidth.trim();
  }
  if (patch.borderStyle !== undefined && isValidBorderStyle(patch.borderStyle)) {
    next.borderStyle = patch.borderStyle.trim();
  }
  if (
    patch.borderColor !== undefined &&
    !UNSAFE_CSS_RE.test(patch.borderColor) &&
    patch.borderColor.trim().length > 0
  ) {
    next.borderColor = patch.borderColor.trim();
  }
  if (patch.boxShadow !== undefined) {
    const resolved = resolveShadowPreset(patch.boxShadow);
    if (isValidBoxShadow(resolved)) {
      next.boxShadow = resolved;
    }
  }
  return next;
}
