import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Product details page (/product/<id>). */
export class ProductPage extends BasePage {
  readonly name: Locator;
  readonly price: Locator;
  readonly quantity: Locator;
  readonly addToCartButton: Locator;
  readonly addedToCartToast: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.locator('[data-test="product-name"]');
    this.price = page.locator('[data-test="unit-price"]');
    this.quantity = page.locator('[data-test="quantity"]');
    this.addToCartButton = page.locator('[data-test="add-to-cart"]');
    this.addedToCartToast = page.getByRole('alert').filter({ hasText: 'Product added to shopping cart' });
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }
}
