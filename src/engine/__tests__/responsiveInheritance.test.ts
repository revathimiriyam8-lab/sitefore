import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteElement } from '../../types/siteforge.ts';

import {
  getOverriddenStyleKeys,
  getStylePropertyOrigins,
} from '../responsiveInheritance.ts';

const SAMPLE_ELEMENT: SiteElement = {
  id: 'el-1',
  type: 'heading',
  tag: 'h1',
  name: 'Heading',
  attributes: {},
  styles: { fontSize: '36px', color: '#0f172a' },
  responsiveStyles: {
    tablet: { fontSize: '28px' },
    mobile: { fontSize: '22px', textAlign: 'center' },
  },
  children: [],
};

test('responsiveInheritance', async (t) => {
  await t.test('identifies inherited vs overridden origins across breakpoints', () => {
    const mobileOrigins = getStylePropertyOrigins(SAMPLE_ELEMENT, 'mobile');
    const byKey = new Map(mobileOrigins.map((o) => [o.key, o]));

    assert.equal(byKey.get('fontSize')?.origin, 'mobile');
    assert.equal(byKey.get('fontSize')?.isOverridden, true);
    assert.equal(byKey.get('color')?.origin, 'base');
    assert.equal(byKey.get('color')?.isOverridden, false);
    assert.equal(byKey.get('textAlign')?.origin, 'mobile');
  });

  await t.test('lists overridden keys for tablet and mobile only', () => {
    assert.deepEqual(getOverriddenStyleKeys(SAMPLE_ELEMENT, 'desktop'), []);
    assert.deepEqual(getOverriddenStyleKeys(SAMPLE_ELEMENT, 'tablet'), ['fontSize']);
    assert.deepEqual(getOverriddenStyleKeys(SAMPLE_ELEMENT, 'mobile'), [
      'fontSize',
      'textAlign',
    ]);
  });
});
