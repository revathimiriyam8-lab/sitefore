import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  canAcceptChildren,
  cloneElementWithNewIds,
  collectElementImages,
  countTreeElements,
  deleteElementById,
  duplicateElementById,
  findElementById,
  findParentAndIndex,
  insertElementAt,
  isDescendant,
  moveElement,
  reorderElementSibling,
  resolveEffectiveStyle,
  updateElementById,
  wrapElementInContainer,
} from '../treeOps.ts';
import type { SiteElement } from '../../types/siteforge.ts';

function makeElement(overrides: Partial<SiteElement> & Pick<SiteElement, 'id' | 'type'>): SiteElement {
  return {
    name: overrides.name ?? overrides.id,
    tag: overrides.tag ?? 'div',
    children: [],
    attributes: {},
    styles: {},
    responsiveStyles: {},
    ...overrides,
  };
}

describe('treeOps', () => {
  it('finds elements, parents, and counts nested nodes', () => {
    const child = makeElement({ id: 'child-1', type: 'heading', tag: 'h1', content: 'Hello' });
    const root = makeElement({ id: 'sec-1', type: 'section', tag: 'section', children: [child] });
    const tree = [root];

    assert.equal(findElementById(tree, 'child-1')?.content, 'Hello');
    assert.equal(findElementById(tree, 'missing'), null);
    assert.equal(findParentAndIndex(tree, 'child-1')?.parent?.id, 'sec-1');
    assert.equal(findParentAndIndex(tree, 'sec-1')?.parent, null);
    assert.equal(countTreeElements(tree), 2);
    assert.equal(countTreeElements([]), 0);
  });

  it('inserts, updates, and deletes elements immutably', () => {
    const originalHeading = makeElement({ id: 'h-1', type: 'heading', tag: 'h2', content: 'Old' });
    const section = makeElement({ id: 'sec-1', type: 'section', children: [originalHeading] });
    const tree = [section];

    const updated = updateElementById(tree, 'h-1', (el) => ({ ...el, content: 'New' }));
    assert.equal(findElementById(updated, 'h-1')?.content, 'New');
    assert.equal(findElementById(tree, 'h-1')?.content, 'Old');

    const button = makeElement({ id: 'btn-1', type: 'button', tag: 'button', content: 'Click' });
    const withButton = insertElementAt(updated, 'sec-1', 'inside', button);
    assert.equal(findElementById(withButton, 'sec-1')?.children.length, 2);

    const afterDelete = deleteElementById(withButton, 'h-1');
    assert.equal(findElementById(afterDelete, 'h-1'), null);
    assert.equal(findElementById(afterDelete, 'btn-1')?.id, 'btn-1');
  });

  it('prevents moving a parent into its own descendant and handles missing nodes safely', () => {
    const leaf = makeElement({ id: 'leaf-1', type: 'paragraph', tag: 'p' });
    const inner = makeElement({ id: 'inner-1', type: 'container', children: [leaf] });
    const outer = makeElement({ id: 'outer-1', type: 'section', children: [inner] });
    const tree = [outer];

    assert.equal(isDescendant(outer, 'leaf-1'), true);
    assert.equal(isDescendant(inner, 'outer-1'), false);

    const invalidMove = moveElement(tree, 'outer-1', 'leaf-1', 'inside');
    assert.equal(invalidMove, tree);

    const missingMove = moveElement(tree, 'nonexistent', 'outer-1', 'after');
    assert.equal(missingMove, tree);

    assert.equal(canAcceptChildren('section'), true);
    assert.equal(canAcceptChildren('heading'), false);
  });

  it('clones and duplicates elements with fresh IDs while preserving original', () => {
    const nav = makeElement({
      id: 'nav-1',
      type: 'navbar',
      navItems: [{ id: 'item-1', label: 'Home', href: '/' }],
    });
    const cloned = cloneElementWithNewIds(nav);
    assert.notEqual(cloned.id, nav.id);
    assert.notEqual(cloned.navItems?.[0].id, 'item-1');

    const { tree: dupTree, duplicatedId } = duplicateElementById([nav], 'nav-1');
    assert.ok(duplicatedId);
    assert.equal(dupTree.length, 2);
    assert.equal(dupTree[1].name, 'nav-1 Copy');
  });

  it('reorders siblings, wraps elements, resolves breakpoints, and collects images', () => {
    const a = makeElement({
      id: 'a',
      type: 'image',
      attributes: { src: '/assets/a.png' },
      styles: { fontSize: '18px', color: '#111111' },
      responsiveStyles: {
        tablet: { fontSize: '16px' },
        mobile: { fontSize: '14px' },
      },
    });
    const b = makeElement({ id: 'b', type: 'paragraph' });
    const reordered = reorderElementSibling([a, b], 'b', 'up');
    assert.deepEqual(
      reordered.map((n) => n.id),
      ['b', 'a']
    );

    const { tree: wrapped, wrapperId } = wrapElementInContainer(reordered, 'b');
    assert.ok(wrapperId);
    assert.equal(findElementById(wrapped, wrapperId)?.children[0].id, 'b');

    assert.equal(resolveEffectiveStyle(a, 'desktop').fontSize, '18px');
    assert.equal(resolveEffectiveStyle(a, 'mobile').fontSize, '14px');
    assert.equal(resolveEffectiveStyle(a, 'mobile').color, '#111111');

    assert.deepEqual(collectElementImages(wrapped), ['/assets/a.png']);
  });
});
