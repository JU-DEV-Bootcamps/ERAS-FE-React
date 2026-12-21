// Which E2E mode is running (change 727). The mode comes from the configuration, never from a tag:
// e2e/playwright.fullstack.config.ts sets E2E_MODE=fullstack, which the worker processes inherit;
// e2e/playwright.config.ts (the mocked mode) sets nothing.
import { fileURLToPath } from 'node:url';

import type { Role } from './roles';

export function isFullStack(): boolean {
  return process.env['E2E_MODE'] === 'fullstack';
}

/** Where the full-stack setup saves the browser state of `role` (git-ignored, regenerated on every run). */
export function authFile(role: Role): string {
  return fileURLToPath(new URL(`../.auth/${role}.json`, import.meta.url));
}
