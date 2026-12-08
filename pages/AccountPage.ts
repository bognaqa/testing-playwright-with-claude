import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** "My account" overview (/account), shown right after logging in. */
export class AccountPage extends BasePage {
  readonly title: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.locator('[data-test="page-title"]');
  }

  async open(): Promise<void> {
    await this.page.goto('/account');
  }
}
