import { useMutation } from '@tanstack/react-query';

import { useHttpClient } from '../../core/http/http-client-context';
import { downloadUserManual } from './api';
import { saveFile } from './save-file';
import type { UserManual } from './types';

/**
 * Downloads a manual and saves it under the file name declared for it. One instance serves the whole list:
 * starting a download clears the error of the previous one (design D4).
 */
export function useDownloadUserManual() {
  const client = useHttpClient();
  return useMutation({
    mutationFn: async (manual: UserManual) => {
      saveFile(await downloadUserManual(client, manual.id), manual.fileName);
    },
  });
}
