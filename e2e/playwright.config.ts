// Playwright configuration of the MOCKED E2E mode (change 727): `npm run e2e`.
// The production build is served by `vite preview` on 5173; the API is answered by MSW handlers and Keycloak by a
// fake (e2e/fixtures/), so no backend and no Keycloak are needed. The strategy is in e2e/README.md.
import { defineConfig, devices } from '@playwright/test';

const PORT = 5173;

// Firefox is optional (it needs `npx playwright install --with-deps firefox`), and Playwright has no "default
// project" setting, so the Firefox project exists only when the command asks for it: `npm run e2e -- --project=firefox`.
// The decision is kept in an environment variable because the worker processes load this file again and inherit
// the environment of the main process, not its arguments. Only the main process decides (Playwright sets
// TEST_WORKER_INDEX in workers), and it always writes 1 or 0, so a value left in the shell never turns Firefox on.
if (process.env['TEST_WORKER_INDEX'] === undefined) {
  const askedForFirefox = process.argv.some(
    (arg, index, args) =>
      arg === '--project=firefox' ||
      (arg === '--project' && args[index + 1] === 'firefox')
  );
  process.env['E2E_FIREFOX'] = askedForFirefox ? '1' : '0';
}

export default defineConfig({
  testDir: '.',
  // Output stays at the package root, where .gitignore expects it.
  outputDir: '../test-results',
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: '../playwright-report' }],
  ],
  forbidOnly: true,
  fullyParallel: true,
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    trace: 'retain-on-failure',
    video: 'off',
  },
  webServer: {
    // Always the production build, never a running `npm run dev`: a busy port stops the run with a clear message.
    command: `npm run build && npx vite preview --port ${String(PORT)} --strictPort`,
    cwd: '..',
    url: `http://localhost:${String(PORT)}/config.json`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ...(process.env['E2E_FIREFOX'] === '1'
      ? [{ name: 'firefox', use: { ...devices['Desktop Firefox'] } }]
      : []),
  ],
});
