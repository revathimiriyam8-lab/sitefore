import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildDelegatedRuntimeScript,
  scanScriptSafety,
} from '../scriptDelegation.ts';

test('scriptDelegation', async (t) => {
  await t.test('generates safe delegated event listener runtime without eval', () => {
    const runtime = buildDelegatedRuntimeScript();
    assert.match(runtime, /addEventListener\('click'/);
    assert.match(runtime, /data-sf-action/);
    assert.deepEqual(scanScriptSafety(runtime), []);
  });

  await t.test('flags unsafe script patterns like eval, Function, and document.write', () => {
    const findings = scanScriptSafety('eval("1+1"); document.write("x");');
    assert.deepEqual(
      findings.map((f) => f.label),
      ['eval()', 'document.write()']
    );
  });
});
