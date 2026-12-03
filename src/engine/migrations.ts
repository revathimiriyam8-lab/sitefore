import { validateProjectSchema } from './treeValidation.ts';
import type { ProjectBreakpoints, SitePage, SiteProject } from '../types/siteforge.ts';

export const CURRENT_SCHEMA_VERSION = 2;

export const FALLBACK_BREAKPOINTS: ProjectBreakpoints = {
  desktop: 1280,
  laptop: 1024,
  tablet: 768,
  mobile: 375,
};

function normalizePage(page: SitePage): SitePage {
  return {
    ...page,
    name: page.name || 'Page',
    title: page.title || page.name || 'Untitled Page',
    description: page.description || '',
    elements: Array.isArray(page.elements) ? page.elements : [],
  };
}

export function migrateProject(input: unknown): SiteProject {
  const validation = validateProjectSchema(input);
  if (!validation.valid) {
    throw new Error(validation.issues[0]?.message || 'Invalid SiteForge project schema.');
  }

  const raw = input as SiteProject;
  const now = new Date().toISOString();
  const rawVersion = typeof raw.schemaVersion === 'number' ? raw.schemaVersion : 1;

  if (rawVersion > CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `Unsupported project schemaVersion ${rawVersion} (max supported ${CURRENT_SCHEMA_VERSION}).`
    );
  }

  const breakpoints: ProjectBreakpoints = {
    desktop: raw.breakpoints?.desktop ?? FALLBACK_BREAKPOINTS.desktop,
    laptop: raw.breakpoints?.laptop ?? FALLBACK_BREAKPOINTS.laptop,
    tablet: raw.breakpoints?.tablet ?? FALLBACK_BREAKPOINTS.tablet,
    mobile: raw.breakpoints?.mobile ?? FALLBACK_BREAKPOINTS.mobile,
  };

  return {
    ...raw,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    description: typeof raw.description === 'string' ? raw.description : '',
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || now,
    breakpoints,
    pages: raw.pages.map(normalizePage),
    assets: Array.isArray(raw.assets) ? raw.assets : [],
    customComponents: Array.isArray(raw.customComponents) ? raw.customComponents : [],
  };
}
