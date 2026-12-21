// Smoke test of Home (change 727): every kind of user signs in and reaches Home with the sections of its role.
// It checks what each role sees, never data values, so it holds in both modes (mocked data, or an empty
// full-stack database). E2E tests carry no AC key: the ACs of Home are proven by its unit tests.
import { expect, test } from './fixtures/test';
import type { Role } from './fixtures/roles';

const SMOKE = { tag: ['@smoke', '@home', '@readonly'] };

/** The ERAS roles and whether Home shows them Connected Services (only Administrator and Officer). */
const ERAS_ROLES: { role: Role; connectedServices: boolean }[] = [
  { role: 'administrator', connectedServices: true },
  { role: 'officer', connectedServices: true },
  { role: 'professional', connectedServices: false },
];

test.describe('Home', SMOKE, () => {
  for (const { role, connectedServices } of ERAS_ROLES) {
    test.describe(`as ${role}`, () => {
      test.use({ role });

      test('reaches Home with the sections of its role', async ({ page }) => {
        await page.goto('/');

        await expect(page).toHaveURL(/\/home$/);
        await expect(
          page.getByRole('heading', { name: 'Overview' })
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { name: 'Recent Alerts' })
        ).toBeVisible();
        await expect(
          page.getByRole('heading', { name: 'Connected Services' })
        ).toHaveCount(connectedServices ? 1 : 0);
        await expect(page.getByRole('progressbar')).toHaveCount(0);
        await expect(page.getByRole('alert')).toHaveCount(0);
      });
    });
  }

  test.describe('as guest', () => {
    test.use({ role: 'guest' });

    // Known bug: the app retries the backend's 403 three times with backoff (TanStack Query's default in
    // src/app/AppProviders.tsx), so a Guest sees spinners for about 7 seconds before the empty sections. The unit
    // tests turn retries off, so only E2E shows it. Follow-up: proposal of change 727, "Do not retry 4xx answers".
    const RETRIED_403_TIMEOUT = 15_000;

    test('sees Home with empty sections and no error', async ({ page }) => {
      await page.goto('/');

      await expect(page).toHaveURL(/\/home$/);
      await expect(
        page.getByRole('heading', { name: 'Overview' })
      ).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'Recent Alerts' })
      ).toBeVisible();
      // Back to the default wait once the follow-up is fixed (the test below then reports it).
      await expect(page.getByRole('progressbar')).toHaveCount(0, {
        timeout: RETRIED_403_TIMEOUT,
      });
      await expect(page.getByRole('article')).toHaveCount(0);
      await expect(page.getByRole('table')).toHaveCount(0);
      await expect(page.getByRole('alert')).toHaveCount(0);
      await expect(
        page.getByRole('heading', { name: 'Connected Services' })
      ).toHaveCount(0);
    });

    test('stops loading within the default wait', async ({ page }) => {
      await page.goto('/');

      // What must work regardless of the bug: a failure here is a real regression, reported as a failure.
      await expect(page).toHaveURL(/\/home$/);
      await expect(
        page.getByRole('heading', { name: 'Overview' })
      ).toBeVisible();

      // Only the wait below is expected to fail while the bug above exists (test.fail() applies from here on).
      // When the follow-up is fixed, Playwright reports "expected to fail, but passed", and whoever fixed it
      // removes this line and the longer wait of the test above.
      test.fail(
        true,
        'v3 retries 403 answers for about 7 s; follow-up "Do not retry 4xx answers" (change 727)'
      );
      await expect(page.getByRole('progressbar')).toHaveCount(0);
    });
  });
});
