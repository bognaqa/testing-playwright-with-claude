import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly slider: Locator;

  constructor(page: Page) {
    super(page);
    this.slider = page.locator('#slider');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }
}
