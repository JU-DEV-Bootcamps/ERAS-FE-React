import { useQuery } from '@tanstack/react-query';

import { useHttpClient } from '../../core/http/http-client-context';
import { getUserManuals } from './api';

/** The list of manuals, read again each time the page opens. */
export function useUserManuals() {
  const client = useHttpClient();
  return useQuery({
    queryKey: ['user-manuals', 'list'],
    queryFn: ({ signal }) => getUserManuals(client, signal),
  });
}
