import type { SiteElement } from '../types/siteforge.ts';

export type TreeNavDirection = 'next' | 'prev' | 'first' | 'last';

export function getVisibleCanvasIds(tree: SiteElement[]): string[] {
  const ids: string[] = [];
  function walk(nodes: SiteElement[]) {
    for (const node of nodes) {
      if (node.hidden) continue;
      ids.push(node.id);
      if (node.children.length > 0) {
        walk(node.children);
      }
    }
  }
  walk(tree);
  return ids;
}

export function getNextTreeNavigationId(
  tree: SiteElement[],
  currentId: string | null,
  direction: TreeNavDirection
): string | null {
  const ids = getVisibleCanvasIds(tree);
  if (ids.length === 0) return null;
  if (direction === 'first') return ids[0];
  if (direction === 'last') return ids[ids.length - 1];

  const idx = currentId ? ids.indexOf(currentId) : -1;
  if (idx === -1) {
    return direction === 'next' ? ids[0] : ids[ids.length - 1];
  }
  if (direction === 'next') {
    return ids[(idx + 1) % ids.length];
  }
  return ids[(idx - 1 + ids.length) % ids.length];
}

export function getElementAriaLabel(
  el: Pick<SiteElement, 'name' | 'type' | 'locked'>
): string {
  const lockSuffix = el.locked ? ' (locked)' : '';
  return `${el.name || el.type}, ${el.type}${lockSuffix}`;
}
