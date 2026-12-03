import type { SiteProject } from '../types/siteforge.ts';

import { migrateProject } from './migrations.ts';
import { validateProjectSchema } from './treeValidation.ts';

export interface ProjectArchiveEnvelope {
  format: 'siteforge/archive-v1';
  archivedAt: string;
  checksum: string;
  project: SiteProject;
}

export function computeFnv1aChecksum(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function createProjectArchive(
  project: SiteProject,
  archivedAt = new Date().toISOString()
): string {
  const serializedProject = JSON.stringify(project);
  const envelope: ProjectArchiveEnvelope = {
    format: 'siteforge/archive-v1',
    archivedAt,
    checksum: computeFnv1aChecksum(serializedProject),
    project,
  };
  return JSON.stringify(envelope, null, 2);
}

export function restoreProjectArchive(rawArchive: string): {
  ok: boolean;
  project?: SiteProject;
  error?: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawArchive);
  } catch {
    return { ok: false, error: 'Archive is not valid JSON.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Archive payload must be an object.' };
  }

  const envelope = parsed as Partial<ProjectArchiveEnvelope>;
  if (envelope.format !== 'siteforge/archive-v1' || !envelope.project) {
    return { ok: false, error: 'Unsupported archive format.' };
  }

  const expectedChecksum = computeFnv1aChecksum(JSON.stringify(envelope.project));
  if (envelope.checksum !== expectedChecksum) {
    return { ok: false, error: 'Archive checksum mismatch (file may be corrupted).' };
  }

  const schemaResult = validateProjectSchema(envelope.project);
  if (!schemaResult.valid) {
    return {
      ok: false,
      error: schemaResult.issues.map((i) => `${i.path}: ${i.message}`).join('; '),
    };
  }

  return { ok: true, project: migrateProject(envelope.project) };
}
