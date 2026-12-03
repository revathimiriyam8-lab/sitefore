import { findElementById } from './treeOps.ts';
import type { Breakpoint, EditorDocumentState, SiteElement, SitePage, SiteProject } from '../types/siteforge.ts';

export function createEditorDocument(
  project: SiteProject,
  initialPageId?: string
): EditorDocumentState {
  const hasInitial = initialPageId && project.pages.some((p) => p.id === initialPageId);
  const activePageId = hasInitial ? initialPageId : project.pages[0]?.id ?? '';
  return {
    project,
    activePageId,
    selectedIds: [],
    breakpoint: 'desktop',
  };
}

export function getActivePage(doc: EditorDocumentState): SitePage | null {
  if (doc.project.pages.length === 0) return null;
  return doc.project.pages.find((p) => p.id === doc.activePageId) ?? doc.project.pages[0];
}

export function selectActivePage(
  doc: EditorDocumentState,
  pageId: string
): EditorDocumentState {
  if (!pageId || doc.activePageId === pageId) return doc;
  const target = doc.project.pages.find((p) => p.id === pageId);
  if (!target) return doc;
  return {
    ...doc,
    activePageId: target.id,
    selectedIds: [],
  };
}

export function setSelectedIds(
  doc: EditorDocumentState,
  ids: string[]
): EditorDocumentState {
  const page = getActivePage(doc);
  if (!page) return { ...doc, selectedIds: [] };
  const validUnique = Array.from(
    new Set(ids.filter((id) => Boolean(id) && findElementById(page.elements, id) !== null))
  );
  return {
    ...doc,
    selectedIds: validUnique,
  };
}

export function setDocumentBreakpoint(
  doc: EditorDocumentState,
  breakpoint: Breakpoint
): EditorDocumentState {
  if (doc.breakpoint === breakpoint) return doc;
  return { ...doc, breakpoint };
}

export function updateActivePageTree(
  doc: EditorDocumentState,
  updater: (elements: SiteElement[]) => SiteElement[],
  timestamp = new Date().toISOString()
): EditorDocumentState {
  const page = getActivePage(doc);
  if (!page) return doc;
  const nextElements = updater(page.elements);
  if (nextElements === page.elements) return doc;
  return {
    ...doc,
    project: {
      ...doc.project,
      updatedAt: timestamp,
      pages: doc.project.pages.map((p) =>
        p.id === page.id ? { ...p, elements: nextElements } : p
      ),
    },
  };
}
