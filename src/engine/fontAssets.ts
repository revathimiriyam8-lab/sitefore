import type { ProjectAsset } from '../types/siteforge.ts';

import { sanitizeUrlStrict } from './attributeSanitizer.ts';

export interface FontOption {
  id: string;
  label: string;
  stack: string;
  category: 'sans' | 'serif' | 'mono';
}

export const CURATED_FONT_OPTIONS: FontOption[] = [
  {
    id: 'plus-jakarta',
    label: 'Plus Jakarta Sans',
    stack: "'Plus Jakarta Sans', system-ui, sans-serif",
    category: 'sans',
  },
  {
    id: 'dm-sans',
    label: 'DM Sans',
    stack: "'DM Sans', system-ui, sans-serif",
    category: 'sans',
  },
  {
    id: 'playfair',
    label: 'Playfair Display',
    stack: "'Playfair Display', Georgia, serif",
    category: 'serif',
  },
  {
    id: 'system-mono',
    label: 'JetBrains Mono',
    stack: "'JetBrains Mono', ui-monospace, monospace",
    category: 'mono',
  },
];

const SAFE_FONT_FAMILY_RE = /^[a-zA-Z0-9 _-]{1,64}$/;

export function isLocalFontAsset(asset: ProjectAsset): boolean {
  return (
    asset.mimeType.toLowerCase() === 'font/woff2' ||
    asset.filename.toLowerCase().endsWith('.woff2')
  );
}

export function buildLocalFontFaceCss(
  familyName: string,
  assetUrl: string,
  weight = '400'
): string | null {
  const cleanFamily = familyName.trim();
  if (!SAFE_FONT_FAMILY_RE.test(cleanFamily)) return null;
  const safeUrl = sanitizeUrlStrict(assetUrl, '');
  if (!safeUrl) return null;
  const cleanWeight = /^\d{3}$/.test(weight.trim()) ? weight.trim() : '400';

  return `@font-face {
  font-family: '${cleanFamily}';
  src: url('${safeUrl}') format('woff2');
  font-weight: ${cleanWeight};
  font-style: normal;
  font-display: swap;
}`;
}
