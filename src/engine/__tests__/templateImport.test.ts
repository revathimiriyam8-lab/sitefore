import assert from 'node:assert/strict';
import test from 'node:test';

import { validateAndImportProjectJson } from '../templateImport.ts';

test('templateImport', async (t) => {
  await t.test('rejects malformed JSON and missing required project fields', () => {
    const badJson = validateAndImportProjectJson('{bad');
    assert.equal(badJson.ok, false);

    const missingFields = validateAndImportProjectJson('{"name":""}');
    assert.equal(missingFields.ok, false);
    assert.ok(missingFields.errors.length >= 2);
  });

  await t.test('imports and migrates valid project JSON payloads', () => {
    const validPayload = JSON.stringify({
      slug: 'imported-site',
      name: 'Imported Site',
      description: 'Imported',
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
          elements: [
            {
              id: 'h-1',
              type: 'heading',
              tag: 'h1',
              name: 'Title',
              content: 'Welcome',
              attributes: {},
              styles: {},
              responsiveStyles: {},
              children: [],
            },
          ],
        },
      ],
    });

    const result = validateAndImportProjectJson(validPayload);
    assert.equal(result.ok, true);
    assert.equal(result.project?.slug, 'imported-site');
  });
});
