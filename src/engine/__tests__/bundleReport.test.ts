import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatBytes, summarizeBundleAssets } from '../bundleReport.ts';

describe('bundleReport', () => {
  it('formats byte sizes across units and handles zero or invalid values', () => {
    assert.equal(formatBytes(0), '0 B');
    assert.equal(formatBytes(-5), '0 B');
    assert.equal(formatBytes(512), '512 B');
    assert.equal(formatBytes(2048), '2.00 KiB');
    assert.equal(formatBytes(2 * 1024 * 1024), '2.00 MiB');
  });

  it('summarizes JS, CSS, and total bytes and detects budget overruns', () => {
    const summary = summarizeBundleAssets(
      [
        { file: 'index.html', bytes: 1500 },
        { file: 'assets/index.css', bytes: 39000 },
        { file: 'assets/index.js', bytes: 433000 },
      ],
      500_000
    );

    assert.equal(summary.assetCount, 3);
    assert.equal(summary.jsBytes, 433000);
    assert.equal(summary.cssBytes, 39000);
    assert.equal(summary.totalBytes, 473500);
    assert.equal(summary.exceedsJsBudget, false);
    assert.equal(summary.assets[0].file, 'assets/index.js');

    const overBudget = summarizeBundleAssets([{ file: 'assets/big.js', bytes: 600_000 }], 500_000);
    assert.equal(overBudget.exceedsJsBudget, true);
  });

  it('handles an empty asset list cleanly', () => {
    const empty = summarizeBundleAssets([]);
    assert.equal(empty.assetCount, 0);
    assert.equal(empty.totalBytes, 0);
    assert.equal(empty.exceedsJsBudget, false);
  });
});
