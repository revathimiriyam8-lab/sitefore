import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteElement } from '../../types/siteforge.ts';

import {
  parseStyleClipboard,
  resetElementStylesToDefault,
  serializeElementStyles,
} from '../styleClipboard.ts';

const SAMPLE_ELEMENT: SiteElement = {
  id: 'btn-1',
  type: 'button',
  tag: 'button',
  name: 'Primary Button',
  attributes: {},
  styles: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    padding: '12px 24px',
  },
  responsiveStyles: {
    mobile: { width: '100%' },
  },
  children: [],
};

test('styleClipboard', async (t) => {
  await t.test('serializes and parses valid style clipboard payloads', () => {
    const serialized = serializeElementStyles(SAMPLE_ELEMENT);
    const parsed = parseStyleClipboard(serialized);
    assert.deepEqual(parsed, {
      backgroundColor: '#2563eb',
      color: '#ffffff',
      padding: '12px 24px',
    });
    assert.equal(parseStyleClipboard('not-json'), null);
    assert.equal(parseStyleClipboard('{"format":"other"}'), null);
  });

  await t.test('resets element styles and clears responsive overrides', () => {
    const reset = resetElementStylesToDefault(SAMPLE_ELEMENT, {
      backgroundColor: '#0f172a',
    });
    assert.deepEqual(reset.styles, { backgroundColor: '#0f172a' });
    assert.deepEqual(reset.responsiveStyles, {});
  });
});
