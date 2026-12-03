import type { ElementStyle } from '../types/siteforge.ts';

export const ALLOWED_DISPLAY_VALUES = ['block', 'flex', 'grid', 'inline-flex', 'none'] as const;
export const ALLOWED_FLEX_DIRECTIONS = ['row', 'column', 'row-reverse', 'column-reverse'] as const;
export const ALLOWED_JUSTIFY_CONTENT = [
  'flex-start',
  'center',
  'flex-end',
  'space-between',
  'space-around',
  'space-evenly',
] as const;
export const ALLOWED_ALIGN_ITEMS = ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'] as const;
export const ALLOWED_FLEX_WRAP = ['nowrap', 'wrap', 'wrap-reverse'] as const;

const GRID_TEMPLATE_RE = /^(none|repeat\(\d{1,2},\s*minmax\(0,\s*1fr\)\)|(\d+(fr|px|%)|auto)(\s+(\d+(fr|px|%)|auto))*)$/;

export function isValidGridTemplateColumns(value: string | undefined): boolean {
  if (!value) return false;
  return GRID_TEMPLATE_RE.test(value.trim());
}

export function buildEqualGridColumns(columns: number): string {
  const clamped = Math.max(1, Math.min(12, Math.floor(columns)));
  return `repeat(${clamped}, minmax(0, 1fr))`;
}

export function sanitizeFlexGridPatch(
  patch: Partial<ElementStyle>
): Partial<ElementStyle> {
  const next: Partial<ElementStyle> = {};
  if (
    patch.display !== undefined &&
    (ALLOWED_DISPLAY_VALUES as readonly string[]).includes(patch.display.trim())
  ) {
    next.display = patch.display.trim();
  }
  if (
    patch.flexDirection !== undefined &&
    (ALLOWED_FLEX_DIRECTIONS as readonly string[]).includes(patch.flexDirection.trim())
  ) {
    next.flexDirection = patch.flexDirection.trim();
  }
  if (
    patch.justifyContent !== undefined &&
    (ALLOWED_JUSTIFY_CONTENT as readonly string[]).includes(patch.justifyContent.trim())
  ) {
    next.justifyContent = patch.justifyContent.trim();
  }
  if (
    patch.alignItems !== undefined &&
    (ALLOWED_ALIGN_ITEMS as readonly string[]).includes(patch.alignItems.trim())
  ) {
    next.alignItems = patch.alignItems.trim();
  }
  if (
    patch.flexWrap !== undefined &&
    (ALLOWED_FLEX_WRAP as readonly string[]).includes(patch.flexWrap.trim())
  ) {
    next.flexWrap = patch.flexWrap.trim();
  }
  if (
    patch.gridTemplateColumns !== undefined &&
    isValidGridTemplateColumns(patch.gridTemplateColumns)
  ) {
    next.gridTemplateColumns = patch.gridTemplateColumns.trim();
  }
  return next;
}
