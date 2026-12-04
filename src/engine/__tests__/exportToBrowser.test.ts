import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import { auditExportedHtml } from '../exportAudit.ts';
import { buildMultiPageExportBundle } from '../multiPageExport.ts';
import { rewriteCssAssetPaths, rewriteHtmlAssetPaths } from '../offlineAssetRewriter.ts';

const BROWSER_PROJECT: SiteProject = {
  slug: 'browser-integration',
  name: 'Browser Integration',
  description: 'Static export integration test',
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
      title: 'Home Page',
      description: 'Welcome',
      elements: [
        {
          id: 'nav-link',
          type: 'button',
          tag: 'a',
          name: 'About CTA',
          content: 'About',
          attributes: { href: '#page:about' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
        {
          id: 'hero-img',
          type: 'image',
          tag: 'img',
          name: 'Hero',
          attributes: { src: '/uploads/hero.jpg', alt: 'Hero' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
      ],
    },
    {
      id: 'p-2',
      name: 'About',
      slug: 'about',
      title: 'About Page',
      description: 'About us',
      elements: [
        {
          id: 'home-link',
          type: 'button',
          tag: 'a',
          name: 'Back Home',
          content: 'Home',
          attributes: { href: '#page:index' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
      ],
    },
  ],
};

test('exportToBrowser', async (t) => {
  await t.test('produces browser-ready relative HTML, CSS, and asset links across pages', () => {
    const bundle = buildMultiPageExportBundle(BROWSER_PROJECT);
    const indexHtml = rewriteHtmlAssetPaths(
      bundle.files['index.html'],
      { '/uploads/hero.jpg': 'assets/images/hero.jpg' },
      false
    );
    const aboutHtml = rewriteHtmlAssetPaths(
      bundle.files['pages/about.html'],
      { '/uploads/hero.jpg': 'assets/images/hero.jpg' },
      true
    );
    const css = rewriteCssAssetPaths(bundle.files['css/style.css'], {
      '/uploads/hero.jpg': 'assets/images/hero.jpg',
    });

    assert.match(indexHtml, /href="css\/style\.css"/);
    assert.match(indexHtml, /href="pages\/about\.html"/);
    assert.match(aboutHtml, /href="\.\.\/css\/style\.css"/);
    assert.match(aboutHtml, /href="\.\.\/index\.html"/);
    assert.ok(css.length > 0);
    assert.equal(auditExportedHtml(indexHtml).passed, true);
    assert.equal(auditExportedHtml(aboutHtml).passed, true);
  });
});
