import { test, expect } from '../../fixtures/pages';

test.describe('Products', () => {
  test('lists products on the products page', async ({ homePage, productsPage }) => {
    await homePage.open();
    await homePage.header.goToProducts();

    await expect(productsPage.allProductsHeading).toBeVisible();
    await expect(productsPage.productCards.first()).toBeVisible();
  });

  test('searches for a product', async ({ productsPage }) => {
    await productsPage.open();

    await productsPage.search('top');

    await expect(productsPage.searchedProductsHeading).toBeVisible();
    await expect(productsPage.productCards).not.toHaveCount(0);
    await expect(productsPage.productName(productsPage.productCards.first())).toContainText(/top/i);
  });
});
