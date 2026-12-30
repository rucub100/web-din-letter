// @ts-check
import { defineConfig, devices } from '@playwright/test';

const BASE_URL = 'http://127.0.0.1:4173/web-din-letter/';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: BASE_URL,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: 'node tests/server.js',
    url: BASE_URL,
    reuseExistingServer: !process.env['CI'],
  },
});
