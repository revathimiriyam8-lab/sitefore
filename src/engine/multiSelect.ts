import { deleteElementById, updateElementById } from './treeOps.ts';
import type { Breakpoint, ElementStyle, SiteElement } from '../types/siteforge.ts';

export function flattenTreeIds(tree: SiteElement[]): string[] {
  const ids: string[] = [];
  function walk(nodes: SiteElement[]) {
    for (const node of nodes) {
      ids.push(node.id);
      if (node.children.length > 0) walk(node.children);
    }
  }
  walk(tree);
  return ids;
}

export function toggleSelectionId(
  selectedIds: string[],
  id: string,
  multi: boolean
): string[] {
  if (!id) return selectedIds;
  if (!multi) {
    return [id];
  }
  if (selectedIds.includes(id)) {
    return selectedIds.filter((existing) => existing !== id);
  }
  return [...selectedIds, id];
}

export function selectRangeInTree(
  tree: SiteElement[],
  anchorId: string,
  focusId: string
): string[] {
  const order = flattenTreeIds(tree);
  const startIdx = order.indexOf(anchorId);
  const endIdx = order.indexOf(focusId);
  if (startIdx === -1 || endIdx === -1) {
    return focusId && order.includes(focusId) ? [focusId] : [];
  }
  const low = Math.min(startIdx, endIdx);
  const high = Math.max(startIdx, endIdx);
  return order.slice(low, high + 1);
}

export function batchDeleteElements(
  tree: SiteElement[],
  ids: string[],
  respectLocked = true
): SiteElement[] {
  if (ids.length === 0) return tree;
  let nextTree = tree;
  for (const id of new Set(ids)) {
    nextTree = deleteElementById(
      nextTree,
      respectLocked ? findUnlockedId(nextTree, id) : id
    );
  }
  return nextTree;
}

function findUnlockedId(tree: SiteElement[], id: string): string {
  for (const node of tree) {
    if (node.id === id) {
      return node.locked ? '' : id;
    }
    if (node.children.length > 0) {
      const nested = findUnlockedId(node.children, id);
      if (nested) return nested;
    }
  }
  return '';
}

export function batchUpdateStyles(
  tree: SiteElement[],
  ids: string[],
  patch: Partial<ElementStyle>,
  breakpoint: Breakpoint = 'desktop'
): SiteElement[] {
  if (ids.length === 0) return tree;
  let nextTree = tree;
  for (const id of new Set(ids)) {
    nextTree = updateElementById(nextTree, id, (el) => {
      if (el.locked) return el;
      if (breakpoint === 'desktop') {
        return { ...el, styles: { ...el.styles, ...patch } };
      }
      return {
        ...el,
        responsiveStyles: {
          ...el.responsiveStyles,
          [breakpoint]: {
            ...(el.responsiveStyles?.[breakpoint] || {}),
            ...patch,
          },
        },
      };
    });
  }
  return nextTree;
}

export function batchSetVisibility(
  tree: SiteElement[],
  ids: string[],
  hidden: boolean
): SiteElement[] {
  if (ids.length === 0) return tree;
  let nextTree = tree;
  for (const id of new Set(ids)) {
    nextTree = updateElementById(nextTree, id, (el) => ({ ...el, hidden }));
  }
  return nextTree;
}

export function batchSetLocked(
  tree: SiteElement[],
  ids: string[],
  locked: boolean
): SiteElement[] {
  if (ids.length === 0) return tree;
  let nextTree = tree;
  for (const id of new Set(ids)) {
    nextTree = updateElementById(nextTree, id, (el) => ({ ...el, locked }));
  }
  return nextTree;
}
