import assert from 'node:assert/strict';
import test from 'node:test';

import {
  computeContrastRatio,
  meetsWcagAa,
  resolveMotionDurationMs,
} from '../a11yPreferences.ts';

test('a11yPreferences', async (t) => {
  await t.test('computes WCAG contrast ratios and AA compliance accurately', () => {
    assert.equal(computeContrastRatio('#000000', '#ffffff'), 21);
    assert.equal(meetsWcagAa('#0f172a', '#ffffff'), true);
    assert.equal(meetsWcagAa('#94a3b8', '#ffffff'), false);
    assert.equal(meetsWcagAa('#767676', '#ffffff', true), true);
  });

  await t.test('collapses animation durations when reduced motion is preferred', () => {
    assert.equal(resolveMotionDurationMs(250, true), 0);
    assert.equal(resolveMotionDurationMs(250, false), 250);
  });
});
