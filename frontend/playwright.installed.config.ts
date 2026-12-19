import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import release from './playwright.release.config';
const candidates = [
  {
    name: 'windows-chrome',
    path: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  },
  {
    name: 'windows-edge',
    path: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  },
];
export default defineConfig({
  ...release,
  reporter: [
    ['list'],
    ['json', { outputFile: '../docs/evidence/v23-installed-browser.json' }],
  ],
  projects: candidates
    .filter((x) => existsSync(x.path))
    .map((x) => ({
      name: x.name,
      use: {
        browserName: 'chromium',
        launchOptions: { executablePath: x.path },
      },
    })),
});
