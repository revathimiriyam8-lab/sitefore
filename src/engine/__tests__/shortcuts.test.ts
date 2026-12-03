import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isEditableTarget, resolveShortcutAction } from '../shortcuts.ts';

describe('shortcuts', () => {
  it('resolves save, undo, redo, duplicate, and delete shortcuts accurately', () => {
    assert.equal(resolveShortcutAction({ key: 's', ctrlKey: true }, true), 'save');
    assert.equal(resolveShortcutAction({ key: 'z', metaKey: true }, false), 'undo');
    assert.equal(resolveShortcutAction({ key: 'Z', ctrlKey: true, shiftKey: true }, false), 'redo');
    assert.equal(resolveShortcutAction({ key: 'd', ctrlKey: true }, false), 'duplicate');
    assert.equal(resolveShortcutAction({ key: 'Delete' }, false), 'delete');
  });

  it('suppresses non-input-safe shortcuts while editing text and handles unknown keys', () => {
    assert.equal(isEditableTarget({ tagName: 'input' }), true);
    assert.equal(isEditableTarget({ isContentEditable: true }), true);
    assert.equal(isEditableTarget({ tagName: 'div' }), false);
    assert.equal(isEditableTarget(null), false);

    assert.equal(resolveShortcutAction({ key: 'z', ctrlKey: true }, true), null);
    assert.equal(resolveShortcutAction({ key: 'Delete' }, true), null);
    assert.equal(resolveShortcutAction({ key: '' }, false), null);
    assert.equal(resolveShortcutAction({ key: 's', ctrlKey: true, altKey: true }, false), null);
  });
});
