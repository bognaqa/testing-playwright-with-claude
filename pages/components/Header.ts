import { Locator, Page } from '@playwright/test';

/** Top navigation, present on every page of the site. */
export class Header {
  readonly homeLink: Locator;
  readonly signInLink: Locator;
  readonly userMenu: Locator;
  readonly signOutLink: Locator;
  readonly cartLink: Locator;
  readonly cartQuantity: Locator;

  constructor(page: Page) {
    this.homeLink = page.locator('[data-test="nav-home"]');
    this.signInLink = page.locator('[data-test="nav-sign-in"]');
    // Shows the logged-in user's full name; only present when logged in.
    this.userMenu = page.locator('[data-test="nav-menu"]');
    this.signOutLink = page.locator('[data-test="nav-sign-out"]');
    // Only present when the cart is not empty.
    this.cartLink = page.locator('[data-test="nav-cart"]');
    this.cartQuantity = page.locator('[data-test="cart-quantity"]');
  }

  async goToHome(): Promise<void> {
    await this.homeLink.click();
  }

  async goToSignIn(): Promise<void> {
    await this.signInLink.click();
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  async signOut(): Promise<void> {
    await this.userMenu.click();
    await this.signOutLink.click();
  }
}
