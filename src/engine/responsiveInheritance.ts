import type { Breakpoint, ElementStyle, SiteElement } from '../types/siteforge.ts';

export type StyleOrigin = 'base' | 'tablet' | 'mobile';

export interface StylePropertyOrigin {
  key: keyof ElementStyle;
  value: string;
  origin: StyleOrigin;
  isOverridden: boolean;
}

export function getStylePropertyOrigins(
  element: SiteElement,
  breakpoint: Breakpoint
): StylePropertyOrigin[] {
  const base = element.styles;
  const tablet = element.responsiveStyles?.tablet ?? {};
  const mobile = element.responsiveStyles?.mobile ?? {};

  const keys = new Set<keyof ElementStyle>([
    ...(Object.keys(base) as Array<keyof ElementStyle>),
    ...(breakpoint !== 'desktop' ? (Object.keys(tablet) as Array<keyof ElementStyle>) : []),
    ...(breakpoint === 'mobile' ? (Object.keys(mobile) as Array<keyof ElementStyle>) : []),
  ]);

  const result: StylePropertyOrigin[] = [];
  for (const key of keys) {
    if (breakpoint === 'mobile' && mobile[key] !== undefined) {
      result.push({
        key,
        value: mobile[key] as string,
        origin: 'mobile',
        isOverridden: true,
      });
      continue;
    }
    if (breakpoint !== 'desktop' && tablet[key] !== undefined) {
      result.push({
        key,
        value: tablet[key] as string,
        origin: 'tablet',
        isOverridden: breakpoint === 'tablet',
      });
      continue;
    }
    if (base[key] !== undefined) {
      result.push({
        key,
        value: base[key] as string,
        origin: 'base',
        isOverridden: false,
      });
    }
  }
  return result;
}

export function getOverriddenStyleKeys(
  element: SiteElement,
  breakpoint: Breakpoint
): Array<keyof ElementStyle> {
  if (breakpoint === 'desktop') return [];
  const overrideMap = element.responsiveStyles?.[breakpoint];
  if (!overrideMap) return [];
  return (Object.keys(overrideMap) as Array<keyof ElementStyle>).filter(
    (k) => overrideMap[k] !== undefined
  );
}
