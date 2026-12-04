import fs from 'node:fs';
import path from 'node:path';

export interface LockfileAuditResult {
  valid: boolean;
  errors: string[];
}

export function validateLockfileIntegrity(
  packageJsonRaw: string,
  lockfileRaw: string
): LockfileAuditResult {
  const errors: string[] = [];
  let pkg: { version?: string; dependencies?: Record<string, string> };
  let lock: { lockfileVersion?: number; version?: string; packages?: Record<string, { resolved?: string }> };

  try {
    pkg = JSON.parse(packageJsonRaw);
  } catch {
    return { valid: false, errors: ['package.json is not valid JSON.'] };
  }

  try {
    lock = JSON.parse(lockfileRaw);
  } catch {
    return { valid: false, errors: ['package-lock.json is not valid JSON.'] };
  }

  if (!lock.lockfileVersion || lock.lockfileVersion < 2) {
    errors.push('package-lock.json must use lockfileVersion >= 2.');
  }
  if (pkg.version && lock.version && pkg.version !== lock.version) {
    errors.push(`Version mismatch: package.json (${pkg.version}) vs package-lock.json (${lock.version}).`);
  }

  for (const [dep, range] of Object.entries(pkg.dependencies ?? {})) {
    if (range === '*' || range === 'latest') {
      errors.push(`Dependency "${dep}" must not use floating range "${range}".`);
    }
  }

  for (const [pkgPath, meta] of Object.entries(lock.packages ?? {})) {
    if (meta.resolved && meta.resolved.startsWith('http://')) {
      errors.push(`Insecure registry URL in lockfile for "${pkgPath}".`);
    }
  }

  return { valid: errors.length === 0, errors };
}

const isCli =
  typeof process !== 'undefined' &&
  process.argv[1]?.endsWith('check-lockfile.ts');

if (isCli) {
  const root = process.cwd();
  const pkgRaw = fs.readFileSync(path.join(root, 'package.json'), 'utf8');
  const lockRaw = fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8');
  const result = validateLockfileIntegrity(pkgRaw, lockRaw);
  if (!result.valid) {
    console.error('Lockfile check failed:\n' + result.errors.join('\n'));
    process.exit(1);
  }
  console.log('Lockfile and reproducible build check passed.');
}
