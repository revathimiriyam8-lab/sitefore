import type { SiteElement } from '../types/siteforge.ts';

export interface FlattenedTreeRow {
  element: SiteElement;
  depth: number;
  hasChildren: boolean;
}

export interface VirtualWindow {
  startIndex: number;
  endIndex: number;
  offsetTop: number;
  totalHeight: number;
}

export function flattenVisibleTree(
  elements: SiteElement[],
  collapsedIds: ReadonlySet<string> = new Set(),
  depth = 0
): FlattenedTreeRow[] {
  const rows: FlattenedTreeRow[] = [];
  for (const element of elements) {
    const hasChildren = element.children.length > 0;
    rows.push({ element, depth, hasChildren });
    if (hasChildren && !collapsedIds.has(element.id)) {
      rows.push(...flattenVisibleTree(element.children, collapsedIds, depth + 1));
    }
  }
  return rows;
}

export function computeVirtualWindow(
  totalItems: number,
  scrollTop: number,
  viewportHeight: number,
  itemHeight: number,
  overscan = 4
): VirtualWindow {
  if (totalItems <= 0 || itemHeight <= 0 || viewportHeight <= 0) {
    return { startIndex: 0, endIndex: 0, offsetTop: 0, totalHeight: 0 };
  }
  const safeScroll = Math.max(0, scrollTop);
  const rawStart = Math.floor(safeScroll / itemHeight) - overscan;
  const startIndex = Math.max(0, rawStart);
  const visibleCount = Math.ceil(viewportHeight / itemHeight) + overscan * 2;
  const endIndex = Math.min(totalItems, startIndex + visibleCount);

  return {
    startIndex,
    endIndex,
    offsetTop: startIndex * itemHeight,
    totalHeight: totalItems * itemHeight,
  };
}
