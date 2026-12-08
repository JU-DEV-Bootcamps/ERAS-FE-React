import type { AppConfig } from '../config/config';

export type RoleNames = AppConfig['roleNames'];
/** An ERAS role, named by its key; the Keycloak name comes from the runtime configuration. */
export type RoleKey = keyof RoleNames;

/**
 * Whether a user with these Keycloak roles may open a route that requires any of `required`.
 * A route without roles is open to every authenticated user; the Administrator passes every check
 * (AGENTS.md section 4.3).
 */
export function canAccess(
  userRoles: readonly string[],
  required: readonly RoleKey[],
  roleNames: RoleNames
): boolean {
  if (required.length === 0) return true;
  if (userRoles.includes(roleNames.administrator)) return true;
  return required.some(role => userRoles.includes(roleNames[role]));
}

/** The role that decides what a user sees: an ERAS role key, or 'guest' for a user with none. */
export type PrimaryRole = RoleKey | 'guest';

/**
 * The one role a user counts as when they hold several, in v2's order: Administrator, Officer, Professional,
 * else Guest (v2's UserDataService.getUserRole).
 */
export function primaryRole(
  userRoles: readonly string[],
  roleNames: RoleNames
): PrimaryRole {
  if (userRoles.includes(roleNames.administrator)) return 'administrator';
  if (userRoles.includes(roleNames.officer)) return 'officer';
  if (userRoles.includes(roleNames.professional)) return 'professional';
  return 'guest';
}

/** Whether a user may open a route: they pass its `required` roles and their primary role is not `excluded`. */
export function canOpen(
  userRoles: readonly string[],
  required: readonly RoleKey[],
  excluded: readonly RoleKey[],
  roleNames: RoleNames
): boolean {
  return (
    canAccess(userRoles, required, roleNames) &&
    !isExcluded(userRoles, excluded, roleNames)
  );
}

/** Whether a route that excludes `excluded` keeps this user out, judged by their primary role. */
export function isExcluded(
  userRoles: readonly string[],
  excluded: readonly RoleKey[],
  roleNames: RoleNames
): boolean {
  const role = primaryRole(userRoles, roleNames);
  return role !== 'guest' && excluded.includes(role);
}
