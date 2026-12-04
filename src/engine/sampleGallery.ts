import type { SiteProject } from '../types/siteforge.ts';

import { resolveUniqueProjectSlug } from './projectLifecycle.ts';

export interface SampleGalleryItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  accentColor: string;
}

export const SAMPLE_GALLERY_ITEMS: SampleGalleryItem[] = [
  {
    id: 'sample-saas',
    title: 'CloudPulse SaaS',
    category: 'SaaS',
    summary: 'Developer analytics landing page with pricing and FAQ.',
    accentColor: '#2563eb',
  },
  {
    id: 'sample-agency',
    title: 'Northstar Studio',
    category: 'Agency',
    summary: 'Creative agency showcase with case studies and contact form.',
    accentColor: '#7c3aed',
  },
  {
    id: 'sample-restaurant',
    title: 'Osteria Verde',
    category: 'Restaurant',
    summary: 'Neighborhood dining menu, story, and reservation CTA.',
    accentColor: '#16a34a',
  },
];

export function instantiateSampleProject(
  sampleId: string,
  existingSlugs: string[],
  now = new Date().toISOString()
): SiteProject | null {
  const sample = SAMPLE_GALLERY_ITEMS.find((item) => item.id === sampleId);
  if (!sample) return null;

  const slug = resolveUniqueProjectSlug(sample.title, existingSlugs);
  return {
    schemaVersion: 2,
    slug,
    name: sample.title,
    description: sample.summary,
    templateId: sample.id,
    createdAt: now,
    updatedAt: now,
    theme: {
      id: sample.id,
      name: sample.title,
      primary: sample.accentColor,
      secondary: '#0f172a',
      accent: '#10b981',
      background: '#ffffff',
      surface: '#f8fafc',
      text: '#0f172a',
      mutedText: '#64748b',
      border: '#e2e8f0',
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'DM Sans',
      borderRadius: '10px',
    },
    breakpoints: { desktop: 1280, laptop: 1024, tablet: 768, mobile: 390 },
    assets: [],
    customComponents: [],
    pages: [
      {
        id: `${slug}-home`,
        name: 'Home',
        slug: 'index',
        title: sample.title,
        description: sample.summary,
        elements: [
          {
            id: `${slug}-h1`,
            type: 'heading',
            tag: 'h1',
            name: 'Hero Heading',
            content: sample.title,
            attributes: {},
            styles: { fontSize: '44px', color: '#0f172a' },
            responsiveStyles: {},
            children: [],
          },
        ],
      },
    ],
  };
}
