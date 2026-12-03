import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatBoxSpacing,
  isValidCssDimension,
  parseBoxSpacing,
  sanitizeSpacingAndSizingPatch,
} from '../spacingStyle.ts';

test('spacingStyle', async (t) => {
  await t.test('validates CSS dimensions and parses/formats box spacing shorthand', () => {
    assert.equal(isValidCssDimension('100%'), true);
    assert.equal(isValidCssDimension('fit-content'), true);
    assert.equal(isValidCssDimension('invalid'), false);

    assert.deepEqual(parseBoxSpacing('16px 24px'), {
      top: '16px',
      right: '24px',
      bottom: '16px',
      left: '24px',
    });
    assert.equal(
      formatBoxSpacing({ top: '8px', right: '16px', bottom: '8px', left: '16px' }),
      '8px 16px'
    );
    assert.equal(
      formatBoxSpacing({ top: '12px', right: '12px', bottom: '12px', left: '12px' }),
      '12px'
    );
  });

  await t.test('sanitizes spacing and sizing patches and rejects invalid values', () => {
    const clean = sanitizeSpacingAndSizingPatch({
      width: ' 1200px ',
      maxWidth: '100%',
      padding: '16px 24px 16px 24px',
      margin: '0 auto',
      gap: '1.5rem',
    });
    assert.deepEqual(clean, {
      width: '1200px',
      maxWidth: '100%',
      padding: '16px 24px',
      margin: '0 auto',
      gap: '1.5rem',
    });

    const invalid = sanitizeSpacingAndSizingPatch({
      width: 'wide',
      padding: '10px 20px 30px 40px 50px',
    });
    assert.deepEqual(invalid, {});
  });
});
