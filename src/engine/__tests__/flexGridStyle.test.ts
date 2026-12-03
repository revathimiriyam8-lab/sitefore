import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildEqualGridColumns,
  isValidGridTemplateColumns,
  sanitizeFlexGridPatch,
} from '../flexGridStyle.ts';

test('flexGridStyle', async (t) => {
  await t.test('builds equal grid templates and validates grid columns', () => {
    assert.equal(buildEqualGridColumns(3), 'repeat(3, minmax(0, 1fr))');
    assert.equal(buildEqualGridColumns(99), 'repeat(12, minmax(0, 1fr))');
    assert.equal(isValidGridTemplateColumns('repeat(4, minmax(0, 1fr))'), true);
    assert.equal(isValidGridTemplateColumns('1fr 2fr'), true);
    assert.equal(isValidGridTemplateColumns('invalid;'), false);
  });

  await t.test('sanitizes flex and grid properties', () => {
    const clean = sanitizeFlexGridPatch({
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    });
    assert.deepEqual(clean, {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    });

    assert.deepEqual(
      sanitizeFlexGridPatch({
        display: 'table',
        flexDirection: 'diagonal',
      }),
      {}
    );
  });
});
