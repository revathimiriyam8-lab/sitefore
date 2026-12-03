import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createExportProgress,
  runCancellableExportStep,
} from '../exportProgress.ts';

test('exportProgress', async (t) => {
  await t.test('maps export stages to progress percentages', () => {
    const html = createExportProgress('html', 'Rendering HTML pages');
    assert.equal(html.percent, 40);
    assert.equal(html.cancelled, false);

    const done = createExportProgress('done', 'Complete');
    assert.equal(done.percent, 100);
  });

  await t.test('aborts export steps cleanly when AbortSignal is triggered', async () => {
    const controller = new AbortController();
    controller.abort();
    await assert.rejects(
      () => runCancellableExportStep(controller.signal, () => 'ok'),
      /Export cancelled/
    );

    const ok = await runCancellableExportStep(undefined, () => 'exported');
    assert.equal(ok, 'exported');
  });
});
