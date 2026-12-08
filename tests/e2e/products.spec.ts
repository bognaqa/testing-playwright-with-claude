import { test, expect } from '../../fixtures/pages';

test.describe('Products', () => {
  test('lists products on the home page', async ({ homePage }) => {
    await homePage.open();

    await expect(homePage.productCards.first()).toBeVisible();
    await expect(homePage.productName(homePage.productCards.first())).not.toBeEmpty();
  });

  test('searches for a product', async ({ homePage }) => {
    await homePage.open();

    await homePage.search('pliers');

    await expect(homePage.searchCaption).toHaveText('Searched for: pliers');
    await expect(homePage.productCards).not.toHaveCount(0);
    // The caption shows up before the list is replaced, so use a retrying assertion
    // instead of iterating over a snapshot of the cards.
    await expect(homePage.productCards.filter({ hasNotText: /pliers/i })).toHaveCount(0);
  });

  test('opens product details', async ({ homePage, productPage }) => {
    await homePage.open();

    const name = await homePage.openProduct(homePage.productCards.first());

    await expect(productPage.name).toHaveText(name);
    await expect(productPage.price).not.toBeEmpty();
    await expect(productPage.addToCartButton).toBeVisible();
  });
});
