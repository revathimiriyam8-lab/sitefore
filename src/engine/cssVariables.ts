import type { ThemeTokens } from '../types/siteforge.ts';

import { isSafeColorToken } from './designTokens.ts';

export function buildThemeCssVariablesBlock(theme: ThemeTokens): string {
  const safeColor = (value: string, fallback: string) =>
    isSafeColorToken(value) ? value.trim() : fallback;

  const lines = [
    `:root {`,
    `  --sf-primary: ${safeColor(theme.primary, '#2563eb')};`,
    `  --sf-secondary: ${safeColor(theme.secondary, '#0f172a')};`,
    `  --sf-accent: ${safeColor(theme.accent, '#10b981')};`,
    `  --sf-background: ${safeColor(theme.background, '#ffffff')};`,
    `  --sf-surface: ${safeColor(theme.surface, '#f8fafc')};`,
    `  --sf-text: ${safeColor(theme.text, '#0f172a')};`,
    `  --sf-muted-text: ${safeColor(theme.mutedText, '#64748b')};`,
    `  --sf-border: ${safeColor(theme.border, '#e2e8f0')};`,
    `  --sf-heading-font: ${theme.headingFont.replace(/[;{}<>]/g, '')};`,
    `  --sf-body-font: ${theme.bodyFont.replace(/[;{}<>]/g, '')};`,
    `  --sf-radius: ${theme.borderRadius.replace(/[;{}<>]/g, '')};`,
    `}`,
  ];
  return lines.join('\n');
}

export function deduplicateCssDeclarations(
  declarations: Array<[string, string]>
): Array<[string, string]> {
  const map = new Map<string, string>();
  for (const [prop, value] of declarations) {
    const cleanProp = prop.trim();
    const cleanValue = value.trim();
    if (!cleanProp || !cleanValue) continue;
    map.set(cleanProp, cleanValue);
  }
  return Array.from(map.entries());
}
