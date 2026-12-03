import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  parseClipboardPayload,
  pasteElementsIntoTree,
  serializeElementsForClipboard,
} from '../clipboard.ts';
import type { SiteElement } from '../../types/siteforge.ts';

function makeParagraph(id: string, text: string): SiteElement {
  return {
    id,
    name: 'Paragraph',
    type: 'paragraph',
    tag: 'p',
    content: text,
    children: [],
    attributes: {},
    styles: {},
    responsiveStyles: {},
  };
}

describe('clipboard', () => {
  it('serializes, parses, and pastes component trees with fresh IDs', () => {
    const first = makeParagraph('p-1', 'First');
    const second = makeParagraph('p-2', 'Second');
    const serialized = serializeElementsForClipboard([first, second]);
    const parsed = parseClipboardPayload(serialized);

    assert.equal(parsed.length, 2);
    assert.notEqual(parsed[0].id, 'p-1');

    const baseTree = [first];
    const { tree: pastedTree, pastedIds } = pasteElementsIntoTree(baseTree, 'p-1', 'after', parsed);
    assert.equal(pastedTree.length, 3);
    assert.equal(pastedIds.length, 2);
    assert.equal(pastedTree[1].id, pastedIds[0]);
    assert.equal(pastedTree[2].id, pastedIds[1]);
    assert.notEqual(pastedIds[0], parsed[0].id);
  });

  it('rejects empty, malformed, and invalid-element clipboard payloads safely', () => {
    assert.deepEqual(parseClipboardPayload(''), []);
    assert.deepEqual(parseClipboardPayload('not-json'), []);
    assert.deepEqual(parseClipboardPayload(JSON.stringify({ format: 'other', elements: [] })), []);

    const malicious = JSON.stringify({
      format: 'siteforge/elements-v1',
      copiedAt: '2026-12-03T00:00:00Z',
      elements: [
        {
          ...makeParagraph('bad', 'x'),
          type: 'link',
          tag: 'a',
          attributes: { href: 'javascript:alert(1)' },
        },
      ],
    });
    assert.deepEqual(parseClipboardPayload(malicious), []);

    const unchanged = pasteElementsIntoTree([], null, 'after', []);
    assert.deepEqual(unchanged.pastedIds, []);
  });
});
