import { ApiError } from '../../core/http/api-error';

/** The error codes the backend gives to a failed list or download of manuals (ADR-0004, ADR-0018). */
const MESSAGE_KEY_OF_CODE: Record<string, string> = {
  manuals_manifest_missing: 'userManuals.errors.manifestMissing',
  manuals_manifest_invalid: 'userManuals.errors.manifestInvalid',
  manuals_file_missing: 'userManuals.errors.fileMissing',
  manuals_not_found: 'userManuals.errors.notFound',
};

const GENERIC_KEY = 'userManuals.errors.generic';

/** The text key of the message a failed list or download shows: its own for each known code, else the generic one. */
export function errorMessageKey(error: unknown): string {
  if (error instanceof ApiError && error.code !== undefined) {
    return MESSAGE_KEY_OF_CODE[error.code] ?? GENERIC_KEY;
  }
  return GENERIC_KEY;
}
