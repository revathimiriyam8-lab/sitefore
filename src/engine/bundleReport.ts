export interface BundleAssetEntry {
  file: string;
  bytes: number;
}

export interface BundleSizeSummary {
  totalBytes: number;
  jsBytes: number;
  cssBytes: number;
  assetCount: number;
  exceedsJsBudget: boolean;
  assets: BundleAssetEntry[];
}

export const DEFAULT_JS_BUDGET_BYTES = 1024 * 1024; // 1 MiB baseline ceiling

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kib = bytes / 1024;
  if (kib < 1024) return `${kib.toFixed(2)} KiB`;
  return `${(kib / 1024).toFixed(2)} MiB`;
}

export function summarizeBundleAssets(
  entries: BundleAssetEntry[],
  maxJsBytes = DEFAULT_JS_BUDGET_BYTES
): BundleSizeSummary {
  let totalBytes = 0;
  let jsBytes = 0;
  let cssBytes = 0;

  const sorted = [...entries]
    .filter((entry) => entry.bytes >= 0)
    .sort((a, b) => b.bytes - a.bytes);

  for (const entry of sorted) {
    totalBytes += entry.bytes;
    if (entry.file.endsWith('.js')) {
      jsBytes += entry.bytes;
    } else if (entry.file.endsWith('.css')) {
      cssBytes += entry.bytes;
    }
  }

  return {
    totalBytes,
    jsBytes,
    cssBytes,
    assetCount: sorted.length,
    exceedsJsBudget: jsBytes > maxJsBytes,
    assets: sorted,
  };
}
