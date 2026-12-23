import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/design',
  workers: 1,
  reporter: [
    ['list'],
    ['json', { outputFile: '../docs/evidence/redesign-prototype.json' }],
  ],
  use: {
    baseURL: 'http://127.0.0.1:4180',
    serviceWorkers: 'block',
    browserName: 'chromium',
  },
  webServer: {
    command: 'python -m http.server 4180 --bind 127.0.0.1 --directory ..',
    url: 'http://127.0.0.1:4180/docs/design/redesign/prototype.html',
    reuseExistingServer: false,
  },
});
