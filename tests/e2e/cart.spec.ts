import { test, expect } from '../../fixtures/pages';

test.describe('Cart', () => {
  test('adds a product to the cart', async ({ productsPage, cartPage }) => {
    await productsPage.open();

    const name = await productsPage.addToCart(0);
    await expect(productsPage.addedModal).toBeVisible();
    await productsPage.openCartFromModal();

    await expect(cartPage.rowFor(name)).toBeVisible();
  });
});
