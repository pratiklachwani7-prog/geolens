import { defineConfig } from '@playwright/test';
import regression from './playwright.v23.config';
export default defineConfig({
  ...regression,
  reporter: [
    ['list'],
    ['json', { outputFile: '../docs/evidence/multilayer-browser.json' }],
  ],
});
