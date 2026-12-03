import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WEBSITE_TEMPLATES } from '../../data/templates.ts';
import { CURRENT_SCHEMA_VERSION, migrateProject } from '../migrations.ts';

describe('migrations', () => {
  it('migrates legacy unversioned projects to CURRENT_SCHEMA_VERSION while preserving IDs', () => {
    const base = WEBSITE_TEMPLATES[0].createProject('Legacy Site', 'legacy-site');
    const legacy = {
      ...base,
      schemaVersion: undefined,
      assets: undefined,
      customComponents: undefined,
      breakpoints: undefined,
    };

    const migrated = migrateProject(legacy);
    assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION);
    assert.deepEqual(migrated.assets, []);
    assert.deepEqual(migrated.customComponents, []);
    assert.equal(migrated.breakpoints.desktop, 1280);
    assert.equal(migrated.pages[0].id, base.pages[0].id);
    assert.equal(migrated.pages[0].elements[0].id, base.pages[0].elements[0].id);
  });

  it('is idempotent on current-version projects and rejects unsupported or malformed input', () => {
    const project = WEBSITE_TEMPLATES[1].createProject('Current Site', 'current-site');
    const first = migrateProject(project);
    const second = migrateProject(first);
    assert.deepEqual(second, first);

    assert.throws(() => migrateProject(null), /Project payload must be an object/);
    assert.throws(
      () => migrateProject({ ...first, schemaVersion: 99 }),
      /Unsupported project schemaVersion/
    );
  });
});
