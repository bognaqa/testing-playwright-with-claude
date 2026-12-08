import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** The home page is also the product catalogue (listing, search, filters). */
export class HomePage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchCaption: Locator;
  readonly productCards: Locator;
  readonly inStockProductCards: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.locator('[data-test="search-query"]');
    this.searchButton = page.locator('[data-test="search-submit"]');
    this.searchCaption = page.locator('[data-test="search-caption"]');
    // Cards are links with data-test="product-<id>".
    this.productCards = page.locator('a[data-test^="product-"]');
    this.inStockProductCards = this.productCards.filter({
      hasNot: page.locator('[data-test="out-of-stock"]'),
    });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  productName(card: Locator): Locator {
    return card.locator('[data-test="product-name"]');
  }

  /** Opens the product details page and returns the product name. */
  async openProduct(card: Locator): Promise<string> {
    const name = (await this.productName(card).textContent())?.trim() ?? '';
    await card.click();
    return name;
  }
}
