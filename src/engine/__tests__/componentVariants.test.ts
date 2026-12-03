import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { applyComponentVariant } from '../componentVariants.ts';
import type { SiteElement } from '../../types/siteforge.ts';

function makeCard(locked = false): SiteElement {
  return {
    id: 'crd-1',
    name: 'Card',
    type: 'card',
    tag: 'article',
    locked,
    children: [],
    attributes: {},
    styles: { padding: '20px' },
    responsiveStyles: {},
  };
}

describe('componentVariants', () => {
  it('applies variant style presets immutably while preserving element ID', () => {
    const card = makeCard();
    const elevated = applyComponentVariant(card, 'elevated');

    assert.equal(elevated.id, 'crd-1');
    assert.equal(elevated.styles.padding, '20px');
    assert.ok(elevated.styles.boxShadow);
    assert.equal(elevated.settings?.variant, 'elevated');
    assert.equal(card.settings?.variant, undefined);
  });

  it('does not modify locked elements', () => {
    const locked = makeCard(true);
    assert.equal(applyComponentVariant(locked, 'accent'), locked);
  });
});
