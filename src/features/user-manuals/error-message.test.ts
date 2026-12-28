import { describe, expect, it } from 'vitest';

import { ApiError } from '../../core/http/api-error';
import { errorMessageKey } from './error-message';

function failure(code?: string): ApiError {
  return new ApiError(500, 'The request failed', [], code);
}

describe('errorMessageKey', () => {
  it('gives each known error code its own message', () => {
    expect(errorMessageKey(failure('manuals_manifest_missing'))).toBe(
      'userManuals.errors.manifestMissing'
    );
    expect(errorMessageKey(failure('manuals_manifest_invalid'))).toBe(
      'userManuals.errors.manifestInvalid'
    );
    expect(errorMessageKey(failure('manuals_file_missing'))).toBe(
      'userManuals.errors.fileMissing'
    );
    expect(errorMessageKey(failure('manuals_not_found'))).toBe(
      'userManuals.errors.notFound'
    );
  });

  it('gives the generic message to an unknown code, no code or an error that is not an ApiError', () => {
    expect(errorMessageKey(failure('something_else'))).toBe(
      'userManuals.errors.generic'
    );
    expect(errorMessageKey(failure())).toBe('userManuals.errors.generic');
    expect(errorMessageKey(new Error('boom'))).toBe(
      'userManuals.errors.generic'
    );
    expect(errorMessageKey(null)).toBe('userManuals.errors.generic');
  });
});
