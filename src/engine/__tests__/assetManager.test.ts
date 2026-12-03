import assert from 'node:assert/strict';
import test from 'node:test';

import type { ProjectAsset } from '../../types/siteforge.ts';

import {
  addProjectAsset,
  getTotalAssetBytes,
  removeProjectAsset,
  renameProjectAsset,
  searchProjectAssets,
} from '../assetManager.ts';

const ASSET_1: ProjectAsset = {
  id: 'a-1',
  name: 'Hero Banner',
  filename: 'hero.jpg',
  url: '/uploads/hero.jpg',
  mimeType: 'image/jpeg',
  size: 12000,
  uploadedAt: '2026-01-01T00:00:00.000Z',
};

const ASSET_2: ProjectAsset = {
  id: 'a-2',
  name: 'Brand Logo',
  filename: 'logo.svg',
  url: '/uploads/logo.svg',
  mimeType: 'image/svg+xml',
  size: 1500,
  uploadedAt: '2026-01-01T00:00:00.000Z',
};

test('assetManager', async (t) => {
  await t.test('adds, renames, searches, totals, and removes project assets', () => {
    let assets = addProjectAsset([], ASSET_1);
    assets = addProjectAsset(assets, ASSET_2);
    assert.equal(assets.length, 2);
    assert.equal(getTotalAssetBytes(assets), 13500);

    assets = renameProjectAsset(assets, 'a-1', 'Updated Hero');
    assert.equal(
      searchProjectAssets(assets, 'updated')[0]?.name,
      'Updated Hero'
    );
    assert.equal(searchProjectAssets(assets, 'svg').length, 1);

    assets = removeProjectAsset(assets, 'a-2');
    assert.equal(assets.length, 1);
  });
});
