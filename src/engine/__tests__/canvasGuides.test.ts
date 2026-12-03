import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeAlignmentGuides, snapToGridPx } from '../canvasGuides.ts';

describe('canvasGuides', () => {
  it('snaps dimensions to grid increments when enabled and rounds when disabled', () => {
    assert.equal(snapToGridPx(123, 8, true), 120);
    assert.equal(snapToGridPx(125, 8, true), 128);
    assert.equal(snapToGridPx(123.4, 8, false), 123);
    assert.equal(snapToGridPx(Number.NaN, 8, true), 0);
  });

  it('computes edge and center alignment guides within tolerance', () => {
    const active = { left: 103, top: 48, width: 100, height: 40 };
    const peers = [{ left: 100, top: 50, width: 100, height: 40 }];

    const result = computeAlignmentGuides(active, peers, 6);
    assert.equal(result.snappedLeft, 100);
    assert.equal(result.snappedTop, 50);
    assert.equal(result.guides.length, 2);

    const noPeers = computeAlignmentGuides(active, []);
    assert.deepEqual(noPeers.guides, []);
    assert.equal(noPeers.snappedLeft, 103);
  });
});
