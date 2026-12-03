import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildExportPackageManifest,
  verifyExportPackageIntegrity,
} from '../exportManifest.ts';

test('exportManifest', async (t) => {
  await t.test('builds deterministic export manifest and verifies file integrity', () => {
    const files = {
      'index.html': '<!DOCTYPE html><html></html>',
      'css/style.css': 'body { margin: 0; }',
      'js/script.js': 'console.log("ok");',
    };
    const manifest = buildExportPackageManifest(
      'demo-site',
      files,
      '2026-01-01T00:00:00.000Z'
    );
    assert.equal(manifest.totalFiles, 3);
    assert.ok(manifest.totalBytes > 0);
    assert.deepEqual(
      manifest.files.map((f) => f.path),
      ['css/style.css', 'index.html', 'js/script.js']
    );

    const ok = verifyExportPackageIntegrity(files, manifest);
    assert.equal(ok.valid, true);

    const tampered = verifyExportPackageIntegrity(
      { ...files, 'index.html': 'tampered' },
      manifest
    );
    assert.equal(tampered.valid, false);
    assert.match(tampered.errors[0], /Checksum mismatch/);
  });
});
