import type { ProjectBackup } from '../types/siteforge.ts';

import { validateSlug } from './pathSecurity.ts';

export const DEFAULT_MAX_BACKUPS = 20;

export interface BackupRotationPlan {
  keep: ProjectBackup[];
  prune: ProjectBackup[];
}

export function planBackupRotation(
  backups: ProjectBackup[],
  maxBackups = DEFAULT_MAX_BACKUPS
): BackupRotationPlan {
  const limit = Math.max(1, Math.floor(maxBackups));
  const sorted = [...backups].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  return {
    keep: sorted.slice(0, limit),
    prune: sorted.slice(limit),
  };
}

export function formatBackupFilename(
  projectSlug: string,
  timestamp = new Date()
): string {
  const safeSlug = validateSlug(projectSlug);
  const iso = timestamp.toISOString().replace(/[:.]/g, '-');
  return `${safeSlug}-${iso}.json`;
}
