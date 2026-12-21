// The four kinds of user the E2E tests sign in as (change 727), shared by the mocked and full-stack modes.
// A spec picks one with `test.use({ role: 'officer' })`; the fixture of each mode does the login.

export const ROLES = [
  'administrator',
  'officer',
  'professional',
  'guest',
] as const;

/** An ERAS role key, or `guest` for a signed-in user with no ERAS role. */
export type Role = (typeof ROLES)[number];

/** The role a test signs in as when it does not choose one. */
export const DEFAULT_ROLE: Role = 'administrator';
