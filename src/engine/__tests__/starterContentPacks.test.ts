import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import {
  STARTER_CONTENT_PACKS,
  applyStarterContentPack,
} from '../starterContentPacks.ts';

const BASE_PROJECT: SiteProject = {
  slug: 'starter-demo',
  name: 'Starter Demo',
  description: 'Old description',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  theme: {
    id: 'default',
    name: 'Default',
    primary: '#2563eb',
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
      id: 'p-1',
      name: 'Home',
      slug: 'index',
      title: 'Home',
      description: 'Home',
      elements: [
        {
          id: 'h-1',
          type: 'heading',
          tag: 'h1',
          name: 'Heading',
          content: 'Placeholder Heading',
          attributes: {},
          styles: {},
          responsiveStyles: {},
          children: [],
        },
        {
          id: 'p-el',
          type: 'paragraph',
          tag: 'p',
          name: 'Subhead',
          content: 'Placeholder Copy',
          attributes: {},
          styles: {},
          responsiveStyles: {},
          children: [],
        },
        {
          id: 'b-1',
          type: 'button',
          tag: 'a',
          name: 'CTA',
          content: 'Click',
          attributes: {},
          styles: {},
          responsiveStyles: {},
          children: [],
        },
      ],
    },
  ],
};

test('starterContentPacks', async (t) => {
  await t.test('applies starter content pack to first page without mutating input', () => {
    assert.equal(STARTER_CONTENT_PACKS.length, 4);
    const updated = applyStarterContentPack(BASE_PROJECT, 'restaurant');
    assert.equal(
      updated.pages[0].elements[0].content,
      'Seasonal ingredients, wood-fired craft'
    );
    assert.equal(updated.pages[0].elements[2].content, 'Book a Table');
    assert.equal(BASE_PROJECT.pages[0].elements[0].content, 'Placeholder Heading');
  });
});
