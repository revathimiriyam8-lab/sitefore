export function resolveRelativeExportAssetPath(
  exportAssetPath: string,
  fromSubdirectory: boolean
): string {
  const clean = exportAssetPath.replace(/^\/+/, '');
  return fromSubdirectory ? `../${clean}` : clean;
}

export function rewriteHtmlAssetPaths(
  html: string,
  assetPathMap: Record<string, string>,
  fromSubdirectory: boolean
): string {
  let output = html;
  for (const [sourceUrl, exportPath] of Object.entries(assetPathMap)) {
    if (!sourceUrl) continue;
    const relativeTarget = resolveRelativeExportAssetPath(
      exportPath,
      fromSubdirectory
    );
    output = output.split(sourceUrl).join(relativeTarget);
  }
  return output;
}

export function rewriteCssAssetPaths(
  css: string,
  assetPathMap: Record<string, string>
): string {
  let output = css;
  for (const [sourceUrl, exportPath] of Object.entries(assetPathMap)) {
    if (!sourceUrl) continue;
    const relativeTarget = resolveRelativeExportAssetPath(exportPath, true);
    output = output.split(sourceUrl).join(relativeTarget);
  }
  return output;
}
