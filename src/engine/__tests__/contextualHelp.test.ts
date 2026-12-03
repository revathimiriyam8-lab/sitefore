import assert from 'node:assert/strict';
import test from 'node:test';

import {
  CONTEXTUAL_HELP_ENTRIES,
  getContextualHelp,
} from '../contextualHelp.ts';

test('contextualHelp', async (t) => {
  await t.test('returns contextual help entries for all editor areas', () => {
    const topics = Object.keys(CONTEXTUAL_HELP_ENTRIES) as Array<
      keyof typeof CONTEXTUAL_HELP_ENTRIES
    >;
    assert.equal(topics.length, 6);
    for (const topic of topics) {
      const entry = getContextualHelp(topic);
      assert.equal(entry.topic, topic);
      assert.ok(entry.title.length > 0);
      assert.ok(entry.tips.length >= 1);
    }
  });
});
