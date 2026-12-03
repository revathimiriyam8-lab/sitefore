export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'INVALID_INPUT'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'PAYLOAD_TOO_LARGE'
  | 'INTERNAL_ERROR';

export interface ApiErrorPayload {
  error: string;
  code: ApiErrorCode;
  status: number;
  details?: string[];
}

export class AppRequestError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: string[];

  constructor(
    message: string,
    status = 400,
    code: ApiErrorCode = status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST',
    details?: string[]
  ) {
    super(message);
    this.name = 'AppRequestError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function statusToErrorCode(status: number): ApiErrorCode {
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 413) return 'PAYLOAD_TOO_LARGE';
  if (status === 422) return 'INVALID_INPUT';
  if (status >= 500) return 'INTERNAL_ERROR';
  return 'BAD_REQUEST';
}

export function toApiErrorPayload(err: unknown, fallbackStatus = 400): ApiErrorPayload {
  if (err instanceof AppRequestError) {
    return {
      error: err.message,
      code: err.code,
      status: err.status,
      ...(err.details && err.details.length > 0 ? { details: err.details } : {}),
    };
  }

  if (err instanceof SyntaxError) {
    return {
      error: 'Malformed JSON request payload.',
      code: 'INVALID_INPUT',
      status: 400,
    };
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    const status = fallbackStatus;
    return {
      error: status >= 500 ? 'Internal server error.' : err.message,
      code: statusToErrorCode(status),
      status,
    };
  }

  return {
    error: fallbackStatus >= 500 ? 'Internal server error.' : 'Request failed.',
    code: statusToErrorCode(fallbackStatus),
    status: fallbackStatus,
  };
}

export function parseApiErrorMessage(body: unknown, status: number): string {
  if (body && typeof body === 'object') {
    const record = body as Partial<ApiErrorPayload>;
    if (typeof record.error === 'string' && record.error.trim().length > 0) {
      return record.error;
    }
  }
  return `Request failed (${status})`;
}
