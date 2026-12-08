import { test, expect } from '../../fixtures/pages';
import { createUser, fullName } from '../../utils/userData';

// These tests exercise login/registration themselves, so they must NOT reuse the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication', () => {
  test('shows an error for invalid credentials', async ({ homePage, loginPage }) => {
    await homePage.open();
    await homePage.header.goToSignIn();
    await expect(loginPage.heading).toBeVisible();

    await loginPage.login('nonexistent.user@example.com', 'Wrong!Pass123');

    await expect(loginPage.error).toHaveText('Invalid email or password');
  });

  test('registers, logs in, signs out and logs in again', async ({
    homePage,
    loginPage,
    registerPage,
    accountPage,
  }) => {
    const user = createUser();

    await test.step('register a new account', async () => {
      await homePage.open();
      await homePage.header.goToSignIn();
      await loginPage.goToRegister();
      await expect(registerPage.heading).toBeVisible();
      await registerPage.fillForm(user);
      await registerPage.submit();
      await expect(loginPage.heading).toBeVisible();
    });

    await test.step('log in', async () => {
      await loginPage.login(user.email, user.password);
      await expect(accountPage.title).toHaveText('My account');
      await expect(accountPage.header.userMenu).toContainText(fullName(user));
    });

    await test.step('sign out and log in again', async () => {
      await accountPage.header.signOut();
      await expect(accountPage.header.signInLink).toBeVisible();
      await accountPage.header.goToSignIn();
      await loginPage.login(user.email, user.password);
      await expect(accountPage.header.userMenu).toContainText(fullName(user));
    });
  });
});
