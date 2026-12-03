import type { ElementStyle, SiteElement } from '../types/siteforge.ts';

export type ComponentVariantId = 'default' | 'subtle' | 'elevated' | 'accent' | 'outline';

export const COMPONENT_VARIANT_STYLES: Record<ComponentVariantId, Partial<ElementStyle>> = {
  default: {},
  subtle: {
    backgroundColor: 'var(--sf-surface)',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'var(--sf-border)',
  },
  elevated: {
    backgroundColor: 'var(--sf-bg)',
    boxShadow: '0 12px 30px -10px rgba(31, 27, 41, 0.14)',
    borderRadius: '14px',
  },
  accent: {
    backgroundColor: 'var(--sf-primary)',
    color: '#FFFFFF',
    borderColor: 'transparent',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: '1.5px',
    borderStyle: 'solid',
    borderColor: 'var(--sf-primary)',
  },
};

export function applyComponentVariant(
  element: SiteElement,
  variant: ComponentVariantId
): SiteElement {
  if (element.locked) return element;
  const stylePatch = COMPONENT_VARIANT_STYLES[variant];
  return {
    ...element,
    styles: {
      ...element.styles,
      ...stylePatch,
    },
    settings: {
      ...(element.settings || {}),
      variant,
    },
  };
}
