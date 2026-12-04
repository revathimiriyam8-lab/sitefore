export interface RecoverySummary {
  title: string;
  message: string;
  occurredAt: string;
  recoverable: boolean;
}

export function buildErrorRecoverySummary(
  error: unknown,
  occurredAt = new Date().toISOString()
): RecoverySummary {
  const rawMessage =
    error instanceof Error && error.message.trim()
      ? error.message.trim()
      : 'An unexpected editor rendering error occurred.';

  return {
    title: 'SiteForge Editor Recovered Safely',
    message: rawMessage.slice(0, 240),
    occurredAt,
    recoverable: true,
  };
}
