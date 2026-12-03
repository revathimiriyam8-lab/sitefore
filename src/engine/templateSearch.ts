import type { WebsiteTemplate } from '../types/siteforge.ts';

import {
  TemplateCategory,
  buildTemplateCatalogMetadata,
  normalizeTemplateCategory,
} from './templateCatalog.ts';

export interface TemplateSearchOptions {
  query?: string;
  category?: TemplateCategory;
}

export function filterTemplates(
  templates: WebsiteTemplate[],
  options: TemplateSearchOptions = {}
): WebsiteTemplate[] {
  const query = (options.query ?? '').trim().toLowerCase();
  const category = options.category ?? 'All';

  const scored: Array<{ template: WebsiteTemplate; score: number }> = [];

  for (const template of templates) {
    const normalizedCategory = normalizeTemplateCategory(template.category);
    if (category !== 'All' && normalizedCategory !== category) {
      continue;
    }

    if (!query) {
      scored.push({ template, score: 1 });
      continue;
    }

    const meta = buildTemplateCatalogMetadata(template);
    const nameLower = template.name.toLowerCase();
    const descLower = template.description.toLowerCase();
    const catLower = template.category.toLowerCase();

    let score = 0;
    if (nameLower === query) score += 100;
    else if (nameLower.startsWith(query)) score += 60;
    else if (nameLower.includes(query)) score += 40;

    if (catLower.includes(query)) score += 25;
    if (descLower.includes(query)) score += 15;
    if (meta.tags.some((t) => t.includes(query))) score += 10;

    if (score > 0) {
      scored.push({ template, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.template.name.localeCompare(b.template.name))
    .map((item) => item.template);
}
