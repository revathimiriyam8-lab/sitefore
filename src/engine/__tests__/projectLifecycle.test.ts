import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import {
  duplicateProject,
  renameProjectSafely,
  resolveUniqueProjectSlug,
} from '../projectLifecycle.ts';

const SAMPLE_PROJECT: SiteProject = {
  slug: 'acme-site',
  name: 'Acme Site',
  description: 'Corp',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  theme: {
    id: 'default',
    name: 'Default',
    primary: '#2563eb',
    secondary: '#0f172a',
    accent: '#10b981',
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#0f172a',
    mutedText: '#64748b',
    border: '#e2e8f0',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    borderRadius: '10px',
  },
  breakpoints: { desktop: 1280, laptop: 1024, tablet: 768, mobile: 390 },
  assets: [],
  customComponents: [],
  pages: [],
};

test('projectLifecycle', async (t) => {
  await t.test('duplicates projects with unique collision-free slugs', () => {
    assert.equal(
      resolveUniqueProjectSlug('Acme Site', ['acme-site']),
      'acme-site-2'
    );
    const copy = duplicateProject(
      SAMPLE_PROJECT,
      ['acme-site', 'acme-site-copy'],
      '2026-02-01T00:00:00.000Z'
    );
    assert.equal(copy.name, 'Acme Site Copy');
    assert.equal(copy.slug, 'acme-site-copy-2');
    assert.equal(copy.createdAt, '2026-02-01T00:00:00.000Z');
  });

  await t.test('renames projects safely and rejects blank names', () => {
    const renamed = renameProjectSafely(
      SAMPLE_PROJECT,
      'Nova Studio',
      ['acme-site'],
      '2026-02-02T00:00:00.000Z'
    );
    assert.equal(renamed.name, 'Nova Studio');
    assert.equal(renamed.slug, 'nova-studio');
    assert.throws(() => renameProjectSafely(SAMPLE_PROJECT, '   ', []));
  });
});
