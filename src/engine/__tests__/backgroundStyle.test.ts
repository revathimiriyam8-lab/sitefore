import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildColorOverlayBackground,
  buildLinearGradient,
  sanitizeBackgroundPatch,
} from '../backgroundStyle.ts';

test('backgroundStyle', async (t) => {
  await t.test('builds valid linear gradients and rejects unsafe inputs', () => {
    assert.equal(
      buildLinearGradient('135deg', [
        { color: '#0f172a', position: '0%' },
        { color: '#2563eb', position: '100%' },
      ]),
      'linear-gradient(135deg, #0f172a 0%, #2563eb 100%)'
    );
    assert.equal(
      buildLinearGradient('135deg', [{ color: '#0f172a' }]),
      null
    );
    assert.equal(
      buildLinearGradient('135deg', [
        { color: 'javascript:alert(1)' },
        { color: '#ffffff' },
      ]),
      null
    );
  });

  await t.test('builds color overlays and sanitizes background patches', () => {
    assert.equal(
      buildColorOverlayBackground('rgba(15, 23, 42, 0.6)', 'url("https://example.com/bg.jpg")'),
      'linear-gradient(rgba(15, 23, 42, 0.6), rgba(15, 23, 42, 0.6)), url("https://example.com/bg.jpg")'
    );
    assert.deepEqual(
      sanitizeBackgroundPatch({
        backgroundColor: '#f8fafc',
        backgroundImage: 'url(https://example.com/hero.png)',
      }),
      {
        backgroundColor: '#f8fafc',
        backgroundImage: 'url(https://example.com/hero.png)',
      }
    );
    assert.deepEqual(
      sanitizeBackgroundPatch({
        backgroundColor: 'expression(1)',
        backgroundImage: 'url(javascript:alert(1))',
      }),
      {}
    );
  });
});
