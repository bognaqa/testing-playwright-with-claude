import { mkdirSync, writeFileSync } from 'fs';
import { test as setup, expect } from '../../fixtures/pages';
import { AUTH_DIR, STORAGE_STATE, USER_DATA } from '../../utils/authPaths';
import { createUser, fullName } from '../../utils/userData';

/**
 * Runs once before the e2e tests: registers a fresh account, logs in and saves the session
 * (JWT in localStorage) so every test can start already authenticated.
 * The site does not let users delete their own account, so there is no teardown.
 */
setup('authenticate', async ({ page, registerPage, loginPage, accountPage }) => {
  const user = createUser();

  await registerPage.open();
  await registerPage.fillForm(user);
  await registerPage.submit();
  await expect(loginPage.heading).toBeVisible();

  await loginPage.login(user.email, user.password);
  await expect(accountPage.title).toHaveText('My account');
  await expect(accountPage.header.userMenu).toContainText(fullName(user));

  mkdirSync(AUTH_DIR, { recursive: true });
  writeFileSync(USER_DATA, JSON.stringify(user, null, 2));
  await page.context().storageState({ path: STORAGE_STATE });
});
