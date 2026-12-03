import type { SiteProject } from '../types/siteforge.ts';

import { buildAssetPathMap, buildGeneratedAssetManifest } from './assetManifest.ts';
import {
  generateDefaultFaviconSvg,
  generateExportReadme,
  generatePageHtml,
  generateProjectCss,
  generateProjectJs,
} from './codeGenerator.ts';
import { buildExportPackageManifest } from './exportManifest.ts';

export interface MultiPageExportBundle {
  files: Record<string, string>;
  pageCount: number;
}

export function buildMultiPageExportBundle(
  project: SiteProject,
  options: { includeComments?: boolean } = {}
): MultiPageExportBundle {
  const files: Record<string, string> = {};
  const assetManifest = buildGeneratedAssetManifest(project);
  const assetPathMap = buildAssetPathMap(assetManifest);

  project.pages.forEach((page, index) => {
    const isHomePage = index === 0 || page.slug === 'index';
    const filePath = isHomePage ? 'index.html' : `pages/${page.slug}.html`;
    files[filePath] = generatePageHtml(project, page, {
      isHomePage,
      assetPathMap,
      previewMode: false,
      includeComments: options.includeComments ?? true,
    });
  });

  files['css/style.css'] = generateProjectCss(project);
  files['js/script.js'] = generateProjectJs(project, false);
  files['assets/icons/favicon.svg'] = generateDefaultFaviconSvg(
    project.theme.primary
  );
  files['README.md'] = generateExportReadme(project);

  const manifest = buildExportPackageManifest(project.slug, files);
  files['manifest.json'] = JSON.stringify(manifest, null, 2);

  return {
    files,
    pageCount: project.pages.length,
  };
}
