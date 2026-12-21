import { defineConfig } from '@playwright/test';
import base from './playwright.compat.config';

export default defineConfig({
  ...base,
  testMatch:
    /(?:usability|navigation-v21|viewport-flow|reorder-v22|workspace|workspaces-v2|multilayer-groups|multilayer-railway|real-railway|real-railway-accessibility|real-railway-recovery)\.spec\.ts/,
  reporter: [
    ['list'],
    ['json', { outputFile: '../docs/evidence/usability-browser.json' }],
  ],
});
