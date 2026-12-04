import assert from 'node:assert/strict';
import test from 'node:test';

import {
  SAMPLE_GALLERY_ITEMS,
  instantiateSampleProject,
} from '../sampleGallery.ts';
import { validateProjectSchema } from '../treeValidation.ts';

test('sampleGallery', async (t) => {
  await t.test('instantiates schema-valid sample projects with collision-free slugs', () => {
    assert.ok(SAMPLE_GALLERY_ITEMS.length >= 3);
    const project = instantiateSampleProject(
      'sample-saas',
      ['cloudpulse-saas'],
      '2026-01-01T00:00:00.000Z'
    );
    assert.ok(project);
    assert.equal(project.slug, 'cloudpulse-saas-2');
    assert.equal(validateProjectSchema(project).valid, true);
    assert.equal(instantiateSampleProject('unknown', []), null);
  });
});
