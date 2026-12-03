import type { WebsiteTemplate } from '../types/siteforge.ts';

export type TemplateCategory =
  | 'All'
  | 'Business'
  | 'Portfolio'
  | 'Restaurant'
  | 'Agency'
  | 'SaaS'
  | 'E-commerce';

export interface TemplateCatalogMetadata {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, 'All'>;
  tags: string[];
  difficulty: 'starter' | 'standard' | 'advanced';
  estimatedSetupMinutes: number;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'All',
  'Business',
  'Portfolio',
  'Restaurant',
  'Agency',
  'SaaS',
  'E-commerce',
];

export function normalizeTemplateCategory(
  raw: string | undefined
): Exclude<TemplateCategory, 'All'> {
  const value = (raw ?? '').trim().toLowerCase();
  if (value.includes('portfolio')) return 'Portfolio';
  if (value.includes('restaurant') || value.includes('food')) return 'Restaurant';
  if (value.includes('agency') || value.includes('studio')) return 'Agency';
  if (value.includes('saas') || value.includes('product') || value.includes('tech')) {
    return 'SaaS';
  }
  if (value.includes('commerce') || value.includes('shop') || value.includes('store')) {
    return 'E-commerce';
  }
  return 'Business';
}

export function buildTemplateCatalogMetadata(
  template: WebsiteTemplate
): TemplateCatalogMetadata {
  const category = normalizeTemplateCategory(template.category);
  const words = `${template.name} ${template.description}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);

  const tags = Array.from(new Set([category.toLowerCase(), ...words])).slice(0, 8);
  const isDetailed = template.description.length > 60;

  return {
    id: template.id,
    name: template.name,
    category,
    tags,
    difficulty: isDetailed ? 'standard' : 'starter',
    estimatedSetupMinutes: isDetailed ? 12 : 6,
  };
}
