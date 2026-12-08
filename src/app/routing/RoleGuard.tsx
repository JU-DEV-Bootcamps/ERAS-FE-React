import type { ReactNode } from 'react';
import { Navigate } from 'react-router';

import { canOpen, type RoleKey } from '../../core/auth/access';
import { useSession } from '../session';

/**
 * Renders its page only for a user with one of `roles` whose role is not in `excludedRoles`; sends anyone else to
 * "access denied" without rendering the page, so it requests nothing (design D2).
 */
export function RoleGuard({
  roles,
  excludedRoles = [],
  children,
}: {
  roles: readonly RoleKey[];
  excludedRoles?: readonly RoleKey[] | undefined;
  children: ReactNode;
}) {
  const session = useSession();
  if (!canOpen(session.roles, roles, excludedRoles, session.roleNames)) {
    return <Navigate to="/access-denied" replace />;
  }
  return children;
}
