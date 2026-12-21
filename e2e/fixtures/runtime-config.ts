// The runtime configuration the build serves (public/config.json), read by both E2E modes (change 727): the fake
// Keycloak of the mocked mode and the stack checks of the full-stack mode.
import { readFileSync } from 'node:fs';

/** The parts of public/config.json the E2E code needs. */
export interface RuntimeConfig {
  keycloak: { url: string; realm: string; clientId: string };
  rolesResource: string;
  roleNames: { administrator: string; officer: string; professional: string };
}

export const runtimeConfig = JSON.parse(
  readFileSync(new URL('../../public/config.json', import.meta.url), 'utf8')
) as RuntimeConfig;
