import type { Breakpoint, ElementStyle, SiteElement } from '../types/siteforge.ts';

import { resolveEffectiveStyle } from './treeOps.ts';

export function computeElementRenderKey(
  element: SiteElement,
  breakpoint: Breakpoint,
  isSelected: boolean,
  isDropTarget: boolean
): string {
  return `${element.id}:${breakpoint}:${isSelected ? 1 : 0}:${isDropTarget ? 1 : 0}:${element.hidden ? 1 : 0}:${element.locked ? 1 : 0}:${element.children.length}`;
}

export function createMemoizedStyleResolver(): (
  element: SiteElement,
  breakpoint: Breakpoint
) => ElementStyle {
  const cache = new WeakMap<SiteElement, Partial<Record<Breakpoint, ElementStyle>>>();

  return (element: SiteElement, breakpoint: Breakpoint): ElementStyle => {
    let byBreakpoint = cache.get(element);
    if (!byBreakpoint) {
      byBreakpoint = {};
      cache.set(element, byBreakpoint);
    }
    const cached = byBreakpoint[breakpoint];
    if (cached) return cached;

    const resolved = resolveEffectiveStyle(element, breakpoint);
    byBreakpoint[breakpoint] = resolved;
    return resolved;
  };
}
