import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ONBOARDING_STEPS,
  advanceOnboarding,
  createOnboardingState,
  dismissOnboarding,
  retreatOnboarding,
} from '../onboarding.ts';

test('onboarding', async (t) => {
  await t.test('advances, retreats, completes, and dismisses walkthrough steps', () => {
    let state = createOnboardingState(true);
    assert.equal(state.stepIndex, 0);
    assert.equal(state.active, true);

    state = advanceOnboarding(state);
    assert.equal(state.stepIndex, 1);

    state = retreatOnboarding(state);
    assert.equal(state.stepIndex, 0);

    for (let i = 0; i < ONBOARDING_STEPS.length; i += 1) {
      state = advanceOnboarding(state);
    }
    assert.equal(state.completed, true);
    assert.equal(state.active, false);

    const dismissed = dismissOnboarding(createOnboardingState(true));
    assert.equal(dismissed.active, false);
    assert.equal(dismissed.completed, false);
  });
});
