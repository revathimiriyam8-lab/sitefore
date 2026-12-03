import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createAutosaveState,
  formatAutosaveStatus,
  markDocumentDirty,
  markSaveFailed,
  markSaveStarted,
  markSaveSucceeded,
  shouldScheduleAutosave,
} from '../autosave.ts';

describe('autosave', () => {
  it('tracks dirty, saving, and saved transitions cleanly', () => {
    let state = createAutosaveState();
    assert.equal(formatAutosaveStatus(state), 'Saved');
    assert.equal(shouldScheduleAutosave(state, true), false);

    state = markDocumentDirty(state);
    assert.equal(state.dirty, true);
    assert.equal(formatAutosaveStatus(state), 'Unsaved edits');
    assert.equal(shouldScheduleAutosave(state, true), true);
    assert.equal(shouldScheduleAutosave(state, false), false);

    const { next, revision } = markSaveStarted(state);
    assert.equal(formatAutosaveStatus(next), 'Saving...');
    assert.equal(shouldScheduleAutosave(next, true), false);

    const saved = markSaveSucceeded(next, revision, '2026-12-03T12:00:00.000Z');
    assert.equal(saved.dirty, false);
    assert.equal(saved.lastSavedAt, '2026-12-03T12:00:00.000Z');
    assert.equal(formatAutosaveStatus(saved), 'Saved');
  });

  it('keeps dirty true when edits arrive during an in-flight save and records failures', () => {
    const dirty = markDocumentDirty(createAutosaveState());
    const { next: inflight, revision } = markSaveStarted(dirty);
    const editedAgain = markDocumentDirty(inflight);

    const afterSave = markSaveSucceeded(editedAgain, revision);
    assert.equal(afterSave.dirty, true);
    assert.equal(afterSave.saving, false);

    const failed = markSaveFailed(afterSave, '');
    assert.equal(failed.dirty, true);
    assert.equal(failed.lastError, 'Save failed');
    assert.equal(formatAutosaveStatus(failed), 'Save failed');
  });
});
