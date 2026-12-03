import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  batchDeleteElements,
  batchSetLocked,
  batchSetVisibility,
  batchUpdateStyles,
  selectRangeInTree,
  toggleSelectionId,
} from '../multiSelect.ts';
import { findElementById } from '../treeOps.ts';
import type { SiteElement } from '../../types/siteforge.ts';

function makeNode(id: string, children: SiteElement[] = []): SiteElement {
  return {
    id,
    name: id,
    type: children.length > 0 ? 'container' : 'paragraph',
    tag: children.length > 0 ? 'div' : 'p',
    children,
    attributes: {},
    styles: {},
    responsiveStyles: {},
  };
}

describe('multiSelect', () => {
  it('toggles single/multi selection and selects ranges in tree order', () => {
    const tree = [makeNode('n1', [makeNode('n2'), makeNode('n3')]), makeNode('n4')];

    assert.deepEqual(toggleSelectionId(['n1'], 'n2', false), ['n2']);
    assert.deepEqual(toggleSelectionId(['n1'], 'n2', true), ['n1', 'n2']);
    assert.deepEqual(toggleSelectionId(['n1', 'n2'], 'n1', true), ['n2']);

    assert.deepEqual(selectRangeInTree(tree, 'n2', 'n4'), ['n2', 'n3', 'n4']);
    assert.deepEqual(selectRangeInTree(tree, 'missing', 'n3'), ['n3']);
    assert.deepEqual(selectRangeInTree(tree, 'missing', 'also-missing'), []);
  });

  it('applies batch style, visibility, lock, and delete operations immutably', () => {
    const tree = [makeNode('a'), makeNode('b'), makeNode('c')];

    const styled = batchUpdateStyles(tree, ['a', 'b'], { color: '#111111' }, 'desktop');
    const respStyled = batchUpdateStyles(styled, ['b'], { fontSize: '14px' }, 'mobile');
    assert.equal(findElementById(respStyled, 'a')?.styles.color, '#111111');
    assert.equal(findElementById(respStyled, 'b')?.responsiveStyles.mobile?.fontSize, '14px');

    const hidden = batchSetVisibility(respStyled, ['a'], true);
    assert.equal(findElementById(hidden, 'a')?.hidden, true);

    const locked = batchSetLocked(hidden, ['b'], true);
    const afterDelete = batchDeleteElements(locked, ['a', 'b', 'missing'], true);
    assert.equal(findElementById(afterDelete, 'a'), null);
    assert.ok(findElementById(afterDelete, 'b'));
  });
});
