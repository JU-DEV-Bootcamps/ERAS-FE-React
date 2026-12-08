import { useQuery } from '@tanstack/react-query';

import { useHttpClient } from '../../core/http/http-client-context';
import { getMyProfessionalProfile } from './api';

/** The key of a Professional's professional profile; saving it invalidates it (design D3). */
export const MY_PROFESSIONAL_PROFILE_QUERY_KEY = [
  'account-information',
  'professional-profile',
] as const;

/**
 * A Professional's own professional profile. Only the professional info section calls it, and the page mounts that
 * section only for a Professional, so no other role asks for it (design D2, D3, AC-7).
 */
export function useMyProfessionalProfile() {
  const client = useHttpClient();
  return useQuery({
    queryKey: MY_PROFESSIONAL_PROFILE_QUERY_KEY,
    queryFn: ({ signal }) => getMyProfessionalProfile(client, signal),
    refetchOnWindowFocus: false,
  });
}
