import { mkdirSync, writeFileSync } from 'fs';
import { test as setup, expect } from '../../fixtures/pages';
import { AUTH_DIR, STORAGE_STATE, USER_DATA } from '../../utils/authPaths';
import { ensureTestAccount } from '../../utils/testAccount';
import { fullName } from '../../utils/userData';

/**
 * Runs once before the e2e tests: logs in as the dedicated test account (creating it via the API
 * only if it doesn't exist yet) and saves the session (JWT in localStorage), so every test can
 * start already authenticated. No accounts are created on regular runs, so there is no teardown.
 */
setup('authenticate', async ({ page, request, testAccount, loginPage, accountPage }) => {
  const profile = await ensureTestAccount(request, testAccount);

  await loginPage.open();
  await loginPage.login(testAccount.email, testAccount.password);
  await expect(accountPage.title).toHaveText('My account');
  await expect(accountPage.header.userMenu).toContainText(fullName(profile));

  mkdirSync(AUTH_DIR, { recursive: true });
  writeFileSync(USER_DATA, JSON.stringify(profile, null, 2));
  await page.context().storageState({ path: STORAGE_STATE });
});
