import assert from 'node:assert/strict';
import test from 'node:test';

import { buildErrorRecoverySummary } from '../errorRecovery.ts';

test('errorRecovery', async (t) => {
  await t.test('builds bounded recovery summary from Error and unknown values', () => {
    const fromErr = buildErrorRecoverySummary(
      new Error('Canvas node render failed'),
      '2026-01-01T00:00:00.000Z'
    );
    assert.equal(fromErr.recoverable, true);
    assert.equal(fromErr.message, 'Canvas node render failed');

    const fromUnknown = buildErrorRecoverySummary(null, '2026-01-01T00:00:00.000Z');
    assert.match(fromUnknown.message, /unexpected/i);
  });
});
