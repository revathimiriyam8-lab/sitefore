import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isSafeAttributeName,
  sanitizeElementAttributes,
  sanitizeUrlStrict,
} from '../attributeSanitizer.ts';

test('attributeSanitizer', async (t) => {
  await t.test('blocks obfuscated javascript/data/file URLs and allows safe links', () => {
    assert.equal(sanitizeUrlStrict('https://siteforge.dev'), 'https://siteforge.dev');
    assert.equal(sanitizeUrlStrict('#page:about'), '#page:about');
    assert.equal(sanitizeUrlStrict('mailto:hello@siteforge.dev'), 'mailto:hello@siteforge.dev');
    assert.equal(sanitizeUrlStrict('  java\nscript:alert(1)'), '#');
    assert.equal(sanitizeUrlStrict('data:text/html,<script>alert(1)</script>'), '#');
    assert.equal(
      sanitizeUrlStrict('data:image/png;base64,iVBORw0KGgo='),
      'data:image/png;base64,iVBORw0KGgo='
    );
  });

  await t.test('strips event-handler attributes and sanitizes href/src values', () => {
    assert.equal(isSafeAttributeName('aria-label'), true);
    assert.equal(isSafeAttributeName('onclick'), false);
    assert.equal(isSafeAttributeName('onLoad'), false);

    const clean = sanitizeElementAttributes({
      'aria-label': 'Open docs',
      onclick: 'alert(1)',
      href: 'javascript:alert(1)',
      src: '/images/hero.png',
    });
    assert.deepEqual(clean, {
      'aria-label': 'Open docs',
      href: '#',
      src: '/images/hero.png',
    });
  });
});
