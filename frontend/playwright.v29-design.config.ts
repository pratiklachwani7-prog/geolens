import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/v29',
  testMatch: 'concepts.spec.ts',
  workers: 1,
  timeout: 60000,
  reporter: [
    ['list'],
    ['json', { outputFile: '../docs/evidence/v29/concepts.json' }],
  ],
  use: { baseURL: 'http://127.0.0.1:4180', serviceWorkers: 'block' },
  webServer: {
    command: 'npx vite .. --host 127.0.0.1 --port 4180 --strictPort',
    url: 'http://127.0.0.1:4180/docs/design/v29/concepts.html',
    reuseExistingServer: false,
  },
});
