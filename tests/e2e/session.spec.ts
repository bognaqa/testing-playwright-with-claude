import { test, expect } from '../../fixtures/pages';
import { fullName } from '../../utils/userData';

test.describe('Saved session', () => {
  test('starts already logged in', async ({ accountPage, currentUser }) => {
    await accountPage.open();

    await expect(accountPage.title).toHaveText('My account');
    await expect(accountPage.header.userMenu).toContainText(fullName(currentUser));
    await expect(accountPage.header.signInLink).toBeHidden();
  });
});
