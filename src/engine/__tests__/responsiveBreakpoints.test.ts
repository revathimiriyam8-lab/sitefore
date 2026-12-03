import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  clampBreakpointWidth,
  hasBreakpointOverrides,
  normalizeProjectBreakpoints,
} from '../responsiveBreakpoints.ts';
import type { ProjectBreakpoints, SiteElement } from '../../types/siteforge.ts';

const BASE_BP: ProjectBreakpoints = {
  desktop: 1280,
  laptop: 1024,
  tablet: 768,
  mobile: 375,
};

describe('responsiveBreakpoints', () => {
  it('clamps individual breakpoint widths and maintains descending order', () => {
    assert.equal(clampBreakpointWidth('mobile', 120), 320);
    assert.equal(clampBreakpointWidth('desktop', Number.NaN), 960);

    const updated = normalizeProjectBreakpoints(
      { desktop: 1000, laptop: 1200, tablet: 600, mobile: 400 },
      BASE_BP
    );
    assert.equal(updated.desktop, 1000);
    assert.equal(updated.laptop, 1000);
    assert.equal(updated.tablet, 600);
    assert.equal(updated.mobile, 400);
  });

  it('detects responsive style overrides per breakpoint', () => {
    const el: SiteElement = {
      id: 'h-1',
      name: 'Heading',
      type: 'heading',
      tag: 'h1',
      children: [],
      attributes: {},
      styles: {},
      responsiveStyles: { mobile: { fontSize: '20px' } },
    };

    assert.equal(hasBreakpointOverrides(el, 'desktop'), false);
    assert.equal(hasBreakpointOverrides(el, 'tablet'), false);
    assert.equal(hasBreakpointOverrides(el, 'mobile'), true);
  });
});
