import assert from 'node:assert/strict';
import test from 'node:test';

import { auditExportedHtml } from '../exportAudit.ts';

test('exportAudit', async (t) => {
  await t.test('scores compliant HTML at 100 with zero findings', () => {
    const html = `<!DOCTYPE html><html lang="en"><head><title>Home</title><meta name="description" content="Site"></head><body><main id="main-content"><img src="/a.jpg" alt="Hero"></main></body></html>`;
    const report = auditExportedHtml(html);
    assert.equal(report.passed, true);
    assert.equal(report.score, 100);
    assert.deepEqual(report.findings, []);
  });

  await t.test('reports missing lang, title, main landmark, and img alt', () => {
    const html = '<html><head></head><body><img src="/a.jpg"></body></html>';
    const report = auditExportedHtml(html);
    assert.equal(report.passed, false);
    assert.ok(report.score < 50);
    assert.ok(report.findings.length >= 4);
  });
});
