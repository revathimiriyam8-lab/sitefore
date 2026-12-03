import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildPreviewScrollRestoreScript,
  createInitialPreviewState,
  shouldRefreshPreview,
  updatePreviewScroll,
} from '../previewState.ts';

test('previewState', async (t) => {
  await t.test('tracks preview scroll coordinates with non-negative clamping', () => {
    const initial = createInitialPreviewState('index', 'tablet');
    const updated = updatePreviewScroll(initial, -12, 340.7);
    assert.equal(updated.scrollX, 0);
    assert.equal(updated.scrollY, 341);
    assert.equal(updated.pageSlug, 'index');
    assert.equal(updated.breakpoint, 'tablet');
  });

  await t.test('determines refresh necessity and builds scroll restore script', () => {
    assert.equal(shouldRefreshPreview(2, 2, false), false);
    assert.equal(shouldRefreshPreview(2, 2, true), true);
    assert.equal(shouldRefreshPreview(2, 3, false), true);

    const script = buildPreviewScrollRestoreScript(10, 420);
    assert.match(script, /window\.scrollTo\(10, 420\)/);
  });
});
