import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_COMMAND_PALETTE_ITEMS,
  filterCommandPaletteItems,
} from '../commandPalette.ts';

test('commandPalette', async (t) => {
  await t.test('returns all items when query is empty and ranks matches by relevance', () => {
    assert.equal(
      filterCommandPaletteItems(DEFAULT_COMMAND_PALETTE_ITEMS, '').length,
      DEFAULT_COMMAND_PALETTE_ITEMS.length
    );

    const exportResults = filterCommandPaletteItems(
      DEFAULT_COMMAND_PALETTE_ITEMS,
      'zip'
    );
    assert.equal(exportResults[0]?.id, 'export-zip');

    const saveResults = filterCommandPaletteItems(
      DEFAULT_COMMAND_PALETTE_ITEMS,
      'save'
    );
    assert.equal(saveResults[0]?.id, 'save-project');
  });
});
