import { defineConfig } from '@playwright/test';
import base from './playwright.config';
export default defineConfig({
  ...base,
  testDir: 'tests/v29',
  testMatch: 'baseline.spec.ts',
  workers: 1,
  reporter: [
    ['list'],
    ['json', { outputFile: '../docs/evidence/v29/baseline.json' }],
  ],
  use: { ...base.use, serviceWorkers: 'block' },
});
