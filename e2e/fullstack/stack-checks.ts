// Checks the full-stack setup runs before any login (change 727, task 3.4). They stop the run with a clear
// message, so full stack can never log in against Stage or production and never fails later with a confusing
// login or API error when part of the local stack is down. Messages hold URLs and statuses only, never a
// credential, a token or a response body.

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const PROBE_TIMEOUT_MS = 5_000;

/** Stops unless every URL points at this machine. */
export function assertLocalhostOnly(urls: Record<string, string>): void {
  for (const [name, url] of Object.entries(urls)) {
    let host: string;
    try {
      host = new URL(url).hostname;
    } catch {
      throw new Error(
        `Full-stack E2E runs against localhost only: ${name} is not a valid URL ("${url}").`
      );
    }
    if (!LOCAL_HOSTS.has(host)) {
      throw new Error(
        `Full-stack E2E runs against localhost only: ${name} is ${url}. ` +
          'Point it at the local stack (see e2e/README.md).'
      );
    }
  }
}

/** The HTTP status of a GET without credentials, or undefined when nothing answers in time. */
async function statusOf(url: string): Promise<number | undefined> {
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    await response.body?.cancel();
    return response.status;
  } catch {
    return undefined;
  }
}

function describe(status: number | undefined): string {
  return status === undefined ? 'no answer' : `status ${String(status)}`;
}

/** Stops unless the local Keycloak serves the realm's OpenID configuration. */
export async function assertKeycloakAnswers(
  keycloakUrl: string,
  realm: string
): Promise<void> {
  const url = `${keycloakUrl.replace(/\/$/, '')}/realms/${realm}/.well-known/openid-configuration`;
  const status = await statusOf(url);
  if (status !== 200) {
    throw new Error(
      `Keycloak did not answer ${url} (${describe(status)}). ` +
        'Start the stack: the local Keycloak with the realm ERAS (see e2e/README.md).'
    );
  }
}

/**
 * Stops unless the backend, reached through the preview's /api proxy, answers a call without a token with 401:
 * that proves the proxy, the E2E backend instance and its authentication are all up.
 */
export async function assertBackendAnswers401(
  appUrl: string,
  backendUrl: string
): Promise<void> {
  const url = `${appUrl.replace(/\/$/, '')}/api/v1/dashboard/kpis`;
  const status = await statusOf(url);
  if (status !== 401) {
    throw new Error(
      `The backend did not answer 401 to ${url} without a token (${describe(status)}; the preview sends /api ` +
        `to ${backendUrl}). Start the stack: the E2E database container and the E2E backend instance ` +
        '(see e2e/README.md).'
    );
  }
}
