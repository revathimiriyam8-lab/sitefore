import type { SiteElement, SiteProject } from '../types/siteforge.ts';

export interface StarterContentPack {
  id: 'saas' | 'agency' | 'restaurant' | 'portfolio';
  label: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
}

export const STARTER_CONTENT_PACKS: StarterContentPack[] = [
  {
    id: 'saas',
    label: 'SaaS Launch',
    headline: 'Ship products faster with automated workflows',
    subheadline: 'Built for modern engineering and product teams.',
    ctaLabel: 'Start Free Trial',
  },
  {
    id: 'agency',
    label: 'Creative Agency',
    headline: 'Digital experiences crafted for ambitious brands',
    subheadline: 'Strategy, design, and engineering under one roof.',
    ctaLabel: 'View Case Studies',
  },
  {
    id: 'restaurant',
    label: 'Bistro & Dining',
    headline: 'Seasonal ingredients, wood-fired craft',
    subheadline: 'Reserve a table for dinner, brunch, or private events.',
    ctaLabel: 'Book a Table',
  },
  {
    id: 'portfolio',
    label: 'Personal Portfolio',
    headline: 'Designing clear, human-centered software',
    subheadline: 'Selected product design and frontend engineering work.',
    ctaLabel: 'Get in Touch',
  },
];

function applyToElements(
  elements: SiteElement[],
  pack: StarterContentPack,
  applied: { heading: boolean; paragraph: boolean; button: boolean }
): SiteElement[] {
  return elements.map((el) => {
    let next = el;
    if (!applied.heading && el.type === 'heading') {
      applied.heading = true;
      next = { ...next, content: pack.headline };
    } else if (!applied.paragraph && el.type === 'paragraph') {
      applied.paragraph = true;
      next = { ...next, content: pack.subheadline };
    } else if (!applied.button && el.type === 'button') {
      applied.button = true;
      next = { ...next, content: pack.ctaLabel };
    }
    if (next.children.length > 0) {
      next = {
        ...next,
        children: applyToElements(next.children, pack, applied),
      };
    }
    return next;
  });
}

export function applyStarterContentPack(
  project: SiteProject,
  packId: StarterContentPack['id']
): SiteProject {
  const pack = STARTER_CONTENT_PACKS.find((p) => p.id === packId);
  if (!pack) return project;

  const applied = { heading: false, paragraph: false, button: false };
  return {
    ...project,
    description: pack.subheadline,
    pages: project.pages.map((page, index) =>
      index === 0
        ? { ...page, elements: applyToElements(page.elements, pack, applied) }
        : page
    ),
  };
}
