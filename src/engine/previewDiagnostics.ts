export type PreviewLogLevel = 'log' | 'warn' | 'error';

export interface PreviewConsoleEntry {
  id: string;
  level: PreviewLogLevel;
  message: string;
  timestamp: string;
  source?: string;
  line?: number;
}

export interface PreviewBridgePayload {
  channel: 'siteforge-preview-console';
  level: PreviewLogLevel;
  message: string;
  source?: string;
  line?: number;
}

export function buildPreviewErrorBridgeScript(): string {
  return `(function () {
  function emit(level, message, source, line) {
    try {
      window.parent.postMessage({
        channel: 'siteforge-preview-console',
        level: level,
        message: String(message || '').slice(0, 500),
        source: source ? String(source) : undefined,
        line: typeof line === 'number' ? line : undefined
      }, '*');
    } catch (_) {}
  }
  window.addEventListener('error', function (e) {
    emit('error', e.message || 'Runtime error', e.filename, e.lineno);
  });
  var origError = console.error;
  console.error = function () {
    emit('error', Array.prototype.slice.call(arguments).join(' '));
    if (origError) origError.apply(console, arguments);
  };
  var origWarn = console.warn;
  console.warn = function () {
    emit('warn', Array.prototype.slice.call(arguments).join(' '));
    if (origWarn) origWarn.apply(console, arguments);
  };
})();`;
}

export function parsePreviewBridgeMessage(
  data: unknown,
  timestamp = new Date().toISOString()
): PreviewConsoleEntry | null {
  if (!data || typeof data !== 'object') return null;
  const record = data as Record<string, unknown>;
  if (record.channel !== 'siteforge-preview-console') return null;

  const level = record.level;
  if (level !== 'log' && level !== 'warn' && level !== 'error') return null;
  const message = typeof record.message === 'string' ? record.message.trim() : '';
  if (!message) return null;

  return {
    id: `${timestamp}-${level}`,
    level,
    message: message.slice(0, 500),
    timestamp,
    source: typeof record.source === 'string' ? record.source : undefined,
    line: typeof record.line === 'number' ? record.line : undefined,
  };
}

export function appendPreviewLog(
  logs: PreviewConsoleEntry[],
  entry: PreviewConsoleEntry,
  maxEntries = 100
): PreviewConsoleEntry[] {
  const next = [...logs, entry];
  if (next.length <= maxEntries) return next;
  return next.slice(next.length - maxEntries);
}
