import path from 'path';

export const SLUG_RE = /^[a-zA-Z0-9_-]{1,64}$/;
export const SAFE_FILE_RE = /^[a-zA-Z0-9._-]{1,120}$/;
export const WINDOWS_RESERVED_RE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

export const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

export const MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

export interface ProjectPaths {
  slug: string;
  dir: string;
  jsonFile: string;
  assetsDir: string;
  backupsDir: string;
  exportsDir: string;
}

function normalizeForCompare(target: string): string {
  return process.platform === 'win32' ? target.toLowerCase() : target;
}

export function resolveConfined(baseDir: string, ...segments: string[]): string {
  if (segments.length === 0) {
    throw new Error('At least one path segment is required');
  }
  for (const segment of segments) {
    if (
      typeof segment !== 'string' ||
      segment.length === 0 ||
      segment.includes('\0') ||
      segment.includes('/') ||
      segment.includes('\\') ||
      segment === '.' ||
      segment === '..' ||
      /^[a-zA-Z]:/.test(segment)
    ) {
      throw new Error('Invalid file path');
    }
  }

  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, ...segments);
  const baseCompare = normalizeForCompare(normalizedBase + path.sep);
  const resolvedCompare = normalizeForCompare(resolved);

  if (!resolvedCompare.startsWith(baseCompare)) {
    throw new Error('Invalid file path');
  }
  return resolved;
}

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  if (!cleaned || WINDOWS_RESERVED_RE.test(cleaned)) {
    return `project-${Date.now().toString(36)}`;
  }
  return cleaned;
}

export function validateSlug(slug: string): string {
  if (
    typeof slug !== 'string' ||
    !slug ||
    slug.includes('\0') ||
    !SLUG_RE.test(slug) ||
    slug.includes('..') ||
    WINDOWS_RESERVED_RE.test(slug)
  ) {
    throw new Error('Invalid project identifier');
  }
  return slug;
}

export function validateFilename(filename: string): string {
  if (
    typeof filename !== 'string' ||
    !filename ||
    filename.includes('\0') ||
    !SAFE_FILE_RE.test(filename) ||
    filename.includes('..') ||
    filename.startsWith('.') ||
    WINDOWS_RESERVED_RE.test(filename)
  ) {
    throw new Error('Invalid filename');
  }
  return filename;
}

export function getProjectPaths(projectsDir: string, slug: string): ProjectPaths {
  const validSlug = validateSlug(slug);
  const dir = resolveConfined(projectsDir, validSlug);
  return {
    slug: validSlug,
    dir,
    jsonFile: resolveConfined(dir, 'project.json'),
    assetsDir: resolveConfined(dir, 'assets'),
    backupsDir: resolveConfined(dir, 'backups'),
    exportsDir: resolveConfined(dir, 'exports'),
  };
}
