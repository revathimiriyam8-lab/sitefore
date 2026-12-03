import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import { runExportPreflight } from '../exportPreflight.ts';

const BASE_PROJECT: SiteProject = {
  slug: 'preflight-site',
  name: 'Preflight Site',
  description: 'Test',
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
          id: 'img-1',
          type: 'image',
          tag: 'img',
          name: 'Hero Photo',
          attributes: { src: '/hero.jpg' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
        {
          id: 'btn-1',
          type: 'button',
          tag: 'a',
          name: 'Broken Link',
          attributes: { href: '#page:missing-page' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
      ],
    },
  ],
};

test('exportPreflight', async (t) => {
  await t.test('detects broken internal links as errors and missing alt text as warnings', () => {
    const report = runExportPreflight(BASE_PROJECT);
    assert.equal(report.ready, false);
    assert.equal(report.errors.length, 1);
    assert.match(report.errors[0], /missing-page/);
    assert.equal(report.warnings.length, 1);
    assert.match(report.warnings[0], /alt text/);
  });

  await t.test('passes when links and schema are valid', () => {
    const valid: SiteProject = {
      ...BASE_PROJECT,
      pages: [
        {
          ...BASE_PROJECT.pages[0],
          elements: [
            {
              id: 'img-1',
              type: 'image',
              tag: 'img',
              name: 'Hero Photo',
              attributes: { src: '/hero.jpg', alt: 'Hero' },
              styles: {},
              responsiveStyles: {},
              children: [],
            },
          ],
        },
      ],
    };
    const report = runExportPreflight(valid);
    assert.equal(report.ready, true);
    assert.deepEqual(report.errors, []);
    assert.deepEqual(report.warnings, []);
  });
});
