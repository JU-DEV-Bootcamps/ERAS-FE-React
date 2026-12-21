// The `test` and `expect` every E2E spec imports (change 727). The same spec runs in both modes:
//   - mocked (`npm run e2e`): the fake Keycloak of ./fake-keycloak.ts signs in the role's synthetic user, and the
//     `network` fixture answers the API with MSW handlers (./mocked.ts) through @msw/playwright;
//   - full stack (`npm run e2e:fullstack`): the browser starts with the role's saved state (e2e/.auth/<role>.json,
//     the real Keycloak session the setup project created), and the real E2E backend answers. Nothing is faked.
// The `role` option picks who signs in (`test.use({ role: 'officer' })`, administrator by default).
import { defineNetworkFixture, type NetworkFixture } from '@msw/playwright';
import { test as base } from '@playwright/test';
import type { AnyHandler } from 'msw';

import { useFakeKeycloak } from './fake-keycloak';
import { defaultHandlers, fakeUsers } from './mocked';
import { authFile, isFullStack } from './mode';
import { DEFAULT_ROLE, type Role } from './roles';

interface E2EFixtures {
  role: Role;
  /** Mocked mode only: the MSW handlers a test starts with. */
  handlers: AnyHandler[];
  /** Mocked mode only: `network.use(...)` changes an answer for one test. */
  network: NetworkFixture;
  signIn: undefined;
}

/** In full stack nothing is mocked: a spec that tries to change an answer stops with this message. */
const noNetworkInFullStack = new Proxy({} as NetworkFixture, {
  get() {
    throw new Error(
      'The network fixture (MSW) exists only in the mocked mode: a full-stack test cannot change API answers.'
    );
  },
});

export const test = base.extend<E2EFixtures>({
  role: [DEFAULT_ROLE, { option: true }],
  // Full stack: the role's real Keycloak session; mocked: Playwright's default (an empty state).
  storageState: async ({ role, storageState }, use) => {
    await use(isFullStack() ? authFile(role) : storageState);
  },
  handlers: [
    async ({ role }, use) => {
      await use(defaultHandlers(role));
    },
    { option: true },
  ],
  signIn: [
    async ({ page, role }, use) => {
      if (!isFullStack()) {
        await useFakeKeycloak(page, fakeUsers[role]);
      }
      await use(undefined);
    },
    { auto: true },
  ],
  network: [
    async ({ context, handlers }, use) => {
      if (isFullStack()) {
        await use(noNetworkInFullStack);
        return;
      }
      const network = defineNetworkFixture({ context, handlers });
      await network.enable();
      await use(network);
      await network.disable();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
