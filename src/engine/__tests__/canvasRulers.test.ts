import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatSpacingOverlay, generateRulerTicks } from '../canvasRulers.ts';

describe('canvasRulers', () => {
  it('generates major and minor ruler ticks and handles empty/invalid widths', () => {
    assert.deepEqual(generateRulerTicks(0), []);
    assert.deepEqual(generateRulerTicks(-100), []);

    const ticks = generateRulerTicks(200, 20, 5);
    assert.equal(ticks[0].offsetPx, 0);
    assert.equal(ticks[0].major, true);
    assert.equal(ticks[0].label, '0');
    assert.equal(ticks[1].major, false);
    assert.equal(ticks[5].offsetPx, 100);
    assert.equal(ticks[5].major, true);
    assert.equal(ticks[5].label, '100');
  });

  it('formats padding, margin, and gap spacing overlays when present', () => {
    assert.equal(formatSpacingOverlay({}), null);
    assert.equal(
      formatSpacingOverlay({ padding: '24px', gap: '16px' }),
      'P: 24px · G: 16px'
    );
    assert.equal(
      formatSpacingOverlay({ padding: '12px', margin: '0 auto' }),
      'P: 12px · M: 0 auto'
    );
  });
});
