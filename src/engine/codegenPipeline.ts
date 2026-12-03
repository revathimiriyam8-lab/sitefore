import type { SitePage, SiteProject } from '../types/siteforge.ts';

import {
  HtmlGenOptions,
  generatePageHtml,
  generateProjectCss,
  generateProjectJs,
} from './codeGenerator.ts';

export interface CodegenStageMetrics {
  htmlBytes: number;
  cssBytes: number;
  jsBytes: number;
}

export interface CodegenPipelineOutput {
  pageSlug: string;
  html: string;
  css: string;
  js: string;
  metrics: CodegenStageMetrics;
}

export function generateHtmlStage(
  project: SiteProject,
  page: SitePage,
  options: HtmlGenOptions = {}
): string {
  return generatePageHtml(project, page, options);
}

export function generateCssStage(project: SiteProject): string {
  return generateProjectCss(project);
}

export function generateJsStage(project: SiteProject, previewMode = false): string {
  return generateProjectJs(project, previewMode);
}

export function runCodegenPipeline(
  project: SiteProject,
  pageSlug: string,
  options: HtmlGenOptions = {}
): CodegenPipelineOutput {
  const page =
    project.pages.find((p) => p.slug === pageSlug) ?? project.pages[0];
  if (!page) {
    throw new Error('Cannot run codegen pipeline without at least one page');
  }
  const isHomePage = page.slug === project.pages[0]?.slug || page.slug === 'index';
  const html = generateHtmlStage(project, page, {
    ...options,
    isHomePage: options.isHomePage ?? isHomePage,
  });
  const css = generateCssStage(project);
  const js = generateJsStage(project, Boolean(options.previewMode));

  return {
    pageSlug: page.slug,
    html,
    css,
    js,
    metrics: {
      htmlBytes: Buffer.byteLength(html, 'utf8'),
      cssBytes: Buffer.byteLength(css, 'utf8'),
      jsBytes: Buffer.byteLength(js, 'utf8'),
    },
  };
}
