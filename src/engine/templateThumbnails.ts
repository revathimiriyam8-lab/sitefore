import type { WebsiteTemplate } from '../types/siteforge.ts';

import { sanitizeUrlStrict } from './attributeSanitizer.ts';
import { isSafeColorToken } from './designTokens.ts';

export function buildTemplateFallbackSvg(
  name: string,
  accentColor: string
): string {
  const safeAccent = isSafeColorToken(accentColor) ? accentColor : '#2563eb';
  const safeInitials = (name.trim().slice(0, 2) || 'SF')
    .replace(/[<>&"']/g, '')
    .toUpperCase();

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" width="400" height="240">
  <rect width="400" height="240" rx="12" fill="#0f172a"/>
  <rect x="24" y="24" width="352" height="44" rx="8" fill="#1e293b"/>
  <circle cx="48" cy="46" r="10" fill="${safeAccent}"/>
  <rect x="72" y="40" width="120" height="12" rx="6" fill="#475569"/>
  <rect x="24" y="88" width="210" height="120" rx="10" fill="#1e293b"/>
  <rect x="250" y="88" width="126" height="54" rx="8" fill="${safeAccent}" opacity="0.9"/>
  <rect x="250" y="154" width="126" height="54" rx="8" fill="#1e293b"/>
  <text x="200" y="156" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="700" fill="#f8fafc">${safeInitials}</text>
</svg>`;
}

export function resolveTemplateThumbnailSrc(template: WebsiteTemplate): string {
  const candidate = sanitizeUrlStrict(template.previewImage, '');
  if (candidate) return candidate;
  const svg = buildTemplateFallbackSvg(template.name, template.accentColor);
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
