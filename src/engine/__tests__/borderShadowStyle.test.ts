import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SHADOW_PRESETS,
  isValidBorderRadius,
  isValidBorderStyle,
  isValidBorderWidth,
  isValidBoxShadow,
  resolveShadowPreset,
  sanitizeBorderAndShadowPatch,
} from '../borderShadowStyle.ts';

test('borderShadowStyle', async (t) => {
  await t.test('validates border radius, width, style, and box shadow', () => {
    assert.equal(isValidBorderRadius('12px'), true);
    assert.equal(isValidBorderRadius('8px 8px 0px 0px'), true);
    assert.equal(isValidBorderRadius('1px 2px 3px 4px 5px'), false);

    assert.equal(isValidBorderWidth('1px'), true);
    assert.equal(isValidBorderWidth('thin'), false);
    assert.equal(isValidBorderStyle('dashed'), true);
    assert.equal(isValidBorderStyle('wavy'), false);

    assert.equal(isValidBoxShadow(SHADOW_PRESETS.md), true);
    assert.equal(isValidBoxShadow('0 2px 4px rgba(0,0,0,0.1); color:red'), false);
  });

  await t.test('resolves shadow presets and sanitizes patches', () => {
    assert.equal(resolveShadowPreset('lg'), SHADOW_PRESETS.lg);
    const clean = sanitizeBorderAndShadowPatch({
      borderRadius: ' 16px ',
      borderWidth: '2px',
      borderStyle: 'dashed',
      borderColor: '#0f172a',
      boxShadow: 'md',
    });
    assert.deepEqual(clean, {
      borderRadius: '16px',
      borderWidth: '2px',
      borderStyle: 'dashed',
      borderColor: '#0f172a',
      boxShadow: SHADOW_PRESETS.md,
    });
  });
});
