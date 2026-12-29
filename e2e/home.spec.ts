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

    test('sees Home with empty sections and no error', async ({ page }) => {
      await page.goto('/');

      await expect(page).toHaveURL(/\/home$/);
      await expect(
        page.getByRole('heading', { name: 'Overview' })
      ).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'Recent Alerts' })
      ).toBeVisible();
      await expect(page.getByRole('progressbar')).toHaveCount(0);
      await expect(page.getByRole('article')).toHaveCount(0);
      await expect(page.getByRole('table')).toHaveCount(0);
      await expect(page.getByRole('alert')).toHaveCount(0);
      await expect(
        page.getByRole('heading', { name: 'Connected Services' })
      ).toHaveCount(0);
    });

    test('stops loading within the default wait', async ({ page }) => {
      await page.goto('/');

      await expect(page).toHaveURL(/\/home$/);
      await expect(
        page.getByRole('heading', { name: 'Overview' })
      ).toBeVisible();

      await expect(page.getByRole('progressbar')).toHaveCount(0);
    });
  });
});
