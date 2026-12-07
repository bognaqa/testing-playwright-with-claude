import { test, expect } from '../../fixtures/pages';

test.describe('Saved session', () => {
  test('starts already logged in', async ({ homePage, currentUser }) => {
    await homePage.open();

    await expect(homePage.header.loggedInAs).toContainText(currentUser.name);
    await expect(homePage.header.loginLink).toBeHidden();
  });
});
