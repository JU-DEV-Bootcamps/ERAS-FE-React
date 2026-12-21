// Playwright configuration of the FULL-STACK E2E mode (change 727): `npm run e2e:fullstack`, on demand only.
// The same production build and port as the mocked mode, but the preview proxies /api to the E2E backend instance
// (e2e/vite.preview.config.ts, E2E_BACKEND_URL) and the login goes through the real local Keycloak.
// The `setup` project checks the local stack and logs in once per role; the `fullstack` project runs after it.
// The mocked mode (`npm run e2e`) never runs the setup: its default test match does not include *.setup.ts.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { defineConfig, devices } from '@playwright/test';

import mockedConfig from './playwright.config';

const PORT = 5173;

// The fixtures of e2e/fixtures/test.ts read the mode from here; the worker processes inherit it.
process.env['E2E_MODE'] = 'fullstack';

// The seed users' credentials (variable names in e2e/.env.e2e.sample). The file is git-ignored and optional:
// the variables can also come from the shell. Values already set in the shell are kept.
const envFile = fileURLToPath(new URL('./.env.e2e', import.meta.url));
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

export default defineConfig({
  ...mockedConfig,
  webServer: {
    command: `npm run build && npx vite preview --config e2e/vite.preview.config.ts --port ${String(PORT)} --strictPort`,
    cwd: '..',
    url: `http://localhost:${String(PORT)}/config.json`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'setup',
      testMatch: /fullstack[\\/].*\.setup\.ts$/,
      // No trace: a trace would record the passwords typed into the Keycloak form.
      use: { ...devices['Desktop Chrome'], trace: 'off' },
    },
    {
      name: 'fullstack',
      testMatch: /.*\.spec\.ts$/,
      dependencies: ['setup'],
      // No trace either: a full-stack trace stores the network log and cookies, so it would hold the real tokens
      // and the Keycloak session. A screenshot shows what failed without them. To debug locally, ask for a trace
      // for one run (`npm run e2e:fullstack -- --trace on`) and delete it afterwards; never upload it.
      use: {
        ...devices['Desktop Chrome'],
        trace: 'off',
        screenshot: 'only-on-failure',
      },
    },
  ],
});
