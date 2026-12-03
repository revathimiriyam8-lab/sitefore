import { computeFnv1aChecksum } from './projectArchive.ts';

export interface ExportManifestFileEntry {
  path: string;
  bytes: number;
  checksum: string;
}

export interface ExportPackageManifest {
  format: 'siteforge/export-manifest-v1';
  projectSlug: string;
  generatedAt: string;
  totalFiles: number;
  totalBytes: number;
  files: ExportManifestFileEntry[];
}

export function buildExportPackageManifest(
  projectSlug: string,
  files: Record<string, string>,
  generatedAt = new Date().toISOString()
): ExportPackageManifest {
  const entries: ExportManifestFileEntry[] = Object.keys(files)
    .sort()
    .map((filePath) => {
      const content = files[filePath];
      return {
        path: filePath,
        bytes: Buffer.byteLength(content, 'utf8'),
        checksum: computeFnv1aChecksum(content),
      };
    });

  return {
    format: 'siteforge/export-manifest-v1',
    projectSlug,
    generatedAt,
    totalFiles: entries.length,
    totalBytes: entries.reduce((sum, e) => sum + e.bytes, 0),
    files: entries,
  };
}

export function verifyExportPackageIntegrity(
  files: Record<string, string>,
  manifest: ExportPackageManifest
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const entry of manifest.files) {
    const content = files[entry.path];
    if (content === undefined) {
      errors.push(`Missing exported file: ${entry.path}`);
      continue;
    }
    const actualChecksum = computeFnv1aChecksum(content);
    if (actualChecksum !== entry.checksum) {
      errors.push(`Checksum mismatch for ${entry.path}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
