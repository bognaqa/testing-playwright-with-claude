import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly rows: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('#cart_info_table tbody tr');
  }

  async open(): Promise<void> {
    await this.page.goto('/view_cart');
  }

  rowFor(productName: string): Locator {
    return this.rows.filter({ hasText: productName });
  }
}
