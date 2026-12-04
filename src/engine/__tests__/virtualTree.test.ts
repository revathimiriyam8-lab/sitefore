import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteElement } from '../../types/siteforge.ts';

import {
  computeVirtualWindow,
  flattenVisibleTree,
} from '../virtualTree.ts';

const TREE: SiteElement[] = [
  {
    id: 'sec-1',
    type: 'section',
    tag: 'section',
    name: 'Section',
    attributes: {},
    styles: {},
    responsiveStyles: {},
    children: [
      {
        id: 'h-1',
        type: 'heading',
        tag: 'h1',
        name: 'Heading',
        attributes: {},
        styles: {},
        responsiveStyles: {},
        children: [],
      },
    ],
  },
];

test('virtualTree', async (t) => {
  await t.test('flattens tree respecting collapsed parent IDs', () => {
    const expanded = flattenVisibleTree(TREE);
    assert.equal(expanded.length, 2);
    assert.equal(expanded[1].depth, 1);

    const collapsed = flattenVisibleTree(TREE, new Set(['sec-1']));
    assert.equal(collapsed.length, 1);
  });

  await t.test('computes bounded virtual window indices and offsets', () => {
    const win = computeVirtualWindow(1000, 320, 400, 32, 2);
    assert.equal(win.startIndex, 8);
    assert.equal(win.endIndex, 25);
    assert.equal(win.offsetTop, 256);
    assert.equal(win.totalHeight, 32000);
  });
});
