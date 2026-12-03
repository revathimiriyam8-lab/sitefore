import type { SiteProject } from '../types/siteforge.ts';

import { migrateProject } from './migrations.ts';
import { validateProjectSchema } from './treeValidation.ts';

export interface TemplateImportResult {
  ok: boolean;
  project?: SiteProject;
  errors: string[];
}

export function validateAndImportProjectJson(rawJson: string): TemplateImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errors: ['Imported template is not valid JSON.'] };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errors: ['Imported template must be a JSON object.'] };
  }

  const schemaResult = validateProjectSchema(parsed);
  if (!schemaResult.valid) {
    return {
      ok: false,
      errors: schemaResult.issues.map((i) => `${i.path}: ${i.message}`),
    };
  }

  const migrated = migrateProject(parsed);
  return { ok: true, project: migrated, errors: [] };
}
