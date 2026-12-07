import { defineConfig, devices } from '@playwright/test';
import { STORAGE_STATE } from './utils/authPaths';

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
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL: 'https://automationexercise.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    // Logs in once and saves the session to STORAGE_STATE.
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /auth\.setup\.ts/,
      teardown: 'cleanup',
      use: { ...devices['Desktop Chrome'] },
    },
    // Runs after every project that depends on 'setup' has finished.
    {
      name: 'cleanup',
      testDir: './tests/setup',
      testMatch: /auth\.teardown\.ts/,
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
    },
    {
      name: 'e2e-chromium',
      testDir: './tests/e2e',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
    },

    // The site is ad-heavy, so we start with a single browser.
    // Enable more once the suite is stable.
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
