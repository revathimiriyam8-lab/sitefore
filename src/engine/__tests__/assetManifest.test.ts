import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import {
  buildAssetPathMap,
  buildGeneratedAssetManifest,
} from '../assetManifest.ts';

const SAMPLE_PROJECT: SiteProject = {
  slug: 'manifest-demo',
  name: 'Manifest Demo',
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
  assets: [
    {
      id: 'a-1',
      name: 'Unused Logo',
      filename: 'logo.svg',
      url: '/uploads/logo.svg',
      mimeType: 'image/svg+xml',
      size: 512,
      uploadedAt: '2026-01-01T00:00:00.000Z',
    },
  ],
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
          name: 'Hero',
          attributes: { src: 'https://cdn.example.com/hero.jpg?w=1200' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
      ],
    },
  ],
};

test('assetManifest', async (t) => {
  await t.test('builds deduplicated asset manifest and path rewrite map', () => {
    const manifest = buildGeneratedAssetManifest(
      SAMPLE_PROJECT,
      '2026-01-02T00:00:00.000Z'
    );
    assert.equal(manifest.totalAssets, 2);
    assert.equal(manifest.generatedAt, '2026-01-02T00:00:00.000Z');

    const pathMap = buildAssetPathMap(manifest);
    assert.equal(
      pathMap['https://cdn.example.com/hero.jpg?w=1200'],
      'assets/images/hero.jpg'
    );
    assert.equal(pathMap['/uploads/logo.svg'], 'assets/images/logo.svg');
  });
});
