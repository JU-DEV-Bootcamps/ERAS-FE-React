// MSW answers of the two endpoints the User Manuals page calls, shared by its tests. Each test overrides the
// answer of its scenario with server.use().
import { http, HttpResponse } from 'msw';

import type { UserManual } from './types';

export const adminGuide: UserManual = {
  id: 'admin-guide-pdf',
  title: 'Admin Guide',
  language: 'en',
  version: '1.0',
  fileName: 'admin-guide.pdf',
  fileFormat: 'PDF',
};

export const studentGuide: UserManual = {
  id: 'student-guide-odt',
  title: 'Student Guide',
  language: 'es',
  version: '2.1',
  fileName: 'student-guide.odt',
  fileFormat: 'ODT',
};

/** The list of manuals; two by default, in the order the backend sorts them. */
export function manualsHandler(
  manuals: UserManual[] = [adminGuide, studentGuide]
) {
  return http.get('*/api/v1/manuals', () => HttpResponse.json(manuals));
}

/** A failed list or download: a Problem Details body with the error code, if any. */
export function problem(status: number, code?: string) {
  return HttpResponse.json(
    {
      title: 'Request failed',
      status,
      detail: 'The request failed on the server.',
      traceId: '00-abc-01',
      ...(code === undefined ? {} : { code }),
    },
    { status }
  );
}

/** The list answers with a failure. */
export function manualsFailureHandler(status = 500, code?: string) {
  return http.get('*/api/v1/manuals', () => problem(status, code));
}

/**
 * The download of one manual: records the Authorization header of each request and answers with `content` or,
 * when `failure` is given, with that Problem Details.
 */
export function downloadHandler(
  id: string,
  options: {
    authorizations?: (string | null)[];
    failure?: { status: number; code?: string };
  } = {}
) {
  return http.get(`*/api/v1/manuals/${id}/download`, ({ request }) => {
    options.authorizations?.push(request.headers.get('Authorization'));
    if (options.failure) {
      return problem(options.failure.status, options.failure.code);
    }
    return new HttpResponse('manual content', {
      headers: { 'Content-Type': 'application/octet-stream' },
    });
  });
}
