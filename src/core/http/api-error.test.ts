import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';

import { ApiError, toApiError } from './api-error';

function axiosErrorWith(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  });
}

describe('toApiError', () => {
  it('[722-return-errors-as-problem-details/AC-11] reads status, detail and errors from a Problem Details error', () => {
    // GIVEN the API answers 400 with a Problem Details body
    const error = toApiError(
      axiosErrorWith(400, {
        type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
        title: 'Bad Request',
        status: 400,
        detail: 'Evaluation with Name Main already exists',
        errors: { Name: ['Name is required'] },
        traceId: '00-abc-01',
      })
    );

    // THEN the API error carries the status, the detail as its message and the field messages
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.message).toBe('Evaluation with Name Main already exists');
    expect(error.validationErrors).toEqual(['Name is required']);
  });

  it('keeps the messages of every field, in order', () => {
    const error = toApiError(
      axiosErrorWith(400, {
        title: 'One or more validation errors occurred.',
        status: 400,
        errors: {
          Name: ['Name is required'],
          Email: ['Email is invalid', 'Email is too long'],
        },
      })
    );

    expect(error.validationErrors).toEqual([
      'Name is required',
      'Email is invalid',
      'Email is too long',
    ]);
  });

  it('never keeps the body of the response', () => {
    const error = toApiError(
      axiosErrorWith(500, {
        title: 'An unexpected error occurred',
        status: 500,
        detail:
          'An internal error has occurred. Please contact your administrator.',
        traceId: '00-abc-01',
      })
    );

    expect(error.status).toBe(500);
    expect(Object.values(error)).not.toContain('00-abc-01');
  });

  it('gives a generic message when the body has no detail', () => {
    expect(
      toApiError(axiosErrorWith(401, { title: 'Unauthorized', status: 401 }))
        .message
    ).toBe('The request failed');
    expect(toApiError(axiosErrorWith(403, 'Forbidden')).message).toBe(
      'The request failed'
    );
    expect(toApiError(axiosErrorWith(400, { detail: '  ' })).message).toBe(
      'The request failed'
    );
  });

  it('reports a timeout or a network failure with status 0', () => {
    const timeout = new AxiosError(
      'timeout of 30000ms exceeded',
      'ECONNABORTED'
    );
    expect(toApiError(timeout).status).toBe(0);
    expect(toApiError(new Error('boom')).status).toBe(0);
  });

  it('reads the code of a Problem Details body and leaves it undefined when there is none', () => {
    expect(
      toApiError(
        axiosErrorWith(500, {
          title: 'Internal Server Error',
          status: 500,
          detail: 'The list of user manuals is not available.',
          code: 'manuals_manifest_missing',
        })
      ).code
    ).toBe('manuals_manifest_missing');
    expect(
      toApiError(axiosErrorWith(500, { title: 'Error', status: 500 })).code
    ).toBeUndefined();
    expect(
      toApiError(axiosErrorWith(500, { title: 'Error', code: '  ' })).code
    ).toBeUndefined();
    expect(
      toApiError(axiosErrorWith(500, { title: 'Error', code: 7 })).code
    ).toBeUndefined();
  });

  it('returns an ApiError unchanged', () => {
    const original = new ApiError(404, 'Not found', []);
    expect(toApiError(original)).toBe(original);
  });
});
