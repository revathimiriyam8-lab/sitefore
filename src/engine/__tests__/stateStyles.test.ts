import assert from 'node:assert/strict';
import test from 'node:test';

import {
  clearStateStyle,
  resolveStateStyle,
  setStateStylePatch,
} from '../stateStyles.ts';

test('stateStyles', async (t) => {
  await t.test('resolves default, hover, focus, and active style overrides', () => {
    const base = { backgroundColor: '#2563eb', color: '#ffffff' };
    const stateStyles = setStateStylePatch(undefined, 'hover', {
      backgroundColor: '#1d4ed8',
    });

    assert.deepEqual(resolveStateStyle(base, stateStyles, 'default'), base);
    assert.deepEqual(resolveStateStyle(base, stateStyles, 'hover'), {
      backgroundColor: '#1d4ed8',
      color: '#ffffff',
    });
    assert.deepEqual(resolveStateStyle(base, stateStyles, 'focus'), base);
  });

  await t.test('clears a specific state override cleanly', () => {
    let stateStyles = setStateStylePatch(undefined, 'hover', { opacity: '0.9' });
    stateStyles = setStateStylePatch(stateStyles, 'active', { opacity: '0.8' });
    const cleared = clearStateStyle(stateStyles, 'hover');
    assert.equal(cleared.hover, undefined);
    assert.deepEqual(cleared.active, { opacity: '0.8' });
  });
});
