import type { ElementType, SiteElement } from '../types/siteforge.ts';

export const INLINE_EDITABLE_TYPES: ReadonlySet<ElementType> = new Set<ElementType>([
  'heading',
  'paragraph',
  'button',
  'link',
]);

export const MAX_INLINE_TEXT_LENGTH = 2000;

export function canInlineEditElement(
  element: Pick<SiteElement, 'type' | 'locked' | 'children'>
): boolean {
  if (element.locked) return false;
  if (element.children.length > 0) return false;
  return INLINE_EDITABLE_TYPES.has(element.type);
}

export function sanitizeInlineText(
  rawText: string,
  fallbackText = '',
  maxLength = MAX_INLINE_TEXT_LENGTH
): string {
  if (typeof rawText !== 'string') return fallbackText;
  // Strip non-printable ASCII control chars except normal whitespace, collapse whitespace
  const cleaned = rawText
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);

  if (!cleaned) {
    return fallbackText;
  }
  return cleaned;
}
