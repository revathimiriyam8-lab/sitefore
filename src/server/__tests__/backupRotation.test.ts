import assert from 'node:assert/strict';
import test from 'node:test';

import type { ProjectBackup } from '../../types/siteforge.ts';

import {
  formatBackupFilename,
  planBackupRotation,
} from '../backupRotation.ts';

test('backupRotation', async (t) => {
  await t.test('keeps newest backups up to limit and marks older ones for pruning', () => {
    const backups: ProjectBackup[] = [
      { filename: 'b1.json', createdAt: '2026-01-01T00:00:00.000Z', size: 100 },
      { filename: 'b3.json', createdAt: '2026-01-03T00:00:00.000Z', size: 100 },
      { filename: 'b2.json', createdAt: '2026-01-02T00:00:00.000Z', size: 100 },
    ];
    const plan = planBackupRotation(backups, 2);
    assert.deepEqual(
      plan.keep.map((b) => b.filename),
      ['b3.json', 'b2.json']
    );
    assert.deepEqual(
      plan.prune.map((b) => b.filename),
      ['b1.json']
    );
  });

  await t.test('formats safe backup filenames and rejects invalid slugs', () => {
    const name = formatBackupFilename(
      'acme-site',
      new Date('2026-01-05T12:30:00.000Z')
    );
    assert.equal(name, 'acme-site-2026-01-05T12-30-00-000Z.json');
    assert.throws(() => formatBackupFilename('../evil'));
  });
});
