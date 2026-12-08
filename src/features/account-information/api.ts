// The backend calls of Account & Information (ADR-0014): one typed function per endpoint, on the client of
// src/core/http (design D3).
import { ApiError } from '../../core/http/api-error';
import type { HttpClient } from '../../core/http/http';
import { myProfileSchema, professionalProfileSchema } from './schemas';
import type {
  MyProfile,
  ProfessionalProfile,
  UpdateMyProfessionalProfileBody,
  UpdateMyProfileBody,
} from './types';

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

/** A Professional's own professional profile (design D3); only a Professional may call it. */
export async function getMyProfessionalProfile(
  client: HttpClient,
  signal: AbortSignal
): Promise<ProfessionalProfile> {
  const response = await client.get<unknown>('/users/me/professional-profile', {
    signal,
  });
  const result = professionalProfileSchema.safeParse(response.data);
  if (!result.success) {
    throw new ApiError(0, 'The response does not have the expected shape', []);
  }
  return result.data;
}

/** Saves a Professional's professional profile as a whole; the answer is not read, the section reads it again (design D3). */
export async function updateMyProfessionalProfile(
  client: HttpClient,
  body: UpdateMyProfessionalProfileBody
): Promise<void> {
  await client.put('/users/me/professional-profile', body);
}

/** Saves the user's editable fields; the answer is not read, the page reads the profile again (design D4). */
export async function updateMyProfile(
  client: HttpClient,
  body: UpdateMyProfileBody
): Promise<void> {
  await client.put('/users/me/profile', body);
}
