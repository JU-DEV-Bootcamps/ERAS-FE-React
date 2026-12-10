// MSW answers of the endpoints Account & Information calls, shared by its tests. Each test overrides the answer of
// its scenario with server.use().
import { http, HttpResponse } from 'msw';

import type {
  MyProfile,
  ProfessionalProfile,
  UpdateMyProfessionalProfileBody,
  UpdateMyProfileBody,
} from './types';

export function profile(overrides: Partial<MyProfile> = {}): MyProfile {
  return {
    firstName: 'Ana',
    lastName: 'Rojas',
    email: 'ana.rojas@jala.university',
    role: 'ERAS Student Services Officer',
    employeeId: 'E-100',
    department: 'Student Services',
    phone: '70000000',
    position: 'Coordinator',
    about: 'Tutor since 2020',
    activeAssessmentsCount: 3,
    activeInterventionsCount: 5,
    ...overrides,
  };
}

/** The order in which the page called the backend, as "<METHOD> <path>". */
export type CallLog = string[];

export function syncHandler(calls?: CallLog) {
  return http.post('*/api/v1/users/sync', () => {
    calls?.push('POST /users/sync');
    return HttpResponse.json({});
  });
}

export function profileHandler(answer: MyProfile = profile(), calls?: CallLog) {
  return http.get('*/api/v1/users/me/profile', () => {
    calls?.push('GET /users/me/profile');
    return HttpResponse.json(answer);
  });
}

/** Records each body the page saves; answers with `status` (200 by default). */
export function updateHandler(bodies: UpdateMyProfileBody[], status = 200) {
  return http.put('*/api/v1/users/me/profile', async ({ request }) => {
    bodies.push((await request.json()) as UpdateMyProfileBody);
    return status === 200
      ? HttpResponse.json({})
      : HttpResponse.json(
          { title: 'Request failed', status, detail: 'failed' },
          { status }
        );
  });
}

/** The professional profile of a Professional, as v2's tests build it. */
export function professionalProfile(
  overrides: Partial<ProfessionalProfile> = {}
): ProfessionalProfile {
  return {
    position: 'Professor of Computer Science',
    faculty: 'Engineering',
    officeHours: 'Mon 9:00-11:00',
    subjectsTaught: ['Algorithms', 'Databases'],
    courses: [{ code: 'CS101', name: 'Intro to Programming' }],
    ...overrides,
  };
}

export function professionalProfileHandler(
  answer: ProfessionalProfile = professionalProfile(),
  calls?: CallLog
) {
  return http.get('*/api/v1/users/me/professional-profile', () => {
    calls?.push('GET /users/me/professional-profile');
    return HttpResponse.json(answer);
  });
}

/** Records each professional profile the page saves; answers with `status` (200 by default). */
export function updateProfessionalHandler(
  bodies: UpdateMyProfessionalProfileBody[],
  status = 200
) {
  return http.put(
    '*/api/v1/users/me/professional-profile',
    async ({ request }) => {
      const body = (await request.json()) as UpdateMyProfessionalProfileBody;
      bodies.push(body);
      return status === 200
        ? HttpResponse.json(body)
        : HttpResponse.json(
            { title: 'Request failed', status, detail: 'failed' },
            { status }
          );
    }
  );
}

/** The default answers of the page: sync and the profile of Ana Rojas. */
export function accountHandlers(answer: MyProfile = profile()) {
  return [syncHandler(), profileHandler(answer)];
}
