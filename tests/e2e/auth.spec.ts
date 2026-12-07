import { test, expect } from '../../fixtures/pages';
import { createUser } from '../../utils/userData';

// These tests exercise login/registration themselves, so they must NOT reuse the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication', () => {
  test('shows an error for invalid credentials', async ({ homePage, loginPage }) => {
    await homePage.open();
    await homePage.header.goToLogin();
    await expect(loginPage.loginHeading).toBeVisible();

    await loginPage.login('nonexistent.user@example.com', 'wrong-password');

    await expect(loginPage.loginError).toBeVisible();
  });

  test('registers, logs out, logs in again and deletes the account', async ({
    homePage,
    loginPage,
    signupPage,
  }) => {
    const user = createUser();

    await test.step('register a new account', async () => {
      await homePage.open();
      await homePage.header.goToLogin();
      await loginPage.startSignup(user.name, user.email);
      await expect(signupPage.heading).toBeVisible();
      await signupPage.fillAccountDetails(user);
      await signupPage.submit();
      await expect(signupPage.accountCreatedMessage).toBeVisible();
      await signupPage.continueAfterConfirmation();
      await expect(signupPage.header.loggedInAs).toContainText(user.name);
    });

    await test.step('log out and log in again', async () => {
      await signupPage.header.logout();
      await expect(loginPage.loginHeading).toBeVisible();
      await loginPage.login(user.email, user.password);
      await expect(loginPage.header.loggedInAs).toContainText(user.name);
    });

    await test.step('delete the account', async () => {
      await loginPage.header.deleteAccount();
      await expect(signupPage.accountDeletedMessage).toBeVisible();
    });
  });
});
