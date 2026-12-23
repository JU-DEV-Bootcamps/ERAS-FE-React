// Smoke test of User Manuals (change 706): every kind of user, Guest included, finds the entry in the side menu
// and opens the page without an error. It checks what each role sees, never the manuals themselves, so it holds in
// both modes (mocked data, or the manuals folder of the local stack). E2E tests carry no AC key: the ACs of the
// page are proven by its unit tests.
import { expect, test } from './fixtures/test';
import { ROLES } from './fixtures/roles';

const SMOKE = { tag: ['@smoke', '@user-manuals', '@readonly'] };

test.describe('User Manuals', SMOKE, () => {
  for (const role of ROLES) {
    test.describe(`as ${role}`, () => {
      test.use({ role });

      test('opens the page from the side menu', async ({ page }) => {
        await page.goto('/');

        await page
          .getByRole('navigation', { name: 'Main menu' })
          .getByRole('link', { name: 'User Manuals' })
          .click();

        await expect(page).toHaveURL(/\/user-manuals$/);
        await expect(
          page.getByRole('banner').getByRole('heading', {
            name: 'User Manuals',
          })
        ).toBeVisible();
        await expect(page.getByRole('progressbar')).toHaveCount(0);
        await expect(page.getByRole('alert')).toHaveCount(0);
      });
    });
  }
});
