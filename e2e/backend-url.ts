// Where the full-stack preview sends /api (change 727): the E2E backend instance on 5080 unless E2E_BACKEND_URL
// says otherwise. Read by e2e/vite.preview.config.ts and by the stack checks, so both always agree.
export const DEFAULT_E2E_BACKEND_URL = 'http://localhost:5080';

export function e2eBackendUrl(): string {
  return process.env['E2E_BACKEND_URL'] ?? DEFAULT_E2E_BACKEND_URL;
}
