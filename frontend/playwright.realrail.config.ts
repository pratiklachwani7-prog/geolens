import { defineConfig } from '@playwright/test';
import compatibility from './playwright.compat.config';
export default defineConfig({
  ...compatibility,
  grepInvert:
    /responsive visual matrix|representative1000|mixed1000|measures 1000/,
  reporter: [
    ['list'],
    ['json', { outputFile: '../docs/evidence/real-railway-browser.json' }],
  ],
});
