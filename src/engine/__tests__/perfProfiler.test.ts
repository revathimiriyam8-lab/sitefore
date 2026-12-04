import assert from 'node:assert/strict';
import test from 'node:test';

import {
  measureOperation,
  recordPerfSample,
  summarizePerfSamples,
} from '../perfProfiler.ts';

test('perfProfiler', async (t) => {
  await t.test('measures synchronous operations and summarizes p95/avg/max', () => {
    const measured = measureOperation('tree-diff', () => 42);
    assert.equal(measured.result, 42);
    assert.equal(measured.sample.name, 'tree-diff');
    assert.ok(measured.sample.durationMs >= 0);

    let samples = [] as ReturnType<typeof recordPerfSample>;
    for (const ms of [2, 4, 6, 8, 10]) {
      samples = recordPerfSample(samples, 'render', ms, 4);
    }
    assert.equal(samples.length, 4);

    const summary = summarizePerfSamples(samples);
    assert.equal(summary.count, 4);
    assert.equal(summary.avgMs, 7);
    assert.equal(summary.maxMs, 10);
    assert.equal(summary.p95Ms, 10);
  });
});
