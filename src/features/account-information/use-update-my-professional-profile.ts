import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useHttpClient } from '../../core/http/http-client-context';
import { updateMyProfessionalProfile } from './api';
import type { UpdateMyProfessionalProfileBody } from './types';
import { MY_PROFESSIONAL_PROFILE_QUERY_KEY } from './use-my-professional-profile';

/**
 * Saves a Professional's professional profile, then reads it again before it settles, so the section shows what
 * the backend stored (design D3, AC-11).
 */
export function useUpdateMyProfessionalProfile() {
  const client = useHttpClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateMyProfessionalProfileBody) =>
      updateMyProfessionalProfile(client, body),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: MY_PROFESSIONAL_PROFILE_QUERY_KEY,
      }),
  });
}
