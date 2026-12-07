import { mkdirSync, writeFileSync } from 'fs';
import { test as setup, expect } from '../../fixtures/pages';
import { AUTH_DIR, STORAGE_STATE, USER_DATA } from '../../utils/authPaths';
import { createUser } from '../../utils/userData';

/**
 * Runs once before the e2e tests: creates a fresh account, which leaves the browser
 * logged in, and saves that session so every test can start already authenticated.
 * The account is deleted afterwards by auth.teardown.ts.
 */
setup('authenticate', async ({ page, homePage, loginPage, signupPage }) => {
  const user = createUser();

  await homePage.open();
  await homePage.header.goToLogin();
  await loginPage.startSignup(user.name, user.email);
  await expect(signupPage.heading).toBeVisible();
  await signupPage.fillAccountDetails(user);
  await signupPage.submit();
  await expect(signupPage.accountCreatedMessage).toBeVisible();
  await signupPage.continueAfterConfirmation();
  await expect(signupPage.header.loggedInAs).toContainText(user.name);

  mkdirSync(AUTH_DIR, { recursive: true });
  writeFileSync(USER_DATA, JSON.stringify(user, null, 2));
  await page.context().storageState({ path: STORAGE_STATE });
});
