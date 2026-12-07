import { test as teardown, expect } from '../../fixtures/pages';

/** Runs once after all e2e tests: removes the account created by auth.setup.ts. */
teardown('delete the test account', async ({ homePage, signupPage }) => {
  await homePage.open();
  await homePage.header.deleteAccount();
  await expect(signupPage.accountDeletedMessage).toBeVisible();
});
