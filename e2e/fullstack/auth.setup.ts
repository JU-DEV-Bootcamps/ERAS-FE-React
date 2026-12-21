// Setup project of the full-stack mode (e2e/playwright.fullstack.config.ts). It runs before the `fullstack`
// project and never in the mocked mode. If it fails, Playwright runs none of the full-stack tests.
// Change 727: first the checks of the local stack (task 3.4), then one login per role through the real Keycloak
// form (task 3.5). Each login saves the browser state in e2e/.auth/<role>.json (git-ignored, rewritten on every
// run). That state holds only the Keycloak session cookie: the app keeps its tokens in memory (ADR-0013), so each
// test still goes through the login redirect, which Keycloak completes without the form.
import { expect, test as setup } from '@playwright/test';

import { e2eBackendUrl } from '../backend-url';
import { authFile } from '../fixtures/mode';
import { ROLES, type Role } from '../fixtures/roles';
import { runtimeConfig } from '../fixtures/runtime-config';
import {
  assertBackendAnswers401,
  assertKeycloakAnswers,
  assertLocalhostOnly,
} from './stack-checks';

// In order: a failed check skips every login.
setup.describe.configure({ mode: 'serial' });

setup('check the local stack', async ({ baseURL }) => {
  const appUrl = baseURL ?? '';
  const backendUrl = e2eBackendUrl();
  const { url: keycloakUrl, realm } = runtimeConfig.keycloak;

  // First, with no network call: never talk to anything that is not this machine.
  assertLocalhostOnly({
    'the app (baseURL)': appUrl,
    E2E_BACKEND_URL: backendUrl,
    'the Keycloak URL of public/config.json': keycloakUrl,
  });
  await assertKeycloakAnswers(keycloakUrl, realm);
  await assertBackendAnswers401(appUrl, backendUrl);
});

/** The seed user of `role` from the environment (e2e/.env.e2e or the shell). Never printed. */
function credentialsOf(role: Role): { username: string; password: string } {
  const prefix = `E2E_${role.toUpperCase()}`;
  const username = process.env[`${prefix}_USERNAME`];
  const password = process.env[`${prefix}_PASSWORD`];
  if (!username || !password) {
    throw new Error(
      `Set ${prefix}_USERNAME and ${prefix}_PASSWORD (copy e2e/.env.e2e.sample to e2e/.env.e2e and fill it in).`
    );
  }
  return { username, password };
}

for (const role of ROLES) {
  setup(`log in as ${role}`, async ({ page }) => {
    const { username, password } = credentialsOf(role);

    // The app sends an anonymous visitor to the Keycloak login form. The ids are the form's stable ones: its
    // labels change with the realm settings ("Email", "Username or email") and the language.
    await page.goto('/');
    await page.locator('#username').fill(username);
    // Not fill(): the HTML report titles that step `Fill "<value>"`, which would store the password in
    // playwright-report/. Setting the value through the page shows only "Evaluate" there. Keycloak's form is plain
    // HTML, so it submits the field's value.
    await page.locator('#password').evaluate((input, value) => {
      (input as HTMLInputElement).value = value;
    }, password);
    await page.locator('#kc-login').click();

    await expect(page, `the login of ${role} did not reach Home`).toHaveURL(
      /\/home$/
    );
    await page.context().storageState({ path: authFile(role) });
  });
}
