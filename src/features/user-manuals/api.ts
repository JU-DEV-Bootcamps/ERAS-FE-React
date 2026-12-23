// The backend calls of the User Manuals page (ADR-0014): one typed function per endpoint, on the client of
// src/core/http (design D4 of change 706).
import { ApiError } from '../../core/http/api-error';
import type { HttpClient } from '../../core/http/http';
import { userManualsSchema } from './schemas';
import type { UserManual } from './types';

/** The manuals the repository declares, already sorted by title by the backend. */
export async function getUserManuals(
  client: HttpClient,
  signal: AbortSignal
): Promise<UserManual[]> {
  const response = await client.get<unknown>('/manuals', { signal });
  const result = userManualsSchema.safeParse(response.data);
  if (!result.success) {
    throw new ApiError(0, 'The response does not have the expected shape', []);
  }
  return result.data;
}

/** The file of one manual, through the authenticated endpoint and never through a public address (AC-7). */
export async function downloadUserManual(
  client: HttpClient,
  id: string
): Promise<Blob> {
  const response = await client.get<Blob>(
    `/manuals/${encodeURIComponent(id)}/download`,
    { responseType: 'blob' }
  );
  return response.data;
}
