import { test, expect } from '../../fixtures/pages';
import { API_URL } from '../../utils/testAccount';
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

  // The register API is mocked: users can't delete their accounts, so a real registration on
  // every run would leave a new account behind on the public site each time.
  test('registers a new account', async ({ page, homePage, loginPage, registerPage }) => {
    const user = createUser();
    await page.route(`${API_URL}/users/register`, (route) =>
      route.fulfill({ status: 201, json: { id: 'mocked-user-id', email: user.email } }),
    );
    const registerRequest = page.waitForRequest(`${API_URL}/users/register`);

    await homePage.open();
    await homePage.header.goToSignIn();
    await loginPage.goToRegister();
    await expect(registerPage.heading).toBeVisible();
    await registerPage.fillForm(user);
    await registerPage.submit();

    // Address fields are left out on purpose: the form's postcode lookup may overwrite them.
    expect((await registerRequest).postDataJSON()).toMatchObject({
      first_name: user.firstName,
      last_name: user.lastName,
      dob: user.dateOfBirth,
      email: user.email,
      password: user.password,
    });
    await expect(loginPage.heading).toBeVisible();
  });

  test('logs in, signs out and logs in again', async ({
    loginPage,
    accountPage,
    testAccount,
    currentUser,
  }) => {
    await test.step('log in', async () => {
      await loginPage.open();
      await loginPage.login(testAccount.email, testAccount.password);
      await expect(accountPage.title).toHaveText('My account');
      await expect(accountPage.header.userMenu).toContainText(fullName(currentUser));
    });

    await test.step('sign out and log in again', async () => {
      await accountPage.header.signOut();
      await expect(accountPage.header.signInLink).toBeVisible();
      await accountPage.header.goToSignIn();
      await loginPage.login(testAccount.email, testAccount.password);
      await expect(accountPage.header.userMenu).toContainText(fullName(currentUser));
    });
  });
});
