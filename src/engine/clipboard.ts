import { cloneElementWithNewIds, insertElementAt, type DropPosition } from './treeOps.ts';
import { isValidElementTree } from './treeValidation.ts';
import type { ClipboardElementPayload, SiteElement } from '../types/siteforge.ts';

export const CLIPBOARD_FORMAT = 'siteforge/elements-v1' as const;

export function serializeElementsForClipboard(elements: SiteElement[]): string {
  const payload: ClipboardElementPayload = {
    format: CLIPBOARD_FORMAT,
    copiedAt: new Date().toISOString(),
    elements: elements.map(cloneElementWithNewIds),
  };
  return JSON.stringify(payload);
}

export function parseClipboardPayload(raw: string): SiteElement[] {
  if (!raw || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as Partial<ClipboardElementPayload>;
    if (!parsed || parsed.format !== CLIPBOARD_FORMAT) return [];
    if (!isValidElementTree(parsed.elements)) return [];
    return parsed.elements;
  } catch {
    return [];
  }
}

export function pasteElementsIntoTree(
  tree: SiteElement[],
  targetId: string | null,
  position: DropPosition,
  copiedElements: SiteElement[]
): { tree: SiteElement[]; pastedIds: string[] } {
  if (copiedElements.length === 0) {
    return { tree, pastedIds: [] };
  }

  let nextTree = tree;
  const pastedIds: string[] = [];
  let currentTargetId = targetId;
  let currentPosition: DropPosition = position;

  for (const source of copiedElements) {
    const fresh = cloneElementWithNewIds(source);
    nextTree = insertElementAt(nextTree, currentTargetId, currentPosition, fresh);
    pastedIds.push(fresh.id);
    currentTargetId = fresh.id;
    currentPosition = 'after';
  }

  return { tree: nextTree, pastedIds };
}
