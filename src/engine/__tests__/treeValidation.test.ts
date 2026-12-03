import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WEBSITE_TEMPLATES } from '../../data/templates.ts';
import {
  MAX_TREE_DEPTH,
  validateElementTree,
  validateProjectSchema,
} from '../treeValidation.ts';
import type { SiteElement } from '../../types/siteforge.ts';

function validNode(id = 'el-1'): SiteElement {
  return {
    id,
    name: 'Hero Heading',
    type: 'heading',
    tag: 'h1',
    content: 'Welcome',
    children: [],
    attributes: {},
    styles: {},
    responsiveStyles: {},
  };
}

describe('treeValidation', () => {
  it('validates all built-in website templates and valid element trees', () => {
    for (const tpl of WEBSITE_TEMPLATES) {
      const project = tpl.createProject(`Test ${tpl.name}`, `test-${tpl.id}`);
      const result = validateProjectSchema(project);
      assert.equal(result.valid, true, `Template "${tpl.id}" failed: ${JSON.stringify(result.issues)}`);
    }

    const treeResult = validateElementTree([validNode()]);
    assert.equal(treeResult.valid, true);
    assert.equal(treeResult.issues.length, 0);
  });

  it('accepts an empty element tree and rejects non-array trees', () => {
    assert.equal(validateElementTree([]).valid, true);
    assert.equal(validateElementTree(null).valid, false);
    assert.equal(validateElementTree({}).valid, false);
  });

  it('rejects malformed nodes, duplicate IDs, and unsafe URLs', () => {
    const duplicate = [validNode('dup-1'), validNode('dup-1')];
    const dupResult = validateElementTree(duplicate);
    assert.equal(dupResult.valid, false);
    assert.ok(dupResult.issues.some((i) => i.message.includes('Duplicate element id')));

    const unsafe = [
      {
        ...validNode('link-1'),
        type: 'link',
        tag: 'a',
        attributes: { href: 'javascript:alert(1)' },
      },
    ];
    const unsafeResult = validateElementTree(unsafe);
    assert.equal(unsafeResult.valid, false);
    assert.ok(unsafeResult.issues.some((i) => i.message.includes('Unsafe URL scheme')));

    const badType = [{ ...validNode('bad-1'), type: 'unknown-widget' }];
    assert.equal(validateElementTree(badType).valid, false);
  });

  it('guards against excessive tree depth without throwing', () => {
    let current: SiteElement = validNode('leaf');
    for (let i = 0; i <= MAX_TREE_DEPTH + 1; i++) {
      current = {
        id: `wrap-${i}`,
        name: 'Container',
        type: 'container',
        tag: 'div',
        children: [current],
        attributes: {},
        styles: {},
        responsiveStyles: {},
      };
    }

    const result = validateElementTree([current]);
    assert.equal(result.valid, false);
    assert.ok(result.issues.some((i) => i.message.includes('maximum nesting depth')));
  });
});
