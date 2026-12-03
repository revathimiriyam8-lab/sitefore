import {
  canAcceptChildren,
  findElementById,
  findParentAndIndex,
  isDescendant,
  type DropPosition,
} from './treeOps.ts';
import type { ElementType, SiteElement } from '../types/siteforge.ts';

export interface CanvasDropHint {
  targetId: string;
  position: DropPosition;
}

export function computeCanvasDropPosition(
  relY: number,
  targetType: ElementType
): DropPosition {
  const clamped = Number.isFinite(relY) ? Math.max(0, Math.min(1, relY)) : 0.5;
  if (canAcceptChildren(targetType) && clamped > 0.25 && clamped < 0.75) {
    return 'inside';
  }
  return clamped < 0.5 ? 'before' : 'after';
}

export function resolveCanvasDropHint(
  tree: SiteElement[],
  sourceId: string | null,
  target: Pick<SiteElement, 'id' | 'type' | 'locked'>,
  relY: number
): CanvasDropHint | null {
  if (target.locked) return null;
  if (sourceId) {
    if (sourceId === target.id) return null;
    const sourceNode = findElementById(tree, sourceId);
    if (sourceNode && isDescendant(sourceNode, target.id)) {
      return null;
    }
  }
  return {
    targetId: target.id,
    position: computeCanvasDropPosition(relY, target.type),
  };
}

export function formatDropIndicatorLabel(position: DropPosition, targetName: string): string {
  if (position === 'inside') return `Drop inside ${targetName}`;
  if (position === 'before') return `Insert before ${targetName}`;
  return `Insert after ${targetName}`;
}

export function resolveParentSelection(
  tree: SiteElement[],
  currentId: string | null
): string | null {
  if (!currentId) return null;
  const info = findParentAndIndex(tree, currentId);
  return info?.parent?.id ?? null;
}

export function resolveNextSelectionAfterDelete(
  tree: SiteElement[],
  deletedId: string,
  currentSelectedId: string | null
): string | null {
  if (!currentSelectedId) return null;
  if (currentSelectedId !== deletedId) {
    const deletedNode = findElementById(tree, deletedId);
    if (deletedNode && isDescendant(deletedNode, currentSelectedId)) {
      const info = findParentAndIndex(tree, deletedId);
      return info?.parent?.id ?? null;
    }
    return currentSelectedId;
  }

  const info = findParentAndIndex(tree, deletedId);
  if (!info) return null;
  if (info.index + 1 < info.list.length) {
    return info.list[info.index + 1].id;
  }
  if (info.index - 1 >= 0) {
    return info.list[info.index - 1].id;
  }
  return info.parent?.id ?? null;
}
