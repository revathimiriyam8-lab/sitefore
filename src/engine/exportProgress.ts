export type ExportStage =
  | 'idle'
  | 'preflight'
  | 'html'
  | 'css'
  | 'assets'
  | 'package'
  | 'done'
  | 'cancelled'
  | 'error';

export interface ExportProgressState {
  stage: ExportStage;
  percent: number;
  message: string;
  cancelled: boolean;
}

const STAGE_PROGRESS: Record<ExportStage, number> = {
  idle: 0,
  preflight: 15,
  html: 40,
  css: 60,
  assets: 80,
  package: 95,
  done: 100,
  cancelled: 0,
  error: 0,
};

export function createExportProgress(
  stage: ExportStage = 'idle',
  message = ''
): ExportProgressState {
  return {
    stage,
    percent: STAGE_PROGRESS[stage],
    message,
    cancelled: stage === 'cancelled',
  };
}

export async function runCancellableExportStep<T>(
  signal: AbortSignal | undefined,
  step: () => T | Promise<T>
): Promise<T> {
  if (signal?.aborted) {
    throw new Error('Export cancelled by user.');
  }
  const result = await step();
  if (signal?.aborted) {
    throw new Error('Export cancelled by user.');
  }
  return result;
}
