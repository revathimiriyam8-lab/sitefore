import type { ElementStyle, SiteElement } from '../types/siteforge.ts';

import { sanitizeElementStylePatch } from './cssValidation.ts';

export interface StyleClipboardPayload {
  format: 'siteforge/styles-v1';
  styles: ElementStyle;
}

export function serializeElementStyles(element: SiteElement): string {
  const payload: StyleClipboardPayload = {
    format: 'siteforge/styles-v1',
    styles: { ...element.styles },
  };
  return JSON.stringify(payload);
}

export function parseStyleClipboard(raw: string): ElementStyle | null {
  try {
    const parsed = JSON.parse(raw) as Partial<StyleClipboardPayload>;
    if (
      parsed.format !== 'siteforge/styles-v1' ||
      !parsed.styles ||
      typeof parsed.styles !== 'object'
    ) {
      return null;
    }
    return sanitizeElementStylePatch(parsed.styles);
  } catch {
    return null;
  }
}

export function resetElementStylesToDefault(
  element: SiteElement,
  defaultStyles: ElementStyle
): SiteElement {
  return {
    ...element,
    styles: { ...defaultStyles },
    responsiveStyles: {},
  };
}
