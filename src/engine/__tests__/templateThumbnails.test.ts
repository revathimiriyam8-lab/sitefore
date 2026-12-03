import assert from 'node:assert/strict';
import test from 'node:test';

import type { WebsiteTemplate } from '../../types/siteforge.ts';

import {
  buildTemplateFallbackSvg,
  resolveTemplateThumbnailSrc,
} from '../templateThumbnails.ts';

test('templateThumbnails', async (t) => {
  await t.test('uses valid previewImage and falls back to safe SVG data URI when missing or unsafe', () => {
    const valid: WebsiteTemplate = {
      id: 't1',
      name: 'Studio',
      category: 'Agency',
      description: 'Test',
      previewImage: '/images/studio.jpg',
      accentColor: '#2563eb',
      createProject: () => {
        throw new Error('unused');
      },
    };
    assert.equal(resolveTemplateThumbnailSrc(valid), '/images/studio.jpg');

    const unsafe: WebsiteTemplate = {
      ...valid,
      previewImage: 'javascript:alert(1)',
    };
    const resolved = resolveTemplateThumbnailSrc(unsafe);
    assert.ok(resolved.startsWith('data:image/svg+xml;utf8,'));
  });

  await t.test('escapes unsafe characters in fallback SVG and sanitizes accent color', () => {
    const svg = buildTemplateFallbackSvg('<script>', 'javascript:evil()');
    assert.match(svg, /#2563eb/);
    assert.doesNotMatch(svg, /<script>/);
  });
});
