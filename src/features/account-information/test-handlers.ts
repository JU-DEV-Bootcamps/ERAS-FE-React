// MSW answers of the endpoints Account & Information calls, shared by its tests. Each test overrides the answer of
// its scenario with server.use().
import { http, HttpResponse } from 'msw';

import type { MyProfile, UpdateMyProfileBody } from './types';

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
      : HttpResponse.json({ message: 'failed' }, { status });
  });
}

/** The default answers of the page: sync and the profile of Ana Rojas. */
export function accountHandlers(answer: MyProfile = profile()) {
  return [syncHandler(), profileHandler(answer)];
}
