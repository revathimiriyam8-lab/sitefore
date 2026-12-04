export interface PerfSample {
  name: string;
  durationMs: number;
}

export interface PerfSummary {
  count: number;
  avgMs: number;
  maxMs: number;
  p95Ms: number;
}

export function recordPerfSample(
  samples: PerfSample[],
  name: string,
  durationMs: number,
  maxSamples = 200
): PerfSample[] {
  const safeDuration = Math.max(0, Number(durationMs.toFixed(3)));
  const next = [...samples, { name, durationMs: safeDuration }];
  if (next.length <= maxSamples) return next;
  return next.slice(next.length - maxSamples);
}

export function measureOperation<T>(
  name: string,
  fn: () => T
): { result: T; sample: PerfSample } {
  const start = performance.now();
  const result = fn();
  const durationMs = Math.max(0, Number((performance.now() - start).toFixed(3)));
  return {
    result,
    sample: { name, durationMs },
  };
}

export function summarizePerfSamples(samples: PerfSample[]): PerfSummary {
  if (samples.length === 0) {
    return { count: 0, avgMs: 0, maxMs: 0, p95Ms: 0 };
  }
  const sorted = [...samples].map((s) => s.durationMs).sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const p95Index = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));

  return {
    count: sorted.length,
    avgMs: Number((sum / sorted.length).toFixed(3)),
    maxMs: sorted[sorted.length - 1],
    p95Ms: sorted[p95Index],
  };
}
