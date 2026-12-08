import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useHttpClient } from '../../core/http/http-client-context';
import { updateMyProfile } from './api';
import type { UpdateMyProfileBody } from './types';
import { MY_PROFILE_QUERY_KEY } from './use-my-profile';

/**
 * Saves the user's editable fields, then reads the profile again before it settles, since the save's answer has no
 * counts (design D3, AC-11).
 */
export function useUpdateMyProfile() {
  const client = useHttpClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateMyProfileBody) => updateMyProfile(client, body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: MY_PROFILE_QUERY_KEY }),
  });
}
