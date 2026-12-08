import { readFileSync } from 'fs';
import { test as base } from '@playwright/test';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductPage } from '../pages/ProductPage';
import { RegisterPage } from '../pages/RegisterPage';
import { USER_DATA } from '../utils/authPaths';
import { AccountProfile, getTestAccount, TestAccount } from '../utils/testAccount';

interface PageFixtures {
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  accountPage: AccountPage;
  /** Credentials of the dedicated test account (TEST_USER_EMAIL / TEST_USER_PASSWORD). */
  testAccount: TestAccount;
  /** Profile of the user whose session is saved by the auth setup. */
  currentUser: AccountProfile;
}

export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  testAccount: async ({}, use) => use(getTestAccount()),
  currentUser: async ({}, use) =>
    use(JSON.parse(readFileSync(USER_DATA, 'utf8')) as AccountProfile),
});

export { expect } from '@playwright/test';
