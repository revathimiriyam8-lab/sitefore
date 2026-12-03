import { canAcceptChildren } from './treeOps.ts';
import type { ElementStyle, ElementType } from '../types/siteforge.ts';

export interface LayoutConstraintResult {
  allowed: boolean;
  reason?: string;
}

const NON_NEGATIVE_PX_PROPS: ReadonlyArray<keyof ElementStyle> = [
  'gap',
  'padding',
  'width',
  'minHeight',
  'maxWidth',
  'height',
  'borderRadius',
  'borderWidth',
];

export function validateContainerNesting(
  parentType: ElementType,
  childType: ElementType
): LayoutConstraintResult {
  if (!canAcceptChildren(parentType)) {
    return {
      allowed: false,
      reason: `Element type "${parentType}" cannot contain child elements.`,
    };
  }
  if (parentType === 'form' && childType === 'form') {
    return {
      allowed: false,
      reason: 'Forms cannot be nested inside another form.',
    };
  }
  if ((parentType === 'card' || parentType === 'form') && (childType === 'navbar' || childType === 'footer')) {
    return {
      allowed: false,
      reason: `Landmark "${childType}" cannot be nested inside "${parentType}".`,
    };
  }
  return { allowed: true };
}

export function sanitizeLayoutStylePatch(
  patch: Partial<ElementStyle>
): Partial<ElementStyle> {
  const sanitized: Partial<ElementStyle> = { ...patch };
  for (const key of NON_NEGATIVE_PX_PROPS) {
    const val = sanitized[key];
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (/^-\d+(\.\d+)?px$/i.test(trimmed)) {
        sanitized[key] = '0px';
      }
    }
  }
  return sanitized;
}
