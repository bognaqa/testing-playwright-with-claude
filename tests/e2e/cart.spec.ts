import { test, expect } from '../../fixtures/pages';

test.describe('Cart', () => {
  test('adds a product to the cart', async ({ homePage, productPage, cartPage }) => {
    await homePage.open();
    const name = await homePage.openProduct(homePage.inStockProductCards.first());

    await productPage.addToCart();
    await expect(productPage.addedToCartToast).toBeVisible();
    await expect(productPage.header.cartQuantity).toHaveText('1');
    await productPage.header.goToCart();

    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.rowFor(name)).toBeVisible();
  });
});
