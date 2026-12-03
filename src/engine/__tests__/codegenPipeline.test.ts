import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import { runCodegenPipeline } from '../codegenPipeline.ts';

const SAMPLE_PROJECT: SiteProject = {
  slug: 'stage-test',
  name: 'Stage Test',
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
  breakpoints: {
    desktop: 1280,
    laptop: 1024,
    tablet: 768,
    mobile: 390,
  },
  assets: [],
  customComponents: [],
  pages: [
    {
      id: 'page-1',
      name: 'Home',
      slug: 'index',
      title: 'Home',
      description: 'Home page',
      elements: [
        {
          id: 'h-1',
          type: 'heading',
          tag: 'h1',
          name: 'Hero Title',
          content: 'Hello SiteForge',
          attributes: {},
          styles: { fontSize: '42px', color: '#0f172a' },
          responsiveStyles: {},
          children: [],
        },
      ],
    },
  ],
};

test('codegenPipeline', async (t) => {
  await t.test('generates separated HTML, CSS, and JS stages with byte metrics', () => {
    const out = runCodegenPipeline(SAMPLE_PROJECT, 'index');
    assert.equal(out.pageSlug, 'index');
    assert.match(out.html, /Hello SiteForge/);
    assert.match(out.css, /\.sf-el-h-1/);
    assert.ok(out.js.length > 0);
    assert.ok(out.metrics.htmlBytes > 0);
    assert.ok(out.metrics.cssBytes > 0);
    assert.ok(out.metrics.jsBytes > 0);
  });
});
