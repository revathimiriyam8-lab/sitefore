import assert from 'node:assert/strict';
import test from 'node:test';

import type { WebsiteTemplate } from '../../types/siteforge.ts';

import { filterTemplates } from '../templateSearch.ts';

const TEMPLATES: WebsiteTemplate[] = [
  {
    id: 't-1',
    name: 'Apex Agency',
    category: 'Agency & Studio',
    description: 'Creative studio showcase with case studies.',
    previewImage: '/a.jpg',
    accentColor: '#2563eb',
    createProject: () => {
      throw new Error('unused');
    },
  },
  {
    id: 't-2',
    name: 'Bistro Verde',
    category: 'Restaurant',
    description: 'Menu and reservations for modern dining.',
    previewImage: '/b.jpg',
    accentColor: '#16a34a',
    createProject: () => {
      throw new Error('unused');
    },
  },
];

test('templateSearch', async (t) => {
  await t.test('filters templates by category and query text with relevance ranking', () => {
    assert.equal(filterTemplates(TEMPLATES, { category: 'All' }).length, 2);
    assert.deepEqual(
      filterTemplates(TEMPLATES, { category: 'Restaurant' }).map((x) => x.id),
      ['t-2']
    );
    assert.deepEqual(
      filterTemplates(TEMPLATES, { query: 'studio' }).map((x) => x.id),
      ['t-1']
    );
    assert.deepEqual(
      filterTemplates(TEMPLATES, { query: 'nonexistent' }),
      []
    );
  });
});
