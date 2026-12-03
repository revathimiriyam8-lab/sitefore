import type { SiteElement } from '../types/siteforge.ts';

export interface LandmarkSummary {
  hasHeader: boolean;
  hasMain: boolean;
  hasNav: boolean;
  hasFooter: boolean;
  navCount: number;
  mainCount: number;
  issues: string[];
}

export function partitionTopLevelLandmarks(elements: SiteElement[]): {
  headerElements: SiteElement[];
  mainElements: SiteElement[];
  footerElements: SiteElement[];
} {
  const headerElements: SiteElement[] = [];
  const mainElements: SiteElement[] = [];
  const footerElements: SiteElement[] = [];

  for (const el of elements) {
    if (el.hidden) continue;
    if (el.type === 'navbar' || el.tag === 'header') {
      headerElements.push(el);
    } else if (el.type === 'footer' || el.tag === 'footer') {
      footerElements.push(el);
    } else {
      mainElements.push(el);
    }
  }

  return { headerElements, mainElements, footerElements };
}

export function auditDocumentLandmarks(html: string): LandmarkSummary {
  const hasHeader = /<header\b/i.test(html);
  const mainMatches = html.match(/<main\b/gi) ?? [];
  const navMatches = html.match(/<nav\b/gi) ?? [];
  const hasFooter = /<footer\b/i.test(html);

  const issues: string[] = [];
  if (mainMatches.length === 0) {
    issues.push('Document is missing a <main> landmark.');
  } else if (mainMatches.length > 1) {
    issues.push(`Document has ${mainMatches.length} <main> landmarks; expected 1.`);
  }

  return {
    hasHeader,
    hasMain: mainMatches.length >= 1,
    hasNav: navMatches.length >= 1,
    hasFooter,
    navCount: navMatches.length,
    mainCount: mainMatches.length,
    issues,
  };
}
