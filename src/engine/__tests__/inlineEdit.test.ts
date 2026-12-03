import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canInlineEditElement, sanitizeInlineText } from '../inlineEdit.ts';

describe('inlineEdit', () => {
  it('checks inline edit eligibility based on type, lock, and leaf status', () => {
    assert.equal(canInlineEditElement({ type: 'heading', locked: false, children: [] }), true);
    assert.equal(canInlineEditElement({ type: 'button', locked: true, children: [] }), false);
    assert.equal(
      canInlineEditElement({
        type: 'heading',
        locked: false,
        children: [
          {
            id: 'c',
            name: 'c',
            type: 'paragraph',
            tag: 'p',
            children: [],
            attributes: {},
            styles: {},
            responsiveStyles: {},
          },
        ],
      }),
      false
    );
    assert.equal(canInlineEditElement({ type: 'section', locked: false, children: [] }), false);
  });

  it('sanitizes control characters, whitespace, length, and empty fallback', () => {
    assert.equal(sanitizeInlineText('  Hello\u0000\n   World\t!  ', 'Fallback'), 'Hello World !');
    assert.equal(sanitizeInlineText('   ', 'Keep Existing'), 'Keep Existing');
    assert.equal(sanitizeInlineText('abcdef', 'Keep', 4), 'abcd');
  });
});
