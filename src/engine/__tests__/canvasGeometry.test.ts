import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeResizedDimensions } from '../canvasGeometry.ts';

describe('canvasGeometry', () => {
  it('computes width, height, and both-axis resize patches with clamping', () => {
    const wOnly = computeResizedDimensions(200, 100, 45, 90, { axis: 'width' });
    assert.deepEqual(wOnly.stylePatch, { width: '245px' });

    const hOnly = computeResizedDimensions(200, 100, 45, 50, { axis: 'height' });
    assert.deepEqual(hOnly.stylePatch, { height: '150px' });

    const clamped = computeResizedDimensions(100, 60, -200, -200, { axis: 'both' });
    assert.deepEqual(clamped.stylePatch, { width: '80px', height: '40px' });
  });

  it('preserves aspect ratio when requested and handles invalid inputs safely', () => {
    const aspect = computeResizedDimensions(200, 100, 100, 10, {
      axis: 'both',
      preserveAspect: true,
    });
    assert.equal(aspect.width, 300);
    assert.equal(aspect.height, 150);

    const safeFallback = computeResizedDimensions(Number.NaN, -5, Number.NaN, 0, {
      axis: 'both',
      snapGrid: true,
    });
    assert.equal(safeFallback.width, 80);
    assert.equal(safeFallback.height, 40);
  });
});
