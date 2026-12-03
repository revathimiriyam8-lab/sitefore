import assert from 'node:assert/strict';
import test from 'node:test';

import type { ProjectAsset } from '../../types/siteforge.ts';

import {
  CURATED_FONT_OPTIONS,
  buildLocalFontFaceCss,
  isLocalFontAsset,
} from '../fontAssets.ts';

test('fontAssets', async (t) => {
  await t.test('identifies local woff2 font assets and exposes curated fonts', () => {
    assert.ok(CURATED_FONT_OPTIONS.length >= 4);
    const woff2: ProjectAsset = {
      id: 'f-1',
      name: 'Brand Sans',
      filename: 'brand-sans.woff2',
      url: '/uploads/brand-sans.woff2',
      mimeType: 'font/woff2',
      size: 24000,
      uploadedAt: '2026-01-01T00:00:00.000Z',
    };
    assert.equal(isLocalFontAsset(woff2), true);
  });

  await t.test('builds safe @font-face CSS and rejects unsafe family names or URLs', () => {
    const css = buildLocalFontFaceCss('Brand Sans', '/uploads/brand.woff2', '600');
    assert.ok(css);
    assert.match(css, /font-family: 'Brand Sans'/);
    assert.match(css, /font-weight: 600/);

    assert.equal(buildLocalFontFaceCss('Bad;Font}', '/uploads/brand.woff2'), null);
    assert.equal(buildLocalFontFaceCss('Brand Sans', 'javascript:alert(1)'), null);
  });
});
