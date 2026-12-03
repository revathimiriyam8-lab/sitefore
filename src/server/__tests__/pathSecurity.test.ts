import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  getProjectPaths,
  resolveConfined,
  slugify,
  validateFilename,
  validateSlug,
} from '../pathSecurity.ts';

describe('pathSecurity', () => {
  it('validates normal slugs, filenames, and confined project paths', () => {
    const base = path.resolve('SiteForgeProjects');
    assert.equal(validateSlug('clara-vance-studio'), 'clara-vance-studio');
    assert.equal(validateFilename('hero_01.png'), 'hero_01.png');

    const paths = getProjectPaths(base, 'auralis-one');
    assert.equal(paths.jsonFile, path.join(base, 'auralis-one', 'project.json'));
    assert.equal(paths.assetsDir, path.join(base, 'auralis-one', 'assets'));
  });

  it('slugifies empty and Windows reserved names safely', () => {
    assert.ok(slugify('').startsWith('project-'));
    assert.ok(slugify('CON').startsWith('project-'));
    assert.equal(slugify('  My Portfolio 2026! '), 'my-portfolio-2026');
  });

  it('rejects traversal, null bytes, drive prefixes, dotfiles, and reserved device names', () => {
    const base = path.resolve('SiteForgeProjects');

    assert.throws(() => validateSlug(''), /Invalid project identifier/);
    assert.throws(() => validateSlug('../etc'), /Invalid project identifier/);
    assert.throws(() => validateSlug('nul'), /Invalid project identifier/);

    assert.throws(() => validateFilename('.env'), /Invalid filename/);
    assert.throws(() => validateFilename('a..b.png'), /Invalid filename/);
    assert.throws(() => validateFilename('CON.json'), /Invalid filename/);
    assert.throws(() => validateFilename('bad\0.png'), /Invalid filename/);

    assert.throws(() => resolveConfined(base), /At least one path segment/);
    assert.throws(() => resolveConfined(base, '..'), /Invalid file path/);
    assert.throws(() => resolveConfined(base, 'sub/file.json'), /Invalid file path/);
    assert.throws(() => resolveConfined(base, 'C:evil.json'), /Invalid file path/);
  });
});
