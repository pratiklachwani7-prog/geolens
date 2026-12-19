import { defineConfig } from '@playwright/test';
import compatibility from './playwright.compat.config';
export default defineConfig({
  ...compatibility,
  grepInvert: /responsive visual matrix/,
  reporter: [
    ['list'],
    ['json', { outputFile: '../docs/evidence/v23-regression.json' }],
  ],
});
