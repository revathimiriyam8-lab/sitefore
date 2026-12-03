import assert from 'node:assert/strict';
import test from 'node:test';

import {
  resolveRelativeExportAssetPath,
  rewriteCssAssetPaths,
  rewriteHtmlAssetPaths,
} from '../offlineAssetRewriter.ts';

test('offlineAssetRewriter', async (t) => {
  await t.test('computes relative asset paths for root and subdirectory files', () => {
    assert.equal(
      resolveRelativeExportAssetPath('assets/images/hero.jpg', false),
      'assets/images/hero.jpg'
    );
    assert.equal(
      resolveRelativeExportAssetPath('assets/images/hero.jpg', true),
      '../assets/images/hero.jpg'
    );
  });

  await t.test('rewrites HTML and CSS asset references for offline export', () => {
    const map = {
      '/uploads/hero.jpg': 'assets/images/hero.jpg',
    };
    const rootHtml = rewriteHtmlAssetPaths(
      '<img src="/uploads/hero.jpg" />',
      map,
      false
    );
    assert.equal(rootHtml, '<img src="assets/images/hero.jpg" />');

    const subPageHtml = rewriteHtmlAssetPaths(
      '<img src="/uploads/hero.jpg" />',
      map,
      true
    );
    assert.equal(subPageHtml, '<img src="../assets/images/hero.jpg" />');

    const css = rewriteCssAssetPaths(
      '.hero { background-image: url("/uploads/hero.jpg"); }',
      map
    );
    assert.equal(
      css,
      '.hero { background-image: url("../assets/images/hero.jpg"); }'
    );
  });
});
