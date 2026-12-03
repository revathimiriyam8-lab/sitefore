import type { Breakpoint, ProjectBreakpoints, SiteElement } from '../types/siteforge.ts';

export const BREAKPOINT_BOUNDS: Record<Breakpoint, { min: number; max: number }> = {
  desktop: { min: 960, max: 1920 },
  laptop: { min: 768, max: 1440 },
  tablet: { min: 480, max: 1024 },
  mobile: { min: 320, max: 640 },
};

export function clampBreakpointWidth(bp: Breakpoint, widthPx: number): number {
  const { min, max } = BREAKPOINT_BOUNDS[bp];
  if (!Number.isFinite(widthPx)) return min;
  return Math.max(min, Math.min(max, Math.round(widthPx)));
}

export function normalizeProjectBreakpoints(
  patch: Partial<ProjectBreakpoints>,
  current: ProjectBreakpoints
): ProjectBreakpoints {
  const desktop = clampBreakpointWidth('desktop', patch.desktop ?? current.desktop);
  const laptop = Math.min(
    desktop,
    clampBreakpointWidth('laptop', patch.laptop ?? current.laptop)
  );
  const tablet = Math.min(
    laptop,
    clampBreakpointWidth('tablet', patch.tablet ?? current.tablet)
  );
  const mobile = Math.min(
    tablet,
    clampBreakpointWidth('mobile', patch.mobile ?? current.mobile)
  );
  return { desktop, laptop, tablet, mobile };
}

export function hasBreakpointOverrides(element: SiteElement, bp: Breakpoint): boolean {
  if (bp === 'desktop') return false;
  const overrides = element.responsiveStyles?.[bp];
  return Boolean(overrides && Object.keys(overrides).length > 0);
}
