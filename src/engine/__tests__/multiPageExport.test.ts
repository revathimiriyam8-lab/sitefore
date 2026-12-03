import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import { buildMultiPageExportBundle } from '../multiPageExport.ts';

const MULTI_PAGE_PROJECT: SiteProject = {
  slug: 'multi-export',
  name: 'Multi Export',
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
      id: 'p-home',
      name: 'Home',
      slug: 'index',
      title: 'Home',
      description: 'Home',
      elements: [],
    },
    {
      id: 'p-about',
      name: 'About',
      slug: 'about',
      title: 'About',
      description: 'About',
      elements: [],
    },
  ],
};

test('multiPageExport', async (t) => {
  await t.test('generates index.html, secondary pages, CSS, JS, favicon, README, and manifest', () => {
    const bundle = buildMultiPageExportBundle(MULTI_PAGE_PROJECT);
    assert.equal(bundle.pageCount, 2);
    assert.ok(bundle.files['index.html']);
    assert.ok(bundle.files['pages/about.html']);
    assert.ok(bundle.files['css/style.css']);
    assert.ok(bundle.files['js/script.js']);
    assert.ok(bundle.files['assets/icons/favicon.svg']);
    assert.ok(bundle.files['README.md']);
    assert.ok(bundle.files['manifest.json']);
  });
});
