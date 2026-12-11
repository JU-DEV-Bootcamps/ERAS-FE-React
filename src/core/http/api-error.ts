// The one error type of every backend call (ADR-0014). Every backend error is Problem Details (RFC 9457, ADR-0018):
// the message is its `detail` and the validation errors are the messages of its `errors`, field by field. The raw
// body is never kept.
import { isAxiosError } from 'axios';

const GENERIC_MESSAGE = 'The request failed';

export class ApiError extends Error {
  /** The HTTP status, or 0 when no response arrived (timeout, network failure, invalid response). */
  readonly status: number;
  readonly validationErrors: readonly string[];

  constructor(
    status: number,
    message: string,
    validationErrors: readonly string[]
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

function field(body: unknown, key: string): unknown {
  return body !== null && typeof body === 'object'
    ? (body as Record<string, unknown>)[key]
    : undefined;
}

/** The messages of a Problem Details `errors` member ({ field: messages[] }), in order. */
function fieldMessages(errors: unknown): string[] {
  if (errors === null || typeof errors !== 'object') return [];
  return Object.values(errors).flatMap(messages =>
    Array.isArray(messages)
      ? messages.filter((item): item is string => typeof item === 'string')
      : []
  );
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!isAxiosError(error) || !error.response) {
    return new ApiError(0, GENERIC_MESSAGE, []);
  }
  const body: unknown = error.response.data;
  const detail = field(body, 'detail');
  return new ApiError(
    error.response.status,
    typeof detail === 'string' && detail.trim() !== ''
      ? detail
      : GENERIC_MESSAGE,
    fieldMessages(field(body, 'errors'))
  );
}
