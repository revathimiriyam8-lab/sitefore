import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeCanvasDropPosition,
  formatDropIndicatorLabel,
  resolveCanvasDropHint,
  resolveNextSelectionAfterDelete,
  resolveParentSelection,
} from '../canvasInteraction.ts';
import type { SiteElement } from '../../types/siteforge.ts';

function node(id: string, type: SiteElement['type'], children: SiteElement[] = []): SiteElement {
  return {
    id,
    name: id,
    type,
    tag: 'div',
    children,
    attributes: {},
    styles: {},
    responsiveStyles: {},
  };
}

describe('canvasInteraction', () => {
  it('computes before, inside, and after drop positions based on element type and ratio', () => {
    assert.equal(computeCanvasDropPosition(0.1, 'section'), 'before');
    assert.equal(computeCanvasDropPosition(0.5, 'section'), 'inside');
    assert.equal(computeCanvasDropPosition(0.9, 'section'), 'after');
    assert.equal(computeCanvasDropPosition(0.5, 'heading'), 'after');
    assert.equal(computeCanvasDropPosition(0.49, 'heading'), 'before');
  });

  it('rejects invalid self-drops, descendant drops, and locked targets', () => {
    const child = node('child-1', 'paragraph');
    const parent = node('sec-1', 'section', [child]);
    const sibling = node('sec-2', 'section');
    const locked = { ...node('sec-locked', 'section'), locked: true };
    const tree = [parent, sibling, locked];

    assert.equal(resolveCanvasDropHint(tree, 'sec-1', parent, 0.5), null);
    assert.equal(resolveCanvasDropHint(tree, 'sec-1', child, 0.5), null);
    assert.equal(resolveCanvasDropHint(tree, 'sec-1', locked, 0.5), null);

    const hint = resolveCanvasDropHint(tree, 'sec-1', sibling, 0.5);
    assert.deepEqual(hint, { targetId: 'sec-2', position: 'inside' });
    assert.equal(formatDropIndicatorLabel('inside', 'Hero'), 'Drop inside Hero');
  });

  it('resolves parent selection and next sibling/parent selection after delete', () => {
    const c1 = node('c1', 'paragraph');
    const c2 = node('c2', 'paragraph');
    const parent = node('sec-1', 'section', [c1, c2]);
    const tree = [parent];

    assert.equal(resolveParentSelection(tree, 'c1'), 'sec-1');
    assert.equal(resolveParentSelection(tree, 'sec-1'), null);

    assert.equal(resolveNextSelectionAfterDelete(tree, 'c1', 'c1'), 'c2');
    assert.equal(resolveNextSelectionAfterDelete(tree, 'c2', 'c2'), 'c1');
    assert.equal(resolveNextSelectionAfterDelete([node('sec-only', 'section', [c1])], 'c1', 'c1'), 'sec-only');
    assert.equal(resolveNextSelectionAfterDelete(tree, 'sec-1', 'c1'), null);
  });
});
