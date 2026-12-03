import {
  ElementStyle,
  NavItem,
  ResponsiveBreakpoint,
  SiteElement,
  SitePage,
  SiteProject,
} from '../types/siteforge.ts';
import { buildSeoMetaTags } from './pageSeo.ts';

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(raw: string | undefined, fallback = '#'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    (lower.startsWith('data:') && !lower.startsWith('data:image/'))
  ) {
    return fallback;
  }
  return trimmed;
}

function camelToKebab(prop: string): string {
  return prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
}

function styleObjectToCss(style: ElementStyle, indent = '  '): string {
  const entries = Object.entries(style).filter(
    ([, v]) => v !== undefined && v !== null && String(v).trim() !== ''
  );
  if (entries.length === 0) return '';
  return entries
    .map(([k, v]) => `${indent}${camelToKebab(k)}: ${String(v).replace(/[;<>]/g, '')};`)
    .join('\n');
}

function sanitizeClassId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '');
}

export interface HtmlGenOptions {
  isHomePage?: boolean;
  assetPathMap?: Record<string, string>;
  previewMode?: boolean;
  includeComments?: boolean;
}

function resolvePageHref(
  href: string,
  project: SiteProject,
  options: HtmlGenOptions
): { resolvedHref: string; internalPageSlug?: string } {
  const safe = sanitizeUrl(href, '#');
  if (safe.startsWith('#page:')) {
    const slug = safe.slice(6);
    const exists = project.pages.some((p) => p.slug === slug);
    if (exists) {
      if (options.previewMode) {
        return { resolvedHref: `#page:${slug}`, internalPageSlug: slug };
      }
      const isTargetHome = slug === 'index' || slug === project.pages[0]?.slug;
      if (options.isHomePage) {
        return { resolvedHref: isTargetHome ? 'index.html' : `pages/${slug}.html` };
      }
      return { resolvedHref: isTargetHome ? '../index.html' : `${slug}.html` };
    }
  }
  return { resolvedHref: safe };
}

function resolveAssetSrc(src: string | undefined, options: HtmlGenOptions): string {
  const safe = sanitizeUrl(src, '');
  if (!safe) return '';
  if (options.assetPathMap && options.assetPathMap[safe]) {
    const mapped = options.assetPathMap[safe];
    return options.isHomePage ? mapped : `../${mapped}`;
  }
  return safe;
}

function renderNavItemsHtml(
  items: NavItem[],
  project: SiteProject,
  options: HtmlGenOptions,
  indent: string
): string {
  return items
    .map((item) => {
      const { resolvedHref, internalPageSlug } = resolvePageHref(item.href, project, options);
      const dataAttr = internalPageSlug ? ` data-sf-page="${escapeHtml(internalPageSlug)}"` : '';
      if (item.children && item.children.length > 0) {
        const subHtml = item.children
          .map((sub) => {
            const subRes = resolvePageHref(sub.href, project, options);
            const subData = subRes.internalPageSlug
              ? ` data-sf-page="${escapeHtml(subRes.internalPageSlug)}"`
              : '';
            return `${indent}      <li><a href="${escapeHtml(subRes.resolvedHref)}"${subData}>${escapeHtml(sub.label)}</a></li>`;
          })
          .join('\n');
        return [
          `${indent}  <li class="sf-nav-dropdown">`,
          `${indent}    <a href="${escapeHtml(resolvedHref)}"${dataAttr} class="sf-nav-link">${escapeHtml(item.label)} <span aria-hidden="true">&#9662;</span></a>`,
          `${indent}    <ul class="sf-dropdown-menu">`,
          subHtml,
          `${indent}    </ul>`,
          `${indent}  </li>`,
        ].join('\n');
      }
      return `${indent}  <li><a href="${escapeHtml(resolvedHref)}"${dataAttr} class="sf-nav-link">${escapeHtml(item.label)}</a></li>`;
    })
    .join('\n');
}

