import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isSafeCssValue,
  normalizeCssUnitValue,
  sanitizeElementStylePatch,
} from '../cssValidation.ts';

test('cssValidation', async (t) => {
  await t.test('rejects dangerous CSS payloads and normalizes unitless numbers', () => {
    assert.equal(isSafeCssValue('16px'), true);
    assert.equal(isSafeCssValue('javascript:alert(1)'), false);
    assert.equal(isSafeCssValue('10px; background:red'), false);

    assert.equal(normalizeCssUnitValue('24'), '24px');
    assert.equal(normalizeCssUnitValue('0'), '0px');
    assert.equal(normalizeCssUnitValue('1.5rem'), '1.5rem');
  });

  await t.test('sanitizes combined element style patches', () => {
    const clean = sanitizeElementStylePatch({
      fontSize: '18px',
      padding: '12px 16px',
      backgroundColor: '#ffffff',
      display: 'flex',
      color: 'javascript:evil()',
      opacity: '0.9',
    });
    assert.deepEqual(clean, {
      fontSize: '18px',
      padding: '12px 16px',
      backgroundColor: '#ffffff',
      display: 'flex',
      opacity: '0.9',
    });
  });
});
