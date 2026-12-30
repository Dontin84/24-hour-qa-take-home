import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for the 24-Hour QA Take-Home.
 * Separates Web E2E tests (Sauce Demo) and API tests (JSONPlaceholder + HTTPBin)
 * so both run together with a single `npm test` command and require zero secrets.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    viewport: { width: 1280, height: 800 },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'web-chromium',
      testMatch: /tests\/web\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.saucedemo.com',
      },
    },
    {
      name: 'api',
      testMatch: /tests\/api\/.*\.spec\.ts/,
      use: {
        extraHTTPHeaders: {
          Accept: 'application/json',
        },
      },
    },
  ],
});
