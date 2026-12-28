// The data of the MOCKED E2E mode (change 727): the synthetic user of each role and the MSW handlers the
// `network` fixture of ./test.ts starts with. The app in dist/ stays unchanged (no Service Worker, no MSW code in
// the build). The default handlers are the ones the unit tests already use (src/features/*/test-handlers.ts):
// one source of fake data for both kinds of test.
import { http, HttpResponse, type AnyHandler } from 'msw';

import { accountHandlers } from '../../src/features/account-information/test-handlers';
import { homeHandlers } from '../../src/features/home/test-handlers';
import { manualsHandler } from '../../src/features/user-manuals/test-handlers';
import type { FakeUser } from './fake-keycloak';
import { runtimeConfig } from './runtime-config';
import type { Role } from './roles';

const { roleNames } = runtimeConfig;

/** The synthetic user of each role (E2E prefix, change 727 strategy). Role names come from public/config.json. */
export const fakeUsers: Record<Role, FakeUser> = {
  administrator: {
    sub: 'e2e-administrator',
    givenName: 'E2E',
    familyName: 'Administrator',
    roles: [roleNames.administrator],
  },
  officer: {
    sub: 'e2e-officer',
    givenName: 'E2E',
    familyName: 'Officer',
    roles: [roleNames.officer],
  },
  professional: {
    sub: 'e2e-professional',
    givenName: 'E2E',
    familyName: 'Professional',
    roles: [roleNames.professional],
  },
  guest: { sub: 'e2e-guest', givenName: 'E2E', familyName: 'Guest', roles: [] },
};

/**
 * Any API call no handler answers fails with 501 instead of leaving the browser: without it, the preview proxy
 * would send it to whatever listens on the backend port, and the test would depend on it.
 */
const notMocked = http.all('*/api/*', ({ request }) =>
  HttpResponse.json(
    {
      title: 'Not mocked in E2E',
      detail: `${request.method} ${new URL(request.url).pathname}`,
    },
    { status: 501 }
  )
);

/** The backend's 403 Problem Details for a user its policy refuses. */
const refused = () =>
  HttpResponse.json(
    { title: 'Forbidden', status: 403, detail: 'Forbidden' },
    { status: 403 }
  );

/**
 * The Home endpoints the backend refuses to each role, as its policies say (ERAS-BE controllers): `AnyErasRole`
 * for dashboard/kpis and evaluations/alerts, `AdminOrOfficer` for configurations, service-providers and
 * cosmic-latte. Without them the mocked Guest would see data the real backend never gives it.
 */
function refusalsFor(role: Role): AnyHandler[] {
  const adminOrOfficer = [
    http.get('*/api/v1/configurations/:userId', refused),
    http.get('*/api/v1/service-providers', refused),
    http.get('*/api/v1/cosmic-latte/*', refused),
  ];
  switch (role) {
    case 'guest':
      return [
        http.get('*/api/v1/dashboard/kpis', refused),
        http.get('*/api/v1/evaluations/alerts', refused),
        ...adminOrOfficer,
      ];
    case 'professional':
      return adminOrOfficer;
    case 'administrator':
    case 'officer':
      return [];
  }
}

/**
 * The answers a mocked test starts with for `role`: the role's refusals first (MSW uses the first handler that
 * matches), then the shared handlers, then the catch-all. A test changes one with `network.use(...)`.
 */
export function defaultHandlers(role: Role): AnyHandler[] {
  return [
    ...refusalsFor(role),
    ...homeHandlers,
    ...accountHandlers(),
    manualsHandler(),
    notMocked,
  ];
}
