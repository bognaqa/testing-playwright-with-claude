import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** First step of the checkout (/checkout), which lists the cart contents. */
export class CartPage extends BasePage {
  readonly rows: Locator;
  readonly total: Locator;
  readonly proceedButton: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('tr').filter({ has: page.locator('[data-test="product-title"]') });
    this.total = page.locator('[data-test="cart-total"]');
    this.proceedButton = page.locator('[data-test="proceed-1"]');
  }

  async open(): Promise<void> {
    await this.page.goto('/checkout');
  }

  rowFor(productName: string): Locator {
    return this.rows.filter({ hasText: productName });
  }
}
