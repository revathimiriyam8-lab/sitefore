import assert from 'node:assert/strict';
import test from 'node:test';

import type { WebsiteTemplate } from '../../types/siteforge.ts';

import {
  TEMPLATE_CATEGORIES,
  buildTemplateCatalogMetadata,
  normalizeTemplateCategory,
} from '../templateCatalog.ts';

const SAMPLE_TEMPLATE: WebsiteTemplate = {
  id: 'tpl-saas',
  name: 'CloudFlow SaaS',
  category: 'SaaS & Product',
  description: 'Launch faster with pre-built pricing tables, hero banners, and responsive layouts.',
  previewImage: '/preview.jpg',
  accentColor: '#2563eb',
  createProject: () => {
    throw new Error('Not needed in metadata test');
  },
};

test('templateCatalog', async (t) => {
  await t.test('normalizes template categories and exposes standard category list', () => {
    assert.ok(TEMPLATE_CATEGORIES.includes('All'));
    assert.equal(normalizeTemplateCategory('SaaS & Product'), 'SaaS');
    assert.equal(normalizeTemplateCategory('Creative Studio'), 'Agency');
    assert.equal(normalizeTemplateCategory('Unknown'), 'Business');
  });

  await t.test('builds deduplicated metadata with tags and setup estimate', () => {
    const meta = buildTemplateCatalogMetadata(SAMPLE_TEMPLATE);
    assert.equal(meta.id, 'tpl-saas');
    assert.equal(meta.category, 'SaaS');
    assert.equal(meta.difficulty, 'standard');
    assert.equal(meta.estimatedSetupMinutes, 12);
    assert.ok(meta.tags.includes('saas'));
    assert.ok(meta.tags.includes('cloudflow'));
  });
});
