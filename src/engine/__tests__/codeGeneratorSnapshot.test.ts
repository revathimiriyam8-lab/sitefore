import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import {
  generatePageHtml,
  generatePreviewSrcDoc,
  generateProjectCss,
  generateProjectJs,
} from '../codeGenerator.ts';

const SNAPSHOT_PROJECT: SiteProject = {
  slug: 'snapshot-demo',
  name: 'Snapshot Demo',
  description: 'Deterministic codegen fixture',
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
      id: 'page-home',
      name: 'Home',
      slug: 'index',
      title: 'Snapshot Home',
      description: 'Home page description',
      elements: [
        {
          id: 'hero-1',
          type: 'heading',
          tag: 'h1',
          name: 'Hero Heading',
          content: 'Build Fast',
          attributes: {},
          styles: { fontSize: '48px', color: '#0f172a' },
          responsiveStyles: { mobile: { fontSize: '32px' } },
          children: [],
        },
        {
          id: 'cta-1',
          type: 'button',
          tag: 'a',
          name: 'CTA',
          content: 'Get Started',
          attributes: { href: 'javascript:alert(1)' },
          styles: { backgroundColor: '#2563eb', color: '#ffffff' },
          responsiveStyles: {},
          children: [],
        },
      ],
    },
  ],
};

test('codeGeneratorSnapshot', async (t) => {
  await t.test('produces deterministic HTML, CSS, JS, and preview srcdoc output', () => {
    const html1 = generatePageHtml(SNAPSHOT_PROJECT, SNAPSHOT_PROJECT.pages[0]);
    const html2 = generatePageHtml(SNAPSHOT_PROJECT, SNAPSHOT_PROJECT.pages[0]);
    assert.equal(html1, html2);
    assert.match(html1, /<!DOCTYPE html>/);
    assert.match(html1, /<main id="main-content" class="sf-page-root">/);
    assert.match(html1, /Build Fast/);
    assert.doesNotMatch(html1, /javascript:/i);

    const css = generateProjectCss(SNAPSHOT_PROJECT);
    assert.match(css, /\.sf-el-hero-1/);
    assert.match(css, /font-size: 48px/);
    assert.match(css, /@media \(max-width: 768px\)/);

    const js = generateProjectJs(SNAPSHOT_PROJECT, false);
    assert.ok(js.length > 0);

    const srcdoc = generatePreviewSrcDoc(SNAPSHOT_PROJECT, 'index');
    assert.match(srcdoc, /<title>Snapshot Home<\/title>/);
    assert.match(srcdoc, /Get Started/);
  });
});
