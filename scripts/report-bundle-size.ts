import fs from 'fs';
import path from 'path';
import { formatBytes, summarizeBundleAssets, type BundleAssetEntry } from '../src/engine/bundleReport.ts';

function collectDistFiles(dir: string, baseDir: string, out: BundleAssetEntry[] = []): BundleAssetEntry[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectDistFiles(full, baseDir, out);
    } else {
      const stat = fs.statSync(full);
      out.push({
        file: path.relative(baseDir, full).replace(/\\/g, '/'),
        bytes: stat.size,
      });
    }
  }
  return out;
}

const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  console.error('dist/ directory not found. Run "npm run build" first.');
  process.exit(1);
}

const entries = collectDistFiles(distDir, distDir);
const summary = summarizeBundleAssets(entries);

console.log(`Bundle Report (${summary.assetCount} files):`);
for (const asset of summary.assets.slice(0, 10)) {
  console.log(`  - ${asset.file}: ${formatBytes(asset.bytes)}`);
}
console.log(
  `Totals: JS=${formatBytes(summary.jsBytes)}, CSS=${formatBytes(summary.cssBytes)}, All=${formatBytes(summary.totalBytes)}`
);

if (summary.exceedsJsBudget) {
  console.error(`JS bundle size (${formatBytes(summary.jsBytes)}) exceeds baseline budget.`);
  process.exit(1);
}
