import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isValidFontSize,
  isValidFontWeight,
  isValidLetterSpacing,
  isValidLineHeight,
  sanitizeTypographyPatch,
} from '../typographyStyle.ts';

test('typographyStyle', async (t) => {
  await t.test('validates font weight, size, line height, and letter spacing', () => {
    assert.equal(isValidFontWeight('600'), true);
    assert.equal(isValidFontWeight('bold'), true);
    assert.equal(isValidFontWeight('999'), false);

    assert.equal(isValidFontSize('16px'), true);
    assert.equal(isValidFontSize('1.25rem'), true);
    assert.equal(isValidFontSize('0px'), false);

    assert.equal(isValidLineHeight('1.5'), true);
    assert.equal(isValidLineHeight('normal'), true);
    assert.equal(isValidLineHeight('-1'), false);

    assert.equal(isValidLetterSpacing('-0.02em'), true);
    assert.equal(isValidLetterSpacing('2px'), true);
    assert.equal(isValidLetterSpacing('100px'), false);
  });

  await t.test('sanitizes typography patches and drops invalid values', () => {
    const clean = sanitizeTypographyPatch({
      fontFamily: ' Inter, sans-serif ',
      fontSize: '18px',
      fontWeight: '700',
      lineHeight: '1.6',
      letterSpacing: '0.05em',
      textAlign: 'center',
    });
    assert.deepEqual(clean, {
      fontFamily: 'Inter, sans-serif',
      fontSize: '18px',
      fontWeight: '700',
      lineHeight: '1.6',
      letterSpacing: '0.05em',
      textAlign: 'center',
    });

    const filtered = sanitizeTypographyPatch({
      fontSize: '0px',
      fontWeight: 'heavy',
      lineHeight: '0',
      letterSpacing: '99px',
    });
    assert.deepEqual(filtered, {});
  });
});
