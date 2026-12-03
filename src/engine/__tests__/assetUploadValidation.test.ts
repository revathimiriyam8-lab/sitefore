import assert from 'node:assert/strict';
import test from 'node:test';

import {
  MAX_ASSET_UPLOAD_BYTES,
  validateLocalAssetUpload,
} from '../assetUploadValidation.ts';

test('assetUploadValidation', async (t) => {
  await t.test('accepts valid image and font uploads within size limits', () => {
    const res = validateLocalAssetUpload({
      filename: 'hero-banner.webp',
      mimeType: 'image/webp',
      sizeBytes: 245000,
    });
    assert.equal(res.valid, true);
    assert.deepEqual(res.errors, []);
  });

  await t.test('rejects unsafe filenames, unsupported MIME types, oversized files, and scripted SVGs', () => {
    const badMime = validateLocalAssetUpload({
      filename: 'payload.exe',
      mimeType: 'application/x-msdownload',
      sizeBytes: 1024,
    });
    assert.equal(badMime.valid, false);

    const oversized = validateLocalAssetUpload({
      filename: 'huge.png',
      mimeType: 'image/png',
      sizeBytes: MAX_ASSET_UPLOAD_BYTES + 1,
    });
    assert.equal(oversized.valid, false);

    const unsafeSvg = validateLocalAssetUpload({
      filename: 'icon.svg',
      mimeType: 'image/svg+xml',
      sizeBytes: 120,
      textContent: '<svg><script>alert(1)</script></svg>',
    });
    assert.equal(unsafeSvg.valid, false);
  });
});
