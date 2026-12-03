import assert from 'node:assert/strict';
import test from 'node:test';

import type { SiteProject } from '../../types/siteforge.ts';

import {
  createProjectArchive,
  restoreProjectArchive,
} from '../projectArchive.ts';

const SAMPLE_PROJECT: SiteProject = {
  slug: 'archive-site',
  name: 'Archive Site',
  description: 'Test',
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
  pages: [
    {
      id: 'p-1',
      name: 'Home',
      slug: 'index',
      title: 'Home',
      description: 'Home',
      elements: [],
    },
  ],
};

test('projectArchive', async (t) => {
  await t.test('creates checksummed archive and restores valid project', () => {
    const raw = createProjectArchive(SAMPLE_PROJECT, '2026-01-05T00:00:00.000Z');
    const restored = restoreProjectArchive(raw);
    assert.equal(restored.ok, true);
    assert.equal(restored.project?.slug, 'archive-site');
  });

  await t.test('rejects tampered archives with checksum mismatch', () => {
    const raw = createProjectArchive(SAMPLE_PROJECT);
    const tampered = raw.replace('Archive Site', 'Tampered Site');
    const restored = restoreProjectArchive(tampered);
    assert.equal(restored.ok, false);
    assert.match(restored.error ?? '', /checksum/i);
  });
});
