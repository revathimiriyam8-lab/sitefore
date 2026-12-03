import type { ThemeTokens } from '../types/siteforge.ts';

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const RGB_COLOR_RE = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i;
const CSS_VAR_RE = /^var\(--sf-[a-z0-9-]+\)$/;

export function isSafeColorToken(value: string): boolean {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes(';') || trimmed.includes('{') || trimmed.includes('}')) {
    return false;
  }
  return (
    HEX_COLOR_RE.test(trimmed) ||
    RGB_COLOR_RE.test(trimmed) ||
    CSS_VAR_RE.test(trimmed) ||
    trimmed === 'transparent'
  );
}

export function themeToCssVariables(theme: ThemeTokens): Record<string, string> {
  return {
    '--sf-primary': theme.primary,
    '--sf-secondary': theme.secondary,
    '--sf-accent': theme.accent,
    '--sf-bg': theme.background,
    '--sf-surface': theme.surface,
    '--sf-text': theme.text,
    '--sf-muted': theme.mutedText,
    '--sf-border': theme.border,
    '--sf-font-heading': theme.headingFont,
    '--sf-font-body': theme.bodyFont,
    '--sf-radius': theme.borderRadius,
  };
}

export function mergeThemeTokens(
  base: ThemeTokens,
  patch: Partial<ThemeTokens>
): ThemeTokens {
  const colorFields: ReadonlyArray<keyof ThemeTokens> = [
    'primary',
    'secondary',
    'accent',
    'background',
    'surface',
    'text',
    'mutedText',
    'border',
  ];

  const next: ThemeTokens = { ...base };
  for (const key of colorFields) {
    const val = patch[key];
    if (typeof val === 'string') {
      if (!isSafeColorToken(val)) {
        throw new Error(`Invalid color token for "${key}".`);
      }
      next[key] = val.trim();
    }
  }
  if (typeof patch.name === 'string' && patch.name.trim()) {
    next.name = patch.name.trim().slice(0, 64);
  }
  if (typeof patch.headingFont === 'string' && patch.headingFont.trim()) {
    next.headingFont = patch.headingFont.trim().slice(0, 120);
  }
  if (typeof patch.bodyFont === 'string' && patch.bodyFont.trim()) {
    next.bodyFont = patch.bodyFont.trim().slice(0, 120);
  }
  if (typeof patch.borderRadius === 'string' && /^\d+(px|rem)$/.test(patch.borderRadius.trim())) {
    next.borderRadius = patch.borderRadius.trim();
  }
  return next;
}
