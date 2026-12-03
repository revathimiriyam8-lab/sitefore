import fs from 'fs';
import path from 'path';
import { checkCodeStandards } from '../src/engine/codeStandards.ts';

const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'SiteForgeProjects']);
const CODE_EXTS = new Set(['.ts', '.tsx']);

function collectCodeFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectCodeFiles(full, out);
    } else if (CODE_EXTS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

const root = process.cwd();
const files = collectCodeFiles(root);
const failures: Array<{ file: string; line: number; rule: string; message: string }> = [];

for (const filePath of files) {
  const rel = path.relative(root, filePath);
  const content = fs.readFileSync(filePath, 'utf-8');
  for (const issue of checkCodeStandards(content)) {
    failures.push({ file: rel, ...issue });
  }
}

if (failures.length > 0) {
  console.error('Code standard violations found:', failures);
  process.exit(1);
}

console.log(`Code standards check passed (${files.length} TypeScript files checked).`);
