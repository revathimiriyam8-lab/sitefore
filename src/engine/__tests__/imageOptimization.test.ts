import assert from 'node:assert/strict';
import test from 'node:test';

import type { ProjectAsset } from '../../types/siteforge.ts';

import {
  IMAGE_BUDGET_BYTES,
  findOversizedImageAssets,
  planImageOptimization,
} from '../imageOptimization.ts';

const LARGE_IMAGE: ProjectAsset = {
  id: 'img-big',
  name: 'Large Hero',
  filename: 'hero.jpg',
  url: '/uploads/hero.jpg',
  mimeType: 'image/jpeg',
  size: IMAGE_BUDGET_BYTES + 20000,
  uploadedAt: '2026-01-01T00:00:00.000Z',
};

const SMALL_SVG: ProjectAsset = {
  id: 'svg-1',
  name: 'Icon',
  filename: 'icon.svg',
  url: '/uploads/icon.svg',
  mimeType: 'image/svg+xml',
  size: 1200,
  uploadedAt: '2026-01-01T00:00:00.000Z',
};

test('imageOptimization', async (t) => {
  await t.test('plans scaled dimensions, lazy/eager loading, and compression flags', () => {
    const plan = planImageOptimization(LARGE_IMAGE, {
      width: 3840,
      height: 2160,
      aboveTheFold: true,
    });
    assert.equal(plan.targetWidth, 1920);
    assert.equal(plan.targetHeight, 1080);
    assert.equal(plan.loading, 'eager');
    assert.equal(plan.decoding, 'async');
    assert.equal(plan.needsCompression, true);
  });

  await t.test('identifies oversized raster assets while excluding SVGs', () => {
    const oversized = findOversizedImageAssets([LARGE_IMAGE, SMALL_SVG]);
    assert.deepEqual(
      oversized.map((a) => a.id),
      ['img-big']
    );
  });
});
