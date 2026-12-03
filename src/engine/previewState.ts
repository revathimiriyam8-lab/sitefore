import type { Breakpoint } from '../types/siteforge.ts';

export interface PreviewSessionState {
  pageSlug: string;
  breakpoint: Breakpoint;
  scrollX: number;
  scrollY: number;
  revision: number;
}

export function createInitialPreviewState(
  pageSlug: string,
  breakpoint: Breakpoint = 'desktop'
): PreviewSessionState {
  return {
    pageSlug,
    breakpoint,
    scrollX: 0,
    scrollY: 0,
    revision: 0,
  };
}

export function updatePreviewScroll(
  state: PreviewSessionState,
  scrollX: number,
  scrollY: number
): PreviewSessionState {
  return {
    ...state,
    scrollX: Math.max(0, Math.round(scrollX)),
    scrollY: Math.max(0, Math.round(scrollY)),
  };
}

export function shouldRefreshPreview(
  previousRevision: number,
  nextRevision: number,
  force = false
): boolean {
  if (force) return true;
  return nextRevision !== previousRevision;
}

export function buildPreviewScrollRestoreScript(
  scrollX: number,
  scrollY: number
): string {
  const x = Math.max(0, Math.round(scrollX));
  const y = Math.max(0, Math.round(scrollY));
  return `(function () {
  window.addEventListener('DOMContentLoaded', function () {
    window.scrollTo(${x}, ${y});
  });
})();`;
}
