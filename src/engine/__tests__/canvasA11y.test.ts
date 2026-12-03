import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getElementAriaLabel,
  getNextTreeNavigationId,
  getVisibleCanvasIds,
} from '../canvasA11y.ts';
import type { SiteElement } from '../../types/siteforge.ts';

function el(id: string, hidden = false, children: SiteElement[] = []): SiteElement {
  return {
    id,
    name: id,
    type: children.length > 0 ? 'section' : 'paragraph',
    tag: 'div',
    hidden,
    children,
    attributes: {},
    styles: {},
    responsiveStyles: {},
  };
}

describe('canvasA11y', () => {
  it('skips hidden elements and navigates visible canvas elements cyclically', () => {
    const tree = [el('a', false, [el('b'), el('hidden-c', true)]), el('d')];
    assert.deepEqual(getVisibleCanvasIds(tree), ['a', 'b', 'd']);

    assert.equal(getNextTreeNavigationId(tree, null, 'next'), 'a');
    assert.equal(getNextTreeNavigationId(tree, 'a', 'next'), 'b');
    assert.equal(getNextTreeNavigationId(tree, 'd', 'next'), 'a');
    assert.equal(getNextTreeNavigationId(tree, 'a', 'prev'), 'd');
    assert.equal(getNextTreeNavigationId(tree, 'b', 'first'), 'a');
    assert.equal(getNextTreeNavigationId(tree, 'a', 'last'), 'd');
    assert.equal(getNextTreeNavigationId([], null, 'next'), null);
  });

  it('builds descriptive aria labels including lock state', () => {
    assert.equal(
      getElementAriaLabel({ name: 'Hero Title', type: 'heading', locked: false }),
      'Hero Title, heading'
    );
    assert.equal(
      getElementAriaLabel({ name: 'Footer', type: 'footer', locked: true }),
      'Footer, footer (locked)'
    );
  });
});
