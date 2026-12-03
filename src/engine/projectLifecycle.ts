import type { SiteProject } from '../types/siteforge.ts';

export function slugifyProjectName(name: string): string {
  const clean = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'siteforge-project';
}

export function resolveUniqueProjectSlug(
  desiredSlug: string,
  existingSlugs: string[]
): string {
  const base = slugifyProjectName(desiredSlug);
  const taken = new Set(existingSlugs.map((s) => s.toLowerCase()));
  if (!taken.has(base)) return base;

  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

export function duplicateProject(
  project: SiteProject,
  existingSlugs: string[],
  now = new Date().toISOString()
): SiteProject {
  const clone = JSON.parse(JSON.stringify(project)) as SiteProject;
  const copyName = `${project.name} Copy`;
  const copySlug = resolveUniqueProjectSlug(`${project.slug}-copy`, existingSlugs);
  return {
    ...clone,
    name: copyName,
    slug: copySlug,
    createdAt: now,
    updatedAt: now,
  };
}

export function renameProjectSafely(
  project: SiteProject,
  nextName: string,
  existingSlugs: string[],
  now = new Date().toISOString()
): SiteProject {
  const trimmed = nextName.trim();
  if (!trimmed) {
    throw new Error('Project name cannot be empty.');
  }
  const otherSlugs = existingSlugs.filter((s) => s !== project.slug);
  const nextSlug = resolveUniqueProjectSlug(trimmed, otherSlugs);
  return {
    ...project,
    name: trimmed,
    slug: nextSlug,
    updatedAt: now,
  };
}
