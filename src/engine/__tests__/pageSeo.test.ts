import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildSeoMetaTags,
  normalizePageSeo,
  updatePageSeoMetadata,
  validateSeoUrl,
} from '../pageSeo.ts';
import type { SitePage } from '../../types/siteforge.ts';

function makePage(): SitePage {
  return {
    id: 'pg-1',
    name: 'Home',
    slug: 'index',
    title: 'Home — Studio',
    description: 'Creative studio website',
    elements: [],
  };
}

describe('pageSeo', () => {
  it('updates page SEO metadata cleanly and generates escaped meta tags', () => {
    const updated = updatePageSeoMetadata(makePage(), {
      title: 'Clara "Studio" Home',
      seo: {
        canonicalUrl: 'https://example.com/',
        ogTitle: 'Clara Studio',
        ogImage: '/assets/hero.png',
        noIndex: true,
      },
    });

    const tags = buildSeoMetaTags(updated);
    assert.ok(tags.some((t) => t.includes('rel="canonical"') && t.includes('https://example.com/')));
    assert.ok(tags.some((t) => t.includes('property="og:title"') && t.includes('Clara Studio')));
    assert.ok(tags.some((t) => t.includes('name="robots"') && t.includes('noindex')));
  });

  it('handles empty SEO fields and rejects unsafe URL schemes', () => {
    assert.deepEqual(normalizePageSeo(undefined), {});
    assert.equal(validateSeoUrl(''), '');
    assert.throws(() => validateSeoUrl('javascript:alert(1)'), /Unsupported URL scheme/);
    assert.throws(() => validateSeoUrl('ftp://example.com/file'), /http\(s\)/);
  });
});
