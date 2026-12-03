export const MAX_ASSET_UPLOAD_BYTES = 10 * 1024 * 1024;

export const ALLOWED_ASSET_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'font/woff2',
]);

export interface AssetUploadCandidate {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  textContent?: string;
}

export interface AssetUploadValidationResult {
  valid: boolean;
  errors: string[];
}

const SAFE_FILENAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/;

export function isValidUploadFilename(filename: string): boolean {
  const trimmed = filename.trim();
  if (!SAFE_FILENAME_RE.test(trimmed)) return false;
  if (trimmed.includes('..')) return false;
  return true;
}

export function validateLocalAssetUpload(
  candidate: AssetUploadCandidate
): AssetUploadValidationResult {
  const errors: string[] = [];

  if (!isValidUploadFilename(candidate.filename)) {
    errors.push('Asset filename contains unsafe or unsupported characters.');
  }

  const mime = candidate.mimeType.trim().toLowerCase();
  if (!ALLOWED_ASSET_MIME_TYPES.has(mime)) {
    errors.push(`Unsupported asset MIME type: ${candidate.mimeType}`);
  }

  if (!Number.isFinite(candidate.sizeBytes) || candidate.sizeBytes <= 0) {
    errors.push('Asset file cannot be empty.');
  } else if (candidate.sizeBytes > MAX_ASSET_UPLOAD_BYTES) {
    errors.push('Asset file exceeds the 10 MiB upload limit.');
  }

  if (mime === 'image/svg+xml' && candidate.textContent) {
    if (/<script\b|javascript:|on\w+\s*=/i.test(candidate.textContent)) {
      errors.push('Uploaded SVG contains unsafe script or event-handler markup.');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
