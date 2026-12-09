import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { ApiError } from '../../core/http/api-error';
import { createHttpClient } from '../../core/http/http';
import { getMyProfessionalProfile, getMyProfile } from './api';

const server = setupServer();
const client = createHttpClient({
  getToken: () => Promise.resolve('test-token'),
  login: () => Promise.resolve(),
});
const signal = new AbortController().signal;

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

describe('Account information API (design D4)', () => {
  it('keeps only the profile fields the page uses', async () => {
    server.use(
      http.get('*/api/v1/users/me/profile', () =>
        HttpResponse.json({
          id: 3,
          sub: 'kc-sub',
          isSynced: true,
          audit: { createdBy: 'system' },
          firstName: 'Ana',
          lastName: 'Rojas',
          email: 'ana.rojas@jala.university',
          role: 'ERAS Student Services Officer',
          employeeId: 'E-100',
          department: null,
          phone: null,
          position: 'Coordinator',
          about: null,
          activeAssessmentsCount: 3,
          activeInterventionsCount: 5,
        })
      )
    );

    const profile = await getMyProfile(client, signal);

    expect(profile).toEqual({
      firstName: 'Ana',
      lastName: 'Rojas',
      email: 'ana.rojas@jala.university',
      role: 'ERAS Student Services Officer',
      employeeId: 'E-100',
      department: null,
      phone: null,
      position: 'Coordinator',
      about: null,
      activeAssessmentsCount: 3,
      activeInterventionsCount: 5,
    });
  });

  it('accepts a profile without its counts', async () => {
    server.use(
      http.get('*/api/v1/users/me/profile', () =>
        HttpResponse.json({
          firstName: 'Ana',
          lastName: 'Rojas',
          email: 'ana.rojas@jala.university',
          role: 'Guest',
        })
      )
    );

    const profile = await getMyProfile(client, signal);

    expect(profile.activeAssessmentsCount).toBeUndefined();
    expect(profile.employeeId).toBeUndefined();
  });

  it('rejects a profile without a name', async () => {
    server.use(
      http.get('*/api/v1/users/me/profile', () =>
        HttpResponse.json({ email: 'ana.rojas@jala.university', role: 'x' })
      )
    );

    const failure: unknown = await getMyProfile(client, signal).catch(
      (error: unknown) => error
    );
    expect(failure).toBeInstanceOf(ApiError);
  });

  it('reads a professional profile with no subjects or courses as empty lists', async () => {
    server.use(
      http.get('*/api/v1/users/me/professional-profile', () =>
        HttpResponse.json({
          position: null,
          faculty: 'Engineering',
          officeHours: null,
          subjectsTaught: null,
        })
      )
    );

    const profile = await getMyProfessionalProfile(client, signal);

    expect(profile).toEqual({
      position: null,
      faculty: 'Engineering',
      officeHours: null,
      subjectsTaught: [],
      courses: [],
    });
  });
});
