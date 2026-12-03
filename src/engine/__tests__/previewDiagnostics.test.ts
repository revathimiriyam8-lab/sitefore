import assert from 'node:assert/strict';
import test from 'node:test';

import {
  appendPreviewLog,
  buildPreviewErrorBridgeScript,
  parsePreviewBridgeMessage,
} from '../previewDiagnostics.ts';

test('previewDiagnostics', async (t) => {
  await t.test('builds preview bridge script and parses valid bridge messages', () => {
    const script = buildPreviewErrorBridgeScript();
    assert.match(script, /siteforge-preview-console/);

    const parsed = parsePreviewBridgeMessage(
      {
        channel: 'siteforge-preview-console',
        level: 'error',
        message: 'Uncaught ReferenceError: foo is not defined',
        source: 'script.js',
        line: 14,
      },
      '2026-01-01T00:00:00.000Z'
    );
    assert.deepEqual(parsed, {
      id: '2026-01-01T00:00:00.000Z-error',
      level: 'error',
      message: 'Uncaught ReferenceError: foo is not defined',
      timestamp: '2026-01-01T00:00:00.000Z',
      source: 'script.js',
      line: 14,
    });

    assert.equal(parsePreviewBridgeMessage({ channel: 'other' }), null);
  });

  await t.test('caps preview console log history at maxEntries', () => {
    let logs = [] as ReturnType<typeof appendPreviewLog>;
    for (let i = 0; i < 5; i += 1) {
      logs = appendPreviewLog(
        logs,
        {
          id: `id-${i}`,
          level: 'warn',
          message: `Warning ${i}`,
          timestamp: '2026-01-01T00:00:00.000Z',
        },
        3
      );
    }
    assert.equal(logs.length, 3);
    assert.equal(logs[0].message, 'Warning 2');
    assert.equal(logs[2].message, 'Warning 4');
  });
});
