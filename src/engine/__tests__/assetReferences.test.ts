import assert from 'node:assert/strict';
import test from 'node:test';

import type { ProjectAsset, SiteProject } from '../../types/siteforge.ts';

import {
  buildAssetReferenceMap,
  deduplicateProjectAssets,
  findUnusedProjectAssets,
} from '../assetReferences.ts';

const ASSET_USED: ProjectAsset = {
  id: 'a-1',
  name: 'Used',
  filename: 'used.jpg',
  url: '/uploads/used.jpg',
  mimeType: 'image/jpeg',
  size: 1000,
  uploadedAt: '2026-01-01T00:00:00.000Z',
};

const ASSET_UNUSED: ProjectAsset = {
  id: 'a-2',
  name: 'Unused',
  filename: 'unused.jpg',
  url: '/uploads/unused.jpg',
  mimeType: 'image/jpeg',
  size: 1000,
  uploadedAt: '2026-01-01T00:00:00.000Z',
};

const SAMPLE_PROJECT: SiteProject = {
  slug: 'ref-demo',
  name: 'Ref Demo',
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
  assets: [ASSET_USED, ASSET_UNUSED, { ...ASSET_USED, id: 'a-1-dup' }],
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
          attributes: { src: '/uploads/used.jpg' },
          styles: {},
          responsiveStyles: {},
          children: [],
        },
      ],
    },
  ],
};

test('assetReferences', async (t) => {
  await t.test('tracks asset references, unused assets, and deduplicates by URL', () => {
    const refMap = buildAssetReferenceMap(SAMPLE_PROJECT);
    assert.equal(refMap.get('/uploads/used.jpg')?.length, 1);
    assert.equal(refMap.get('/uploads/used.jpg')?.[0].elementId, 'img-1');

    const unused = findUnusedProjectAssets(SAMPLE_PROJECT);
    assert.deepEqual(
      unused.map((a) => a.id),
      ['a-2']
    );

    const deduped = deduplicateProjectAssets(SAMPLE_PROJECT.assets);
    assert.equal(deduped.length, 2);
  });
});
