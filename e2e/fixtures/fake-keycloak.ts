// Fake Keycloak for the mocked E2E mode (change 727). Playwright answers the two Keycloak endpoints keycloak-js
// calls, so the production build logs in with no Keycloak running and no test code in the app:
//   1. .../protocol/openid-connect/auth  → redirects back to the app with a fake code and the request's state;
//   2. .../protocol/openid-connect/token → returns unsigned tokens for the user under test.
// keycloak-js 26 does not verify token signatures; it only checks that the id token's `nonce` is the one it sent
// in step 1, so the fake id token copies it. These tokens are useless against the real backend.
import type { Page, Route } from '@playwright/test';

import { runtimeConfig } from './runtime-config';

/** The user the fake Keycloak signs in. */
export interface FakeUser {
  sub: string;
  givenName: string;
  familyName: string;
  /** Roles of the roles resource (`resource_access[rolesResource].roles`); empty for a user with no ERAS role. */
  roles: readonly string[];
}

const TOKEN_LIFETIME_SECONDS = 300;

function base64Url(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

/** An unsigned JWT: keycloak-js only decodes the payload. */
function unsignedJwt(payload: Record<string, unknown>): string {
  return `${base64Url({ alg: 'none', typ: 'JWT' })}.${base64Url(payload)}.fake-signature`;
}

function realmUrl(): string {
  const { url, realm } = runtimeConfig.keycloak;
  return `${url.replace(/\/$/, '')}/realms/${encodeURIComponent(realm)}`;
}

/** Makes `page` log in as `user` through a fake Keycloak. Call it before the first `page.goto`. */
export async function useFakeKeycloak(
  page: Page,
  user: FakeUser
): Promise<void> {
  const oidc = `${realmUrl()}/protocol/openid-connect`;
  let nonce = '';

  // Any other Keycloak call (logout, account) never reaches a real server. Playwright tries the last registered
  // route first, so this catch-all goes first and the two endpoints below take precedence over it.
  await page.route(
    `${runtimeConfig.keycloak.url.replace(/\/$/, '')}/**`,
    route => route.fulfill({ status: 404, body: 'Not faked in E2E' })
  );

  await page.route(`${oidc}/auth?**`, async (route: Route) => {
    const params = new URL(route.request().url()).searchParams;
    nonce = params.get('nonce') ?? '';
    const redirectUri = params.get('redirect_uri') ?? '';
    const callback = new URLSearchParams({
      state: params.get('state') ?? '',
      session_state: 'fake-session',
      code: 'fake-code',
    });
    // keycloak-js asks for response_mode=fragment by default.
    await route.fulfill({
      status: 302,
      headers: { location: `${redirectUri}#${callback.toString()}` },
    });
  });

  await page.route(`${oidc}/token`, async (route: Route) => {
    const now = Math.floor(Date.now() / 1000);
    const common = {
      iss: realmUrl(),
      sub: user.sub,
      iat: now,
      exp: now + TOKEN_LIFETIME_SECONDS,
      azp: runtimeConfig.keycloak.clientId,
      session_state: 'fake-session',
    };
    const name = `${user.givenName} ${user.familyName}`.trim();
    const profile = {
      given_name: user.givenName,
      family_name: user.familyName,
      name,
      preferred_username: name,
    };
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        access_token: unsignedJwt({
          ...common,
          ...profile,
          typ: 'Bearer',
          resource_access: {
            [runtimeConfig.rolesResource]: { roles: [...user.roles] },
          },
        }),
        id_token: unsignedJwt({ ...common, ...profile, typ: 'ID', nonce }),
        refresh_token: unsignedJwt({ ...common, typ: 'Refresh' }),
        token_type: 'Bearer',
        expires_in: TOKEN_LIFETIME_SECONDS,
        refresh_expires_in: TOKEN_LIFETIME_SECONDS,
        scope: 'openid profile email',
      }),
    });
  });
}
