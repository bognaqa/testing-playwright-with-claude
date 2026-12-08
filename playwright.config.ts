import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'fs';
import { STORAGE_STATE } from './utils/authPaths';

// Test account credentials: from .env locally (see .env.example), from repository secrets on CI.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  // On CI: inline annotations on the PR + an HTML report uploaded as an artifact.
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    // CI points this at the local Docker instance (see .github/workflows/playwright.yml).
    baseURL: process.env.BASE_URL ?? 'https://practicesoftwaretesting.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    // Registers a fresh user, logs in once and saves the session to STORAGE_STATE.
    // No teardown: the site does not let users delete their own account.
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'e2e-chromium',
      testDir: './tests/e2e',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
    },

    // We start with a single browser. Enable more once the suite is stable.
    // {
    //   name: 'e2e-firefox',
    //   testDir: './tests/e2e',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'e2e-webkit',
    //   testDir: './tests/e2e',
    //   use: { ...devices['Desktop Safari'] },
    // },

    // API tests will live in ./tests/api as a separate project.
  ],
});
