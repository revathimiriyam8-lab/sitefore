import assert from 'node:assert/strict';
import test from 'node:test';

import { meetsWcagAa, resolveMotionDurationMs } from '../a11yPreferences.ts';
import {
  DEFAULT_COMMAND_PALETTE_ITEMS,
  filterCommandPaletteItems,
} from '../commandPalette.ts';
import {
  createHistoryStack,
  pushHistoryState,
  redoHistory,
  undoHistory,
} from '../history.ts';
import { ONBOARDING_STEPS, advanceOnboarding, createOnboardingState } from '../onboarding.ts';
import { computeVirtualWindow } from '../virtualTree.ts';

test('editorSmoke', async (t) => {
  await t.test('verifies core editor usability, history, accessibility, and virtualization flows', () => {
    let history = createHistoryStack('initial');
    history = pushHistoryState(history, 'edited');
    assert.equal(history.present, 'edited');
    history = undoHistory(history);
    assert.equal(history.present, 'initial');
    history = redoHistory(history);
    assert.equal(history.present, 'edited');

    const commands = filterCommandPaletteItems(DEFAULT_COMMAND_PALETTE_ITEMS, 'export');
    assert.ok(commands.length >= 1);

    let onboarding = createOnboardingState(true);
    onboarding = advanceOnboarding(onboarding);
    assert.equal(onboarding.stepIndex, 1);
    assert.ok(ONBOARDING_STEPS.length >= 5);

    const window = computeVirtualWindow(500, 0, 320, 32, 2);
    assert.ok(window.endIndex > window.startIndex);

    assert.equal(meetsWcagAa('#0f172a', '#ffffff'), true);
    assert.equal(resolveMotionDurationMs(200, true), 0);
  });
});
