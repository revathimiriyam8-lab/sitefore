import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import { auditExportedHtml } from '../exportAudit.ts';
import {
  type ExportPackageManifest,
  verifyExportPackageIntegrity,
} from '../exportManifest.ts';
import { runExportPreflight } from '../exportPreflight.ts';
import { buildMultiPageExportBundle } from '../multiPageExport.ts';

const REGRESSION_PROJECT: SiteProject = {
  slug: 'regression-fixture',
  name: 'Regression Fixture',
  description: 'End-to-end export regression project',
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
      title: 'Regression Home',
      description: 'Home page description',
      elements: [
        {
          id: 'h-home',
          type: 'heading',
          tag: 'h1',
          name: 'Hero Title',
          content: 'Welcome Home',
          attributes: {},
          styles: { fontSize: '40px' },
          responsiveStyles: {},
          children: [],
        },
        {
          id: 'img-home',
          type: 'image',
          tag: 'img',
          name: 'Hero Image',
          attributes: { src: '/uploads/hero.jpg', alt: 'Hero Banner' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
        {
          id: 'cta-home',
          type: 'button',
          tag: 'a',
          name: 'About Link',
          content: 'Learn More',
          attributes: { href: '#page:about' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
      ],
    },
    {
      id: 'p-about',
      name: 'About',
      slug: 'about',
      title: 'About Us',
      description: 'About page description',
      elements: [
        {
          id: 'h-about',
          type: 'heading',
          tag: 'h1',
          name: 'About Title',
          content: 'About Our Team',
          attributes: {},
          styles: {},
          responsiveStyles: {},
          children: [],
        },
      ],
    },
  ],
};

test('exportRegression', async (t) => {
  await t.test('passes preflight, integrity verification, and HTML a11y/SEO audit', () => {
    const preflight = runExportPreflight(REGRESSION_PROJECT);
    assert.equal(preflight.ready, true);
    assert.deepEqual(preflight.errors, []);

    const bundle = buildMultiPageExportBundle(REGRESSION_PROJECT);
    const manifest = JSON.parse(
      bundle.files['manifest.json']
    ) as ExportPackageManifest;

    const filesWithoutManifest = { ...bundle.files };
    delete filesWithoutManifest['manifest.json'];
    const integrity = verifyExportPackageIntegrity(filesWithoutManifest, manifest);
    assert.equal(integrity.valid, true);

    const homeAudit = auditExportedHtml(bundle.files['index.html']);
    assert.equal(homeAudit.passed, true);
    assert.equal(homeAudit.score, 100);

    const aboutAudit = auditExportedHtml(bundle.files['pages/about.html']);
    assert.equal(aboutAudit.passed, true);
    assert.equal(aboutAudit.score, 100);
  });
});
