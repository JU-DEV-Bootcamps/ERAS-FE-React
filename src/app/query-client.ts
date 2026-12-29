import { QueryClient } from '@tanstack/react-query';

import { ApiError } from '../core/http/api-error';

/** The repeats after the first request that TanStack Query makes by default. */
const MAX_REPEATS = 3;

/**
 * Whether a failed request is sent again: never when the backend answered it with a 4xx status, because repeating
 * cannot change that answer; otherwise (no answer, a 5xx status) as many times as TanStack Query does by default
 * (design D1 and D2 of change 733).
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }
  return failureCount < MAX_REPEATS;
}

/** The client of server state of the app (ADR-0015), with the retry policy above as its default. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: shouldRetry } },
  });
}
