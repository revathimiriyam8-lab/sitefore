import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { COMPONENT_LIBRARY } from '../../data/components.ts';
import {
  buildComponentGalleryDocs,
  groupComponentDocsByCategory,
} from '../componentDocs.ts';

describe('componentDocs', () => {
  it('generates documentation entries for every component in the registry', () => {
    const docs = buildComponentGalleryDocs();
    assert.equal(docs.length, COMPONENT_LIBRARY.length);

    const grouped = groupComponentDocsByCategory(docs);
    assert.ok(grouped.Layout && grouped.Layout.length >= 3);
    assert.ok(grouped.Forms && grouped.Forms.length >= 2);
  });

  it('handles empty doc lists cleanly', () => {
    assert.deepEqual(groupComponentDocsByCategory([]), {});
  });
});
