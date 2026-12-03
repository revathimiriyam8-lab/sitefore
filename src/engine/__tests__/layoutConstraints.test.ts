import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sanitizeLayoutStylePatch, validateContainerNesting } from '../layoutConstraints.ts';

describe('layoutConstraints', () => {
  it('validates allowed and disallowed container nesting combinations', () => {
    assert.equal(validateContainerNesting('section', 'heading').allowed, true);
    assert.equal(validateContainerNesting('form', 'form-field').allowed, true);
    assert.equal(validateContainerNesting('heading', 'paragraph').allowed, false);
    assert.equal(validateContainerNesting('form', 'form').allowed, false);
    assert.equal(validateContainerNesting('card', 'navbar').allowed, false);
  });

  it('clamps negative pixel layout properties while preserving valid values', () => {
    const cleaned = sanitizeLayoutStylePatch({
      gap: '-12px',
      padding: '-4px',
      width: '320px',
      margin: '-8px',
      color: '#111111',
    });

    assert.equal(cleaned.gap, '0px');
    assert.equal(cleaned.padding, '0px');
    assert.equal(cleaned.width, '320px');
    assert.equal(cleaned.margin, '-8px');
    assert.equal(cleaned.color, '#111111');
  });
});
