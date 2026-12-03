import type { SiteElement, SiteProject } from '../types/siteforge.ts';

import { validateProjectSchema } from './treeValidation.ts';

export interface ExportPreflightReport {
  ready: boolean;
  errors: string[];
  warnings: string[];
}

function collectPreflightIssues(
  elements: SiteElement[],
  pageSlugs: Set<string>,
  pageLabel: string,
  errors: string[],
  warnings: string[]
): void {
  for (const el of elements) {
    if (el.type === 'image' && !el.attributes?.alt?.trim()) {
      warnings.push(`${pageLabel}: Image "${el.name}" is missing alt text.`);
    }
    const href = el.attributes?.href?.trim();
    if (href?.startsWith('#page:')) {
      const targetSlug = href.slice(6);
      if (!pageSlugs.has(targetSlug)) {
        errors.push(`${pageLabel}: Broken internal link to missing page "${targetSlug}".`);
      }
    }
    if (el.children.length > 0) {
      collectPreflightIssues(el.children, pageSlugs, pageLabel, errors, warnings);
    }
  }
}

export function runExportPreflight(project: SiteProject): ExportPreflightReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const schemaResult = validateProjectSchema(project);
  if (!schemaResult.valid) {
    for (const issue of schemaResult.issues) {
      errors.push(`${issue.path}: ${issue.message}`);
    }
  }

  const pageSlugs = new Set<string>();
  for (const page of project.pages) {
    if (pageSlugs.has(page.slug)) {
      errors.push(`Duplicate page slug "${page.slug}".`);
    }
    pageSlugs.add(page.slug);
  }

  for (const page of project.pages) {
    collectPreflightIssues(page.elements, pageSlugs, page.name, errors, warnings);
  }

  return {
    ready: errors.length === 0,
    errors,
    warnings,
  };
}
