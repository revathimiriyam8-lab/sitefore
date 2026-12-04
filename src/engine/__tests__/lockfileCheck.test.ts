import assert from 'node:assert/strict';
import test from 'node:test';

import { validateLockfileIntegrity } from '../../../scripts/check-lockfile.ts';

test('lockfileCheck', async (t) => {
  await t.test('passes valid lockfile v3 with matching version and https registries', () => {
    const pkg = JSON.stringify({
      version: '1.0.0',
      dependencies: { react: '^19.0.0' },
    });
    const lock = JSON.stringify({
      lockfileVersion: 3,
      version: '1.0.0',
      packages: {
        'node_modules/react': {
          resolved: 'https://registry.npmjs.org/react/-/react-19.0.0.tgz',
        },
      },
    });
    const res = validateLockfileIntegrity(pkg, lock);
    assert.equal(res.valid, true);
  });

  await t.test('rejects floating dependency ranges and insecure http resolved URLs', () => {
    const pkg = JSON.stringify({
      version: '1.0.0',
      dependencies: { bad: 'latest' },
    });
    const lock = JSON.stringify({
      lockfileVersion: 1,
      version: '0.9.0',
      packages: {
        'node_modules/bad': { resolved: 'http://registry.npmjs.org/bad.tgz' },
      },
    });
    const res = validateLockfileIntegrity(pkg, lock);
    assert.equal(res.valid, false);
    assert.equal(res.errors.length, 4);
  });
});
