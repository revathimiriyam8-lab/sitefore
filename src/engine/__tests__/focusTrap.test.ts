import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildAccessibleDialogProps,
  getNextFocusTrapIndex,
  shouldCloseDialogOnKey,
} from '../focusTrap.ts';

test('focusTrap', async (t) => {
  await t.test('wraps focus forward and backward within modal boundaries', () => {
    assert.equal(getNextFocusTrapIndex(0, 3, false), 1);
    assert.equal(getNextFocusTrapIndex(2, 3, false), 0);
    assert.equal(getNextFocusTrapIndex(0, 3, true), 2);
    assert.equal(getNextFocusTrapIndex(0, 0, false), -1);
  });

  await t.test('builds ARIA dialog props and handles Escape key close', () => {
    assert.deepEqual(buildAccessibleDialogProps('modal-title'), {
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'modal-title',
    });
    assert.equal(shouldCloseDialogOnKey('Escape'), true);
    assert.equal(shouldCloseDialogOnKey('Enter'), false);
  });
});
