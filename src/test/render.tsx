// Renders the real route table of v3 inside every provider of the app, for screen tests. HTTP goes to MSW;
// unless a test passes its own client, the query client never retries, so a failed request shows its error at once.
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { AppProviders } from '../app/AppProviders';
import { createQueryClient } from '../app/query-client';
import { appRoutes, buildRouteObjects } from '../app/routing/routes';
import { SessionProvider, type Session } from '../app/session';
import { theme } from '../app/theme';
import { createHttpClient } from '../core/http/http';
import { initI18n } from '../core/i18n/i18n';

/** The query client of the app, with its retry policy; a feature's test cannot import it from `src/app` (ADR-0015). */
export { createQueryClient };

export const roleNames = {
  administrator: 'ERAS Administrator',
  officer: 'ERAS Student Services Officer',
  professional: 'ERAS Professional',
};

interface RenderOptions {
  /** The Keycloak role names of the user; an empty list is a Guest. */
  roles: readonly string[];
  path?: string;
  userId?: string;
  /** The name shown in the header and the user menu. */
  userName?: string;
  /** The session's logout; a test passes a spy to see it run. */
  logout?: () => Promise<void>;
  /** The client of server state; a test that needs the app's real retry policy passes `createQueryClient()`. */
  queryClient?: QueryClient;
}

export async function renderWithProviders({
  roles,
  path = '/',
  userId = 'user-1',
  userName = 'Test User',
  logout = () => Promise.resolve(),
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  }),
}: RenderOptions) {
  const session: Session = {
    userId,
    userName,
    roles,
    roleNames,
    logout,
  };
  const httpClient = createHttpClient({
    getToken: () => Promise.resolve('test-token'),
    login: () => Promise.resolve(),
  });
  const router = createMemoryRouter(buildRouteObjects(appRoutes), {
    initialEntries: [path],
  });
  const i18n = await initI18n();
  const result = render(
    <AppProviders i18n={i18n} httpClient={httpClient} queryClient={queryClient}>
      <SessionProvider session={session}>
        <RouterProvider router={router} />
      </SessionProvider>
    </AppProviders>
  );
  // The router lets a test read the current address (router.state.location.pathname).
  return { ...result, router };
}

/** Renders one component inside the v3 theme only, for a component test that needs no route, text or server. */
export function renderWithTheme(ui: ReactNode) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}
