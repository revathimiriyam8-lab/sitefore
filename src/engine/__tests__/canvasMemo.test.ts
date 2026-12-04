import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteElement } from '../../types/siteforge.ts';

import {
  computeElementRenderKey,
  createMemoizedStyleResolver,
} from '../canvasMemo.ts';

const EL: SiteElement = {
  id: 'box-1',
  type: 'container',
  tag: 'div',
  name: 'Box',
  attributes: {},
  styles: { padding: '24px' },
  responsiveStyles: { mobile: { padding: '12px' } },
  children: [],
};

test('canvasMemo', async (t) => {
  await t.test('builds deterministic render keys reflecting selection and breakpoint', () => {
    const k1 = computeElementRenderKey(EL, 'desktop', false, false);
    const k2 = computeElementRenderKey(EL, 'desktop', true, false);
    assert.notEqual(k1, k2);
  });

  await t.test('memoizes resolved effective styles per element reference and breakpoint', () => {
    const resolve = createMemoizedStyleResolver();
    const first = resolve(EL, 'mobile');
    const second = resolve(EL, 'mobile');
    assert.equal(first, second);
    assert.equal(first.padding, '12px');

    const updated = { ...EL, styles: { padding: '32px' } };
    const third = resolve(updated, 'desktop');
    assert.equal(third.padding, '32px');
  });
});
