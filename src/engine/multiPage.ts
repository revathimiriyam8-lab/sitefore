import { cloneElementWithNewIds, createId } from './treeOps.ts';
import type { SiteElement, SitePage, SiteProject } from '../types/siteforge.ts';

export function normalizePageSlug(raw: string, fallback = 'page'): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

export function ensureUniquePageSlug(
  pages: SitePage[],
  desired: string,
  ignorePageId?: string
): string {
  const base = normalizePageSlug(desired);
  let candidate = base;
  let suffix = 2;
  while (pages.some((p) => p.id !== ignorePageId && p.slug === candidate)) {
    candidate = `${base}-${suffix++}`;
  }
  return candidate;
}

export function addPageToProject(
  project: SiteProject,
  name: string,
  initialElements: SiteElement[] = []
): { project: SiteProject; page: SitePage } {
  const cleanName = name.trim() || `Page ${project.pages.length + 1}`;
  const slug = ensureUniquePageSlug(project.pages, cleanName);
  const page: SitePage = {
    id: createId('pg'),
    name: cleanName,
    slug,
    title: `${cleanName} — ${project.name}`,
    description: `${cleanName} page for ${project.name}`,
    elements: initialElements,
  };
  return {
    project: {
      ...project,
      pages: [...project.pages, page],
    },
    page,
  };
}

export function duplicatePageInProject(
  project: SiteProject,
  pageId: string
): { project: SiteProject; page: SitePage | null } {
  const target = project.pages.find((p) => p.id === pageId);
  if (!target) return { project, page: null };

  const copyName = `${target.name} Copy`;
  const slug = ensureUniquePageSlug(project.pages, `${target.slug}-copy`);
  const copy: SitePage = {
    ...target,
    id: createId('pg'),
    name: copyName,
    slug,
    title: `${copyName} — ${project.name}`,
    elements: target.elements.map(cloneElementWithNewIds),
  };
  return {
    project: {
      ...project,
      pages: [...project.pages, copy],
    },
    page: copy,
  };
}

export function deletePageFromProject(
  project: SiteProject,
  pageId: string
): SiteProject {
  if (project.pages.length <= 1) return project;
  const remaining = project.pages.filter((p) => p.id !== pageId);
  if (remaining.length === project.pages.length) return project;
  return {
    ...project,
    pages: remaining,
  };
}

export function reorderPagesInProject(
  project: SiteProject,
  fromIndex: number,
  toIndex: number
): SiteProject {
  const count = project.pages.length;
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= count ||
    toIndex >= count
  ) {
    return project;
  }
  const nextPages = [...project.pages];
  const [moved] = nextPages.splice(fromIndex, 1);
  nextPages.splice(toIndex, 0, moved);
  return {
    ...project,
    pages: nextPages,
  };
}
