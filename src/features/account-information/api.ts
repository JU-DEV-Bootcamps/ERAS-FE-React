// The backend calls of Account & Information (ADR-0014): one typed function per endpoint, on the client of
// src/core/http (design D3).
import { ApiError } from '../../core/http/api-error';
import type { HttpClient } from '../../core/http/http';
import { myProfileSchema } from './schemas';
import type { MyProfile, UpdateMyProfileBody } from './types';

/** Brings the user's stored profile up to date with their sign-in (name, email, role), as v2 does (AC-21). */
export async function syncUser(
  client: HttpClient,
  signal: AbortSignal
): Promise<void> {
  await client.post('/users/sync', {}, { signal });
}

export async function getMyProfile(
  client: HttpClient,
  signal: AbortSignal
): Promise<MyProfile> {
  const response = await client.get<unknown>('/users/me/profile', { signal });
  const result = myProfileSchema.safeParse(response.data);
  if (!result.success) {
    throw new ApiError(0, 'The response does not have the expected shape', []);
  }
  return result.data;
}

/** Saves the user's editable fields; the answer is not read, the page reads the profile again (design D4). */
export async function updateMyProfile(
  client: HttpClient,
  body: UpdateMyProfileBody
): Promise<void> {
  await client.put('/users/me/profile', body);
}
