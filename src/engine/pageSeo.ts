import type { PageSeoMetadata, SitePage } from '../types/siteforge.ts';

function escapeAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function validateSeoUrl(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:')
  ) {
    throw new Error('Unsupported URL scheme in SEO metadata.');
  }
  if (
    trimmed.startsWith('/') ||
    lower.startsWith('https://') ||
    lower.startsWith('http://')
  ) {
    return trimmed;
  }
  throw new Error('SEO URL must be root-relative (/) or use http(s)://.');
}

export function normalizePageSeo(seo?: PageSeoMetadata): PageSeoMetadata {
  if (!seo) return {};
  return {
    canonicalUrl: validateSeoUrl(seo.canonicalUrl) || undefined,
    ogTitle: seo.ogTitle?.trim() ? seo.ogTitle.trim().slice(0, 140) : undefined,
    ogDescription: seo.ogDescription?.trim() ? seo.ogDescription.trim().slice(0, 320) : undefined,
    ogImage: validateSeoUrl(seo.ogImage) || undefined,
    noIndex: Boolean(seo.noIndex),
  };
}

export function updatePageSeoMetadata(
  page: SitePage,
  patch: {
    name?: string;
    title?: string;
    description?: string;
    seo?: PageSeoMetadata;
  }
): SitePage {
  const nextSeo = patch.seo ? normalizePageSeo({ ...page.seo, ...patch.seo }) : page.seo;
  return {
    ...page,
    name: patch.name !== undefined ? patch.name.trim() || page.name : page.name,
    title: patch.title !== undefined ? patch.title.trim().slice(0, 140) : page.title,
    description:
      patch.description !== undefined ? patch.description.trim().slice(0, 320) : page.description,
    ...(nextSeo ? { seo: nextSeo } : {}),
  };
}

export function buildSeoMetaTags(page: SitePage): string[] {
  const tags: string[] = [];
  if (page.description?.trim()) {
    tags.push(`<meta name="description" content="${escapeAttr(page.description.trim())}" />`);
  }
  const seo = page.seo;
  if (!seo) return tags;

  if (seo.canonicalUrl) {
    tags.push(`<link rel="canonical" href="${escapeAttr(validateSeoUrl(seo.canonicalUrl))}" />`);
  }
  if (seo.ogTitle) {
    tags.push(`<meta property="og:title" content="${escapeAttr(seo.ogTitle)}" />`);
  }
  if (seo.ogDescription) {
    tags.push(`<meta property="og:description" content="${escapeAttr(seo.ogDescription)}" />`);
  }
  if (seo.ogImage) {
    tags.push(`<meta property="og:image" content="${escapeAttr(validateSeoUrl(seo.ogImage))}" />`);
  }
  if (seo.noIndex) {
    tags.push('<meta name="robots" content="noindex, nofollow" />');
  }
  return tags;
}
