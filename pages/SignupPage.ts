import { Locator, Page } from '@playwright/test';
import { UserData } from '../utils/userData';
import { BasePage } from './BasePage';

/** The "Enter Account Information" form shown after the initial signup step. */
export class SignupPage extends BasePage {
  readonly heading: Locator;
  readonly password: Locator;
  readonly day: Locator;
  readonly month: Locator;
  readonly year: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly address: Locator;
  readonly country: Locator;
  readonly state: Locator;
  readonly city: Locator;
  readonly zipcode: Locator;
  readonly mobile: Locator;
  readonly createAccountButton: Locator;
  readonly accountCreatedMessage: Locator;
  readonly accountDeletedMessage: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByText('Enter Account Information');
    this.password = page.locator('[data-qa="password"]');
    this.day = page.locator('[data-qa="days"]');
    this.month = page.locator('[data-qa="months"]');
    this.year = page.locator('[data-qa="years"]');
    this.firstName = page.locator('[data-qa="first_name"]');
    this.lastName = page.locator('[data-qa="last_name"]');
    this.address = page.locator('[data-qa="address"]');
    this.country = page.locator('[data-qa="country"]');
    this.state = page.locator('[data-qa="state"]');
    this.city = page.locator('[data-qa="city"]');
    this.zipcode = page.locator('[data-qa="zipcode"]');
    this.mobile = page.locator('[data-qa="mobile_number"]');
    this.createAccountButton = page.locator('[data-qa="create-account"]');
    this.accountCreatedMessage = page.locator('[data-qa="account-created"]');
    this.accountDeletedMessage = page.locator('[data-qa="account-deleted"]');
    this.continueButton = page.locator('[data-qa="continue-button"]');
  }

  async fillAccountDetails(user: UserData): Promise<void> {
    await this.page.getByRole('radio', { name: `${user.title}.` }).check();
    await this.password.fill(user.password);
    await this.day.selectOption(user.birthDay);
    await this.month.selectOption(user.birthMonth);
    await this.year.selectOption(user.birthYear);
    await this.firstName.fill(user.firstName);
    await this.lastName.fill(user.lastName);
    await this.address.fill(user.address);
    await this.country.selectOption(user.country);
    await this.state.fill(user.state);
    await this.city.fill(user.city);
    await this.zipcode.fill(user.zipcode);
    await this.mobile.fill(user.mobile);
  }

  async submit(): Promise<void> {
    await this.createAccountButton.click();
  }

  async continueAfterConfirmation(): Promise<void> {
    await this.continueButton.click();
  }
}
