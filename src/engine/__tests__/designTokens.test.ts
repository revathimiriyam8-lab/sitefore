import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { THEME_PRESETS } from '../../data/components.ts';
import {
  isSafeColorToken,
  mergeThemeTokens,
  themeToCssVariables,
} from '../designTokens.ts';

describe('designTokens', () => {
  it('converts ThemeTokens into CSS custom properties and merges safe overrides', () => {
    const base = THEME_PRESETS[0];
    const vars = themeToCssVariables(base);
    assert.equal(vars['--sf-primary'], base.primary);
    assert.equal(vars['--sf-radius'], base.borderRadius);

    const updated = mergeThemeTokens(base, {
      primary: '#4C1D95',
      borderRadius: '14px',
      name: 'Custom Violet',
    });
    assert.equal(updated.primary, '#4C1D95');
    assert.equal(updated.borderRadius, '14px');
    assert.equal(updated.name, 'Custom Violet');
  });

  it('rejects unsafe color tokens and CSS injection attempts', () => {
    assert.equal(isSafeColorToken('#6D28D9'), true);
    assert.equal(isSafeColorToken('rgba(10, 20, 30, 0.5)'), true);
    assert.equal(isSafeColorToken('#111;background:url(evil)'), false);
    assert.equal(isSafeColorToken(''), false);

    assert.throws(
      () => mergeThemeTokens(THEME_PRESETS[0], { primary: 'red;position:fixed' }),
      /Invalid color token/
    );
  });
});
