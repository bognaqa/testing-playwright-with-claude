import { readFileSync } from 'fs';
import { test as base } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { SignupPage } from '../pages/SignupPage';
import { USER_DATA } from '../utils/authPaths';
import { UserData } from '../utils/userData';

interface PageFixtures {
  homePage: HomePage;
  loginPage: LoginPage;
  signupPage: SignupPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  /** The user whose session is saved by the auth setup. */
  currentUser: UserData;
}

export const test = base.extend<PageFixtures>({
  // The site serves ads (incl. full-page vignettes) that intercept clicks.
  // Blocking ad networks keeps the tests stable.
  page: async ({ page }, use) => {
    await page.route(
      /googlesyndication|doubleclick|googleadservices|adservice\.google|fundingchoices/,
      (route) => route.abort(),
    );
    await use(page);
  },
  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
   
  currentUser: async ({}, use) => use(JSON.parse(readFileSync(USER_DATA, 'utf8')) as UserData),
});

export { expect } from '@playwright/test';
