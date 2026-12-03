import fs from 'fs';
import path from 'path';
import { scanTextForSecrets } from '../src/server/securityScan.ts';

const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'SiteForgeProjects']);
const TEXT_EXTS = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.yml', '.yaml', '.md', '.html', '.css']);

function collectFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, out);
    } else if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase())) {
      if (entry.name.endsWith('.test.ts')) continue;
      out.push(full);
    }
  }
  return out;
}

const root = process.cwd();
const files = collectFiles(root);
const findings: Array<{ file: string; rule: string; line: number }> = [];

for (const filePath of files) {
  const rel = path.relative(root, filePath);
  const content = fs.readFileSync(filePath, 'utf-8');
  for (const match of scanTextForSecrets(content)) {
    findings.push({ file: rel, rule: match.rule, line: match.line });
  }
}

if (findings.length > 0) {
  console.error('Potential secrets detected:', findings);
  process.exit(1);
}

console.log(`Security secret scan passed (${files.length} files checked).`);
