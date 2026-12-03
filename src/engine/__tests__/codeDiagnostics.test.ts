import assert from 'node:assert/strict';
import test from 'node:test';

import {
  validateCustomCss,
  validateCustomHtml,
  validateCustomJs,
} from '../codeDiagnostics.ts';

test('codeDiagnostics', async (t) => {
  await t.test('flags javascript: URLs and inline scripts in custom HTML', () => {
    const diagnostics = validateCustomHtml('<a href="javascript:alert(1)">x</a>\n<script></script>');
    assert.equal(diagnostics.length, 2);
    assert.equal(diagnostics[0].severity, 'error');
    assert.equal(diagnostics[0].line, 1);
    assert.equal(diagnostics[1].severity, 'warning');
    assert.equal(diagnostics[1].line, 2);
  });

  await t.test('flags unbalanced braces and unsafe patterns in custom CSS and JS', () => {
    const cssDiag = validateCustomCss('.box { color: red;');
    assert.equal(cssDiag.length, 1);
    assert.equal(cssDiag[0].severity, 'error');

    const jsDiag = validateCustomJs('eval("1+1");');
    assert.equal(jsDiag.length, 1);
    assert.equal(jsDiag[0].severity, 'warning');
  });
});