function renderElementHtml(
  el: SiteElement,
  project: SiteProject,
  options: HtmlGenOptions,
  depth = 2
): string {
  if (el.hidden) return '';
  const indent = '  '.repeat(depth);
  const clsId = `sf-el-${sanitizeClassId(el.id)}`;
  const classes = [clsId, `sf-type-${el.type}`];

  if (el.interaction?.hoverEffect && el.interaction.hoverEffect !== 'none') {
    classes.push(`sf-hover-${el.interaction.hoverEffect}`);
  }
  if (el.interaction?.scrollEffect && el.interaction.scrollEffect !== 'none') {
    classes.push(`sf-scroll-${el.interaction.scrollEffect}`);
  }

  const dataAttrs: string[] = [];
  if (el.interaction?.clickAction && el.interaction.clickAction !== 'none') {
    dataAttrs.push(`data-sf-action="${escapeHtml(el.interaction.clickAction)}"`);
    if (el.interaction.clickTarget) {
      dataAttrs.push(`data-sf-target="${escapeHtml(el.interaction.clickTarget)}"`);
    }
  }

  const classAttr = `class="${classes.join(' ')}"`;
  const extraAttrs = dataAttrs.length ? ` ${dataAttrs.join(' ')}` : '';

  if (el.type === 'navbar') {
    const brandText = el.content || project.name;
    const navItems = el.navItems || [];
    const ctaLabel = String(el.settings?.ctaLabel || '');
    const ctaHref = resolvePageHref(String(el.settings?.ctaHref || '#'), project, options);
    const ctaData = ctaHref.internalPageSlug
      ? ` data-sf-page="${escapeHtml(ctaHref.internalPageSlug)}"`
      : '';
    return [
      `${indent}<header ${classAttr}${extraAttrs}>`,
      `${indent}  <div class="sf-nav-inner">`,
      `${indent}    <a href="${options.isHomePage ? 'index.html' : '../index.html'}"${options.previewMode ? ` data-sf-page="${escapeHtml(project.pages[0]?.slug || 'index')}"` : ''} class="sf-nav-brand">${escapeHtml(brandText)}</a>`,
      `${indent}    <button type="button" class="sf-nav-toggle" aria-label="Toggle navigation" aria-expanded="false">Menu</button>`,
      `${indent}    <nav class="sf-nav-menu" aria-label="Primary Navigation">`,
      `${indent}      <ul class="sf-nav-list">`,
      renderNavItemsHtml(navItems, project, options, `${indent}      `),
      `${indent}      </ul>`,
      ctaLabel
        ? `${indent}      <a href="${escapeHtml(ctaHref.resolvedHref)}"${ctaData} class="sf-nav-cta">${escapeHtml(ctaLabel)}</a>`
        : '',
      `${indent}    </nav>`,
      `${indent}  </div>`,
      `${indent}</header>`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (el.type === 'image') {
    const src = resolveAssetSrc(el.attributes.src, options);
    const alt = escapeHtml(el.attributes.alt || el.name || 'Image');
    return `${indent}<img ${classAttr}${extraAttrs} src="${escapeHtml(src)}" alt="${alt}" loading="lazy" />`;
  }

  if (el.type === 'divider') {
    return `${indent}<hr ${classAttr}${extraAttrs} />`;
  }

  if (el.type === 'link') {
    const { resolvedHref, internalPageSlug } = resolvePageHref(
      el.attributes.href || '#',
      project,
      options
    );
    const dataPage = internalPageSlug ? ` data-sf-page="${escapeHtml(internalPageSlug)}"` : '';
    return `${indent}<a ${classAttr}${extraAttrs}${dataPage} href="${escapeHtml(resolvedHref)}">${escapeHtml(el.content || 'Link')}</a>`;
  }

  if (el.type === 'button') {
    const href = el.attributes.href;
    if (href && href !== '#' && !el.interaction?.clickAction) {
      const { resolvedHref, internalPageSlug } = resolvePageHref(href, project, options);
      const dataPage = internalPageSlug ? ` data-sf-page="${escapeHtml(internalPageSlug)}"` : '';
      return `${indent}<a ${classAttr}${extraAttrs}${dataPage} href="${escapeHtml(resolvedHref)}">${escapeHtml(el.content || 'Button')}</a>`;
    }
    return `${indent}<button type="button" ${classAttr}${extraAttrs}>${escapeHtml(el.content || 'Button')}</button>`;
  }

  if (el.type === 'form-field' && el.formField) {
    const ff = el.formField;
    const fieldId = `field-${sanitizeClassId(el.id)}`;
    const reqAttr = ff.required ? ' required' : '';
    const phAttr = ff.placeholder ? ` placeholder="${escapeHtml(ff.placeholder)}"` : '';
    const nameAttr = `name="${escapeHtml(ff.name || fieldId)}"`;

    if (ff.fieldType === 'submit') {
      return `${indent}<div ${classAttr}><button type="submit" class="sf-form-submit">${escapeHtml(ff.label || 'Submit')}</button></div>`;
    }
    if (ff.fieldType === 'textarea') {
      return [
        `${indent}<div ${classAttr}>`,
        `${indent}  <label class="sf-field-label" for="${fieldId}">${escapeHtml(ff.label)}${ff.required ? ' *' : ''}</label>`,
        `${indent}  <textarea id="${fieldId}" ${nameAttr} class="sf-input" rows="4"${phAttr}${reqAttr}></textarea>`,
        `${indent}</div>`,
      ].join('\n');
    }
    if (ff.fieldType === 'select') {
      const opts = (ff.options || ['Option 1', 'Option 2'])
        .map((o) => `${indent}    <option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`)
        .join('\n');
      return [
        `${indent}<div ${classAttr}>`,
        `${indent}  <label class="sf-field-label" for="${fieldId}">${escapeHtml(ff.label)}${ff.required ? ' *' : ''}</label>`,
        `${indent}  <select id="${fieldId}" ${nameAttr} class="sf-input"${reqAttr}>`,
        opts,
        `${indent}  </select>`,
        `${indent}</div>`,
      ].join('\n');
    }
    if (ff.fieldType === 'checkbox') {
      return [
        `${indent}<div ${classAttr}>`,
        `${indent}  <label class="sf-check-label">`,
        `${indent}    <input type="checkbox" id="${fieldId}" ${nameAttr}${reqAttr} />`,
        `${indent}    <span>${escapeHtml(ff.label)}</span>`,
        `${indent}  </label>`,
        `${indent}</div>`,
      ].join('\n');
    }
    if (ff.fieldType === 'radio') {
      const radios = (ff.options || ['Choice A', 'Choice B'])
        .map(
          (o, idx) =>
            `${indent}    <label class="sf-check-label"><input type="radio" ${nameAttr} value="${escapeHtml(o)}"${idx === 0 && ff.required ? ' required' : ''} /> <span>${escapeHtml(o)}</span></label>`
        )
        .join('\n');
      return [
        `${indent}<fieldset ${classAttr}>`,
        `${indent}  <legend class="sf-field-label">${escapeHtml(ff.label)}${ff.required ? ' *' : ''}</legend>`,
        `${indent}  <div class="sf-radio-group">`,
        radios,
        `${indent}  </div>`,
        `${indent}</fieldset>`,
      ].join('\n');
    }
    return [
      `${indent}<div ${classAttr}>`,
      `${indent}  <label class="sf-field-label" for="${fieldId}">${escapeHtml(ff.label)}${ff.required ? ' *' : ''}</label>`,
      `${indent}  <input id="${fieldId}" type="${escapeHtml(ff.fieldType)}" ${nameAttr} class="sf-input"${phAttr}${reqAttr} />`,
      `${indent}</div>`,
    ].join('\n');
  }

  if (el.type === 'form') {
    const childrenHtml = el.children
      .map((child) => renderElementHtml(child, project, options, depth + 1))
      .filter(Boolean)
      .join('\n');
    return [
      `${indent}<form ${classAttr}${extraAttrs} data-sf-form="true" novalidate>`,
      childrenHtml,
      `${indent}  <p class="sf-form-status" role="status" aria-live="polite"></p>`,
      `${indent}</form>`,
    ].join('\n');
  }

  const allowedTags = new Set([
    'section',
    'div',
    'article',
    'header',
    'footer',
    'nav',
    'main',
    'h1',
    'h2',
    'h3',
    'h4',
    'p',
    'span',
    'blockquote',
  ]);
  const tag = allowedTags.has(el.tag) ? el.tag : 'div';

  if (el.children.length === 0) {
    return `${indent}<${tag} ${classAttr}${extraAttrs}>${escapeHtml(el.content || '')}</${tag}>`;
  }

  const innerHtml = el.children
    .map((child) => renderElementHtml(child, project, options, depth + 1))
    .filter(Boolean)
    .join('\n');

  return [
    `${indent}<${tag} ${classAttr}${extraAttrs}>`,
    el.content ? `${indent}  ${escapeHtml(el.content)}` : '',
    innerHtml,
    `${indent}</${tag}>`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function generatePageBodyHtml(
  project: SiteProject,
  page: SitePage,
  options: HtmlGenOptions = {}
): string {
  if (page.customHtmlOverride && page.customHtmlOverride.trim().length > 0) {
    return page.customHtmlOverride;
  }
  return page.elements
    .map((el) => renderElementHtml(el, project, options, 2))
    .filter(Boolean)
    .join('\n');
}

export function generatePageHtml(
  project: SiteProject,
  page: SitePage,
  options: HtmlGenOptions = {}
): string {
  const isHome = options.isHomePage ?? (page.slug === 'index' || page.slug === project.pages[0]?.slug);
  const cssPath = isHome ? 'css/style.css' : '../css/style.css';
  const jsPath = isHome ? 'js/script.js' : '../js/script.js';
  const faviconPath = isHome ? 'assets/icons/favicon.svg' : '../assets/icons/favicon.svg';
  const bodyHtml = generatePageBodyHtml(project, page, { ...options, isHomePage: isHome });
  const comment = options.includeComments !== false
    ? `<!-- Generated by SiteForge Visual Website Builder for ${escapeHtml(project.name)} -->\n`
    : '';

  return `${comment}<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.title || `${page.name} — ${project.name}`)}</title>
  <meta name="description" content="${escapeHtml(page.description || project.description)}" />
  <link rel="icon" type="image/svg+xml" href="${faviconPath}" />
  <link rel="stylesheet" href="${cssPath}" />
</head>
<body>
  <main id="main-content" class="sf-page-root">
${bodyHtml}
  </main>
  <script src="${jsPath}" defer></script>
</body>
</html>
`;
}

export function generateProjectCss(project: SiteProject): string {
  const t = project.theme;
  const bp = project.breakpoints;

  const desktopRules: string[] = [];
  const responsiveRules: Record<ResponsiveBreakpoint, string[]> = {
    laptop: [],
    tablet: [],
    mobile: [],
  };

  const visited = new Set<string>();

  function collectStyles(elements: SiteElement[]) {
    for (const el of elements) {
      if (visited.has(el.id)) continue;
      visited.add(el.id);

      const selector = `.sf-el-${sanitizeClassId(el.id)}`;
      const baseCss = styleObjectToCss(el.styles);
      const transitionLine =
        el.interaction?.transitionMs && !el.styles.transition
          ? `  transition: all ${el.interaction.transitionMs}ms cubic-bezier(0.16, 1, 0.3, 1);`
          : '';
      const combinedBase = [baseCss, transitionLine].filter(Boolean).join('\n');
      if (combinedBase) {
        desktopRules.push(`${selector} {\n${combinedBase}\n}`);
      }

      (['laptop', 'tablet', 'mobile'] as ResponsiveBreakpoint[]).forEach((mode) => {
        const resp = el.responsiveStyles?.[mode];
        if (resp) {
          const css = styleObjectToCss(resp, '    ');
          if (css) {
            responsiveRules[mode].push(`  ${selector} {\n${css}\n  }`);
          }
        }
      });

      if (el.children.length > 0) {
        collectStyles(el.children);
      }
    }
  }

  for (const page of project.pages) {
    collectStyles(page.elements);
  }

  const customCssBlocks = project.pages
    .map((p) => (p.customCss?.trim() ? `/* Custom CSS: ${p.name} */\n${p.customCss.trim()}` : ''))
    .filter(Boolean)
    .join('\n\n');

  return `/* SiteForge Generated Stylesheet — ${project.name} */
:root {
  --sf-primary: ${t.primary};
  --sf-secondary: ${t.secondary};
  --sf-accent: ${t.accent};
  --sf-bg: ${t.background};
  --sf-surface: ${t.surface};
  --sf-text: ${t.text};
  --sf-muted: ${t.mutedText};
  --sf-border: ${t.border};
  --sf-font-heading: ${t.headingFont};
  --sf-font-body: ${t.bodyFont};
  --sf-radius: ${t.borderRadius};
}

*, *::before, *::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  padding: 0;
  background-color: var(--sf-bg);
  color: var(--sf-text);
  font-family: var(--sf-font-body);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

img {
  max-width: 100%;
  display: block;
}

a {
  color: inherit;
  text-decoration: none;
}

.sf-page-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Navigation Bar */
.sf-nav-inner {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.sf-nav-brand {
  font-family: var(--sf-font-heading);
  font-weight: 700;
  font-size: 1.15rem;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.sf-nav-toggle {
  display: none;
  background: transparent;
  border: 1px solid var(--sf-border);
  border-radius: 8px;
  padding: 6px 12px;
  font: inherit;
  font-size: 0.875rem;
  cursor: pointer;
  color: inherit;
}

.sf-nav-menu {
  display: flex;
  align-items: center;
  gap: 24px;
}

.sf-nav-list {
  display: flex;
  align-items: center;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 24px;
}

.sf-nav-link {
  font-size: 0.925rem;
  font-weight: 500;
  opacity: 0.85;
  transition: opacity 150ms ease;
  white-space: nowrap;
}

.sf-nav-link:hover {
  opacity: 1;
}

.sf-nav-dropdown {
  position: relative;
}

.sf-dropdown-menu {
  display: none;
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 180px;
  background: var(--sf-surface);
  border: 1px solid var(--sf-border);
  border-radius: 10px;
  padding: 6px;
  list-style: none;
  box-shadow: 0 12px 28px rgba(31, 27, 41, 0.12);
  z-index: 40;
}

.sf-nav-dropdown:hover .sf-dropdown-menu,
.sf-nav-dropdown.open .sf-dropdown-menu {
  display: block;
}

.sf-dropdown-menu a {
  display: block;
  padding: 8px 12px;
  font-size: 0.875rem;
  border-radius: 6px;
  color: var(--sf-text);
}

.sf-dropdown-menu a:hover {
  background: rgba(109, 40, 217, 0.08);
}

.sf-nav-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 18px;
  border-radius: var(--sf-radius);
  background: var(--sf-primary);
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  transition: transform 150ms ease, opacity 150ms ease;
}

.sf-nav-cta:hover {
  opacity: 0.92;
  transform: translateY(-1px);
}

/* Forms */
.sf-field-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 6px;
}

.sf-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--sf-border);
  border-radius: 8px;
  background: #ffffff;
  color: var(--sf-text);
  font: inherit;
  font-size: 0.95rem;
}

.sf-input:focus {
  outline: 2px solid var(--sf-primary);
  outline-offset: 1px;
}

.sf-check-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.925rem;
  cursor: pointer;
}

.sf-radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 6px;
}

.sf-form-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 11px 24px;
  background: var(--sf-primary);
  color: #ffffff;
  border: none;
  border-radius: var(--sf-radius);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: transform 150ms ease, opacity 150ms ease;
}

.sf-form-submit:hover {
  opacity: 0.92;
  transform: translateY(-1px);
}

.sf-form-status {
  margin: 12px 0 0;
  font-size: 0.875rem;
  min-height: 1.25em;
}

.sf-form-status.is-error {
  color: #be123c;
}

.sf-form-status.is-success {
  color: #6d28d9;
}

/* Hover & Scroll Interactions */
.sf-hover-lift:hover {
  transform: translateY(-4px);
}

.sf-hover-scale:hover {
  transform: scale(1.03);
}

.sf-hover-glow:hover {
  box-shadow: 0 14px 32px rgba(109, 40, 217, 0.22);
}

.sf-hover-tint:hover {
  filter: brightness(0.96);
}

.sf-scroll-fade-up {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 550ms ease, transform 550ms ease;
}

.sf-scroll-fade-in {
  opacity: 0;
  transition: opacity 550ms ease;
}

.sf-scroll-slide-left {
  opacity: 0;
  transform: translateX(22px);
  transition: opacity 550ms ease, transform 550ms ease;
}

.sf-is-visible {
  opacity: 1 !important;
  transform: none !important;
}

/* Element Styles */
${desktopRules.join('\n\n')}

/* Responsive Breakpoints */
@media (max-width: ${bp.laptop}px) {
${responsiveRules.laptop.join('\n\n')}
}

@media (max-width: ${bp.tablet}px) {
  .sf-type-columns {
    grid-template-columns: 1fr !important;
  }
${responsiveRules.tablet.join('\n\n')}
}

@media (max-width: ${bp.mobile}px) {
  .sf-nav-toggle {
    display: inline-flex;
  }
  .sf-nav-menu {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: var(--sf-surface);
    border-bottom: 1px solid var(--sf-border);
    padding: 16px 24px;
    flex-direction: column;
    align-items: flex-start;
    z-index: 50;
  }
  .sf-nav-menu.is-open {
    display: flex;
  }
  .sf-nav-list {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
${responsiveRules.mobile.join('\n\n')}
}

${customCssBlocks}
`;
}

export function generateProjectJs(project: SiteProject, previewMode = false): string {
  const customJsBlocks = project.pages
    .map((p) => (p.customJs?.trim() ? `/* Custom JS: ${p.name} */\n${p.customJs.trim()}` : ''))
    .filter(Boolean)
    .join('\n\n');

  const previewNavScript = previewMode
    ? `
  // Live Preview multi-page link router
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[data-sf-page]');
    if (!link) return;
    e.preventDefault();
    var slug = link.getAttribute('data-sf-page');
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'siteforge-navigate', slug: slug }, '*');
    }
  });
`
    : '';

  return `/* SiteForge Generated Interactions — ${project.name} */
document.addEventListener('DOMContentLoaded', function () {
  // Mobile navigation toggles
  document.querySelectorAll('.sf-nav-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var header = btn.closest('header');
      var menu = header ? header.querySelector('.sf-nav-menu') : null;
      if (!menu) return;
      var open = menu.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // Scroll-reveal animations
  var scrollTargets = document.querySelectorAll(
    '.sf-scroll-fade-up, .sf-scroll-fade-in, .sf-scroll-slide-left'
  );
  if ('IntersectionObserver' in window && scrollTargets.length > 0) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('sf-is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    scrollTargets.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    scrollTargets.forEach(function (el) {
      el.classList.add('sf-is-visible');
    });
  }

  // Interactive button actions
  document.querySelectorAll('[data-sf-action]').forEach(function (el) {
    el.addEventListener('click', function () {
      var action = el.getAttribute('data-sf-action');
      var target = el.getAttribute('data-sf-target');
      if (action === 'scroll-top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (action === 'toggle-message' && target) {
        var existing = el.parentElement ? el.parentElement.querySelector('.sf-inline-notice') : null;
        if (existing) {
          existing.remove();
        } else {
          var notice = document.createElement('p');
          notice.className = 'sf-inline-notice';
          notice.style.marginTop = '10px';
          notice.style.fontSize = '0.875rem';
          notice.style.color = 'var(--sf-primary)';
          notice.textContent = target;
          el.insertAdjacentElement('afterend', notice);
        }
      }
    });
  });

  // Client-side form validation (no external mail server configured by default)
  document.querySelectorAll('form[data-sf-form="true"]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var statusEl = form.querySelector('.sf-form-status');
      var requiredFields = form.querySelectorAll('[required]');
      var missing = [];

      requiredFields.forEach(function (field) {
        if (field.type === 'checkbox' && !field.checked) {
          missing.push(field.name || 'checkbox');
        } else if (field.type === 'radio') {
          var checked = form.querySelector('input[name="' + field.name + '"]:checked');
          if (!checked) missing.push(field.name || 'selection');
        } else if (!String(field.value || '').trim()) {
          missing.push(field.name || 'field');
        } else if (field.type === 'email' && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(field.value)) {
          missing.push('valid email address');
        }
      });

      if (missing.length > 0) {
        if (statusEl) {
          statusEl.textContent = 'Please complete all required fields (' + Array.from(new Set(missing)).join(', ') + ').';
          statusEl.className = 'sf-form-status is-error';
        }
        return;
      }

      if (statusEl) {
        statusEl.textContent =
          'Form validated locally. Connect your own backend endpoint or mail handler before deploying to deliver submissions.';
        statusEl.className = 'sf-form-status is-success';
      }
      form.reset();
    });
  });
${previewNavScript}
});

${customJsBlocks}
`;
}

export function generatePreviewSrcDoc(project: SiteProject, pageSlug: string): string {
  const page = project.pages.find((p) => p.slug === pageSlug) || project.pages[0];
  if (!page) return '<!DOCTYPE html><html><body><p>Empty project</p></body></html>';
  const bodyHtml = generatePageBodyHtml(project, page, {
    isHomePage: page.slug === project.pages[0]?.slug,
    previewMode: true,
    includeComments: false,
  });
  const css = generateProjectCss(project);
  const js = generateProjectJs(project, true);

  const seoTags = buildSeoMetaTags(page).map((tag) => `  ${tag}`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.title || project.name)}</title>
${seoTags ? `${seoTags}\n` : ''}  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <style>
${css}
  </style>
</head>
<body>
  <main id="main-content" class="sf-page-root">
${bodyHtml}
  </main>
  <script>
${js}
  </script>
</body>
</html>`;
}

export function generateExportReadme(project: SiteProject): string {
  const pagesList = project.pages
    .map((p, idx) => `- \`${idx === 0 ? 'index.html' : `pages/${p.slug}.html`}\` — ${p.name}`)
    .join('\n');

  return `# ${project.name}

${project.description || 'Standalone static website generated with SiteForge — Visual Website Builder.'}

## Folder Structure

\`\`\`
website-export/
├── index.html
├── pages/
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/
│   └── icons/
└── README.md
\`\`\`

## Pages Included

${pagesList}

## Running Locally

This export is 100% standalone and requires no database, backend, or SiteForge installation.
Open \`index.html\` directly in any modern browser, or serve this folder with any static file server (for example: \`npx serve .\` or \`python3 -m http.server\`).

## Forms Notice

Forms include client-side validation out of the box. Because no external email delivery provider is bundled, wire your own form action URL or server handler if you need to receive submissions in production.
`;
}

export function generateDefaultFaviconSvg(primaryColor: string): string {
  const color = /^#[0-9a-fA-F]{3,8}$/.test(primaryColor) ? primaryColor : '#6D28D9';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="16" fill="${color}"/>
  <path d="M20 44V20h15c6.5 0 11 4.1 11 10.2 0 4.5-2.6 8-7 9.4L47 44h-7.8l-7.2-10h-5.2V44H20zm6.8-15.2h7.6c3.1 0 5-1.6 5-4.3s-1.9-4.3-5-4.3h-7.6v8.6z" fill="#ffffff"/>
</svg>`;
}
