import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildCanvasStageTransform,
  clampPanOffset,
  clampZoomPercent,
  stepZoomPercent,
} from '../canvasViewport.ts';

describe('canvasViewport', () => {
  it('clamps and steps zoom levels across presets', () => {
    assert.equal(clampZoomPercent(20), 50);
    assert.equal(clampZoomPercent(300), 150);
    assert.equal(clampZoomPercent(Number.NaN), 100);

    assert.equal(stepZoomPercent(100, 'in'), 125);
    assert.equal(stepZoomPercent(100, 'out'), 90);
    assert.equal(stepZoomPercent(150, 'in'), 150);
    assert.equal(stepZoomPercent(50, 'out'), 50);
  });

  it('clamps pan offsets and builds CSS stage transforms cleanly', () => {
    assert.deepEqual(clampPanOffset({ x: 5000, y: -5000 }, 600), { x: 600, y: -600 });
    assert.deepEqual(clampPanOffset({ x: Number.NaN, y: 12.6 }, 600), { x: 0, y: 13 });

    assert.equal(buildCanvasStageTransform(100, { x: 0, y: 0 }), undefined);
    assert.equal(
      buildCanvasStageTransform(125, { x: 20, y: -10 }),
      'translate(20px, -10px) scale(1.25)'
    );
  });
});
