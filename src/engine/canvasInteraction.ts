import { canAcceptChildren, findElementById, isDescendant, type DropPosition } from './treeOps.ts';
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
