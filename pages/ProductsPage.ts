import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly allProductsHeading: Locator;
  readonly searchedProductsHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;
  readonly addedModal: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.addedModal = page.locator('#cartModal');
    this.viewCartLink = this.addedModal.getByRole('link', { name: 'View Cart' });
  }

  async open(): Promise<void> {
    await this.page.goto('/products');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  productName(card: Locator): Locator {
    return card.locator('.productinfo p');
  }

  /** Adds the product to the cart and returns its name. */
  async addToCart(index: number): Promise<string> {
    const card = this.productCards.nth(index);
    const name = (await this.productName(card).textContent())?.trim() ?? '';
    await card.hover();
    await card.locator('.productinfo .add-to-cart').click();
    return name;
  }

  async openCartFromModal(): Promise<void> {
    await this.viewCartLink.click();
  }
}
