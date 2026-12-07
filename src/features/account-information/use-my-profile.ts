import { useQuery } from '@tanstack/react-query';

import { useHttpClient } from '../../core/http/http-client-context';
import { getMyProfile, syncUser } from './api';

/** The key of the signed-in user's profile; saving the profile invalidates it (design D3). */
export const MY_PROFILE_QUERY_KEY = ['account-information', 'profile'] as const;

/**
 * The signed-in user's own profile, read again each time the page opens. Each read first asks the backend to
 * bring the stored profile up to date with the sign-in, as v2 does at sign-in, and reads it even when that
 * request fails (design D3, AC-21).
 */
export function useMyProfile() {
  const client = useHttpClient();
  return useQuery({
    queryKey: MY_PROFILE_QUERY_KEY,
    queryFn: async ({ signal }) => {
      await syncUser(client, signal).catch(() => undefined);
      return getMyProfile(client, signal);
    },
    // Once per opening (AC-21): returning to the browser tab does not sync again.
    refetchOnWindowFocus: false,
  });
}
