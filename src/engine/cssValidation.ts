import type { ElementStyle } from '../types/siteforge.ts';

import { sanitizeBackgroundPatch } from './backgroundStyle.ts';
import { sanitizeBorderAndShadowPatch } from './borderShadowStyle.ts';
import { sanitizeFlexGridPatch } from './flexGridStyle.ts';
import { sanitizeSpacingAndSizingPatch } from './spacingStyle.ts';
import { sanitizeTypographyPatch } from './typographyStyle.ts';

const DANGEROUS_CSS_RE = /(javascript:|expression\s*\(|@import|behavior\s*:|[;{}<>])/i;
const SAFE_UNIT_VALUE_RE = /^-?\d+(\.\d+)?(px|rem|em|%|vh|vw|fr|s|ms)$/;

export function isSafeCssValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (DANGEROUS_CSS_RE.test(trimmed)) return false;
  return trimmed.length <= 240;
}

export function normalizeCssUnitValue(
  raw: string,
  defaultUnit: 'px' | 'rem' | '%' = 'px'
): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return trimmed === '0' ? '0px' : `${trimmed}${defaultUnit}`;
  }
  if (SAFE_UNIT_VALUE_RE.test(trimmed)) {
    return trimmed;
  }
  return trimmed;
}

export function sanitizeElementStylePatch(
  patch: Partial<ElementStyle>
): Partial<ElementStyle> {
  const safeBase: Partial<ElementStyle> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    if (typeof value === 'string' && isSafeCssValue(value)) {
      (safeBase as Record<string, string>)[key] = value.trim();
    }
  }

  return {
    ...safeBase,
    ...sanitizeTypographyPatch(safeBase),
    ...sanitizeSpacingAndSizingPatch(safeBase),
    ...sanitizeBorderAndShadowPatch(safeBase),
    ...sanitizeBackgroundPatch(safeBase),
    ...sanitizeFlexGridPatch(safeBase),
  };
}
