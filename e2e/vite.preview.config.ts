import { mergeConfig } from 'vitest/config';

import baseConfig from '../vite.config.ts';
import { e2eBackendUrl } from './backend-url.ts';

// Full-stack E2E only (change 727): the same app and build as vite.config.ts; only the preview's /api proxy
// points at the E2E backend instance (port 5080, on the E2E database), never at a developer's own backend.
// E2E_BACKEND_URL is read here, by the preview server, so it never reaches the built app in dist/.

// Vite loads a config file's default export (the no-default-export rule covers src/ only).
export default mergeConfig(baseConfig, {
  preview: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': { target: e2eBackendUrl(), changeOrigin: true },
    },
  },
});
