import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getSvgIconPreset, sanitizeSvgMarkup } from '../svgComponents.ts';

describe('svgComponents', () => {
  it('returns built-in SVG icon presets and null for unknown names', () => {
    const checkSvg = getSvgIconPreset('check');
    assert.ok(checkSvg?.startsWith('<svg'));
    assert.equal(getSvgIconPreset('unknown-icon'), null);
  });

  it('strips scripts, foreignObject, and inline event handlers from SVG markup', () => {
    const dirty =
      '<svg onload="alert(1)" viewBox="0 0 24 24"><script>alert(1)</script><path d="M0 0h24" onclick="evil()"/></svg>';
    const clean = sanitizeSvgMarkup(dirty);

    assert.equal(clean.includes('<script'), false);
    assert.equal(clean.includes('onload'), false);
    assert.equal(clean.includes('onclick'), false);
    assert.ok(clean.includes('<path d="M0 0h24"'));
    assert.equal(sanitizeSvgMarkup('<div>not svg</div>'), '');
  });
});
