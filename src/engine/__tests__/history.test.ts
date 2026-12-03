import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  canRedo,
  canUndo,
  createHistoryStack,
  pushHistoryState,
  redoHistory,
  replaceHistoryPresent,
  undoHistory,
} from '../history.ts';

describe('history', () => {
  it('supports push, undo, redo, and clears redo future on new edits', () => {
    let stack = createHistoryStack({ count: 0 });
    assert.equal(canUndo(stack), false);
    assert.equal(canRedo(stack), false);
    assert.equal(undoHistory(stack), stack);
    assert.equal(redoHistory(stack), stack);

    stack = pushHistoryState(stack, { count: 1 });
    stack = pushHistoryState(stack, { count: 2 });
    assert.equal(canUndo(stack), true);
    assert.equal(stack.present.count, 2);

    stack = undoHistory(stack);
    assert.equal(stack.present.count, 1);
    assert.equal(canRedo(stack), true);

    stack = redoHistory(stack);
    assert.equal(stack.present.count, 2);

    stack = undoHistory(stack);
    stack = pushHistoryState(stack, { count: 99 });
    assert.equal(canRedo(stack), false);
    assert.equal(stack.present.count, 99);
  });

  it('bounds history depth to configured limit and replaces present without clearing past', () => {
    let stack = createHistoryStack(0, 2);
    stack = pushHistoryState(stack, 1);
    stack = pushHistoryState(stack, 2);
    stack = pushHistoryState(stack, 3);

    assert.deepEqual(stack.past, [1, 2]);
    assert.equal(stack.present, 3);

    const replaced = replaceHistoryPresent(stack, 30);
    assert.deepEqual(replaced.past, [1, 2]);
    assert.equal(replaced.present, 30);
  });
});
