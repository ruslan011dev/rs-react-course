import { expect, test } from '@playwright/test';
import { stubProductsApi } from './mockProducts';

test.beforeEach(async ({ page }) => {
  await stubProductsApi(page);
});

test('adds item from catalog and updates header and flyout', async ({ page }) => {
  await page.goto('/');

  const shirtCard = page.getByRole('article', { name: 'Cotton Shirt' });
  await shirtCard.getByRole('button', { name: 'Add to cart' }).click();
  await expect(shirtCard.getByText('1 in cart')).toBeVisible();

  const cartButton = page.getByRole('button', {
    name: /cart: 1 \(\$25\.00\)/iu,
  });
  await expect(cartButton).toBeVisible();
  await cartButton.click();

  const flyout = page.getByRole('complementary', { name: 'Cart summary' });
  await expect(flyout.getByText('Cotton Shirt')).toBeVisible();
  await expect(flyout.getByText('$25.00 x 1 = $25.00')).toBeVisible();
});

test('updates quantity and removes item with total recalculation', async ({ page }) => {
  await page.goto('/');

  await page
    .getByRole('article', { name: 'Cotton Shirt' })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await page
    .getByRole('article', { name: 'Denim Jacket' })
    .getByRole('button', { name: 'Add to cart' })
    .click();

  await page.getByRole('button', { name: /cart: 2 \(\$75\.00\)/iu }).click();
  const flyout = page.getByRole('complementary', { name: 'Cart summary' });

  await flyout.getByRole('button', { name: 'Increase Cotton Shirt quantity' }).click();
  await expect(page.getByRole('button', { name: /cart: 3 \(\$100\.00\)/iu })).toBeVisible();

  await flyout.getByRole('button', { name: 'Decrease Cotton Shirt quantity' }).click();
  await expect(page.getByRole('button', { name: /cart: 2 \(\$75\.00\)/iu })).toBeVisible();

  await flyout.getByRole('button', { name: 'Remove Denim Jacket from cart' }).click();
  await expect(flyout.getByText('Denim Jacket')).toBeHidden();
  await expect(page.getByRole('button', { name: /cart: 1 \(\$25\.00\)/iu })).toBeVisible();
});

test('persists cart across navigation to cart page', async ({ page }) => {
  await page.goto('/');

  await page
    .getByRole('article', { name: 'Cotton Shirt' })
    .getByRole('button', { name: 'Add to cart' })
    .click();

  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page).toHaveURL(/#\/cart$/u);

  await expect(page.getByRole('button', { name: /cart: 1 \(\$25\.00\)/iu })).toBeVisible();

  const cartRegion = page.getByRole('region', { name: 'Shopping cart' });
  await expect(cartRegion.getByText('Cotton Shirt')).toBeVisible();
  await expect(cartRegion.getByText('Items: 1')).toBeVisible();
  await expect(cartRegion.getByText('Total: $25.00')).toBeVisible();
});

test('persists cart after page reload', async ({ page }) => {
  await page.goto('/');

  await page
    .getByRole('article', { name: 'Cotton Shirt' })
    .getByRole('button', { name: 'Add to cart' })
    .click();

  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page).toHaveURL(/#\/cart$/u);

  await page.reload();
  await expect(page).toHaveURL(/#\/cart$/u);

  await expect(page.getByRole('button', { name: /cart: 1 \(\$25\.00\)/iu })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Shopping cart' }).getByText('Cotton Shirt'),
  ).toBeVisible();
});

test('toggles theme button text and data-theme on html', async ({ page }) => {
  await page.goto('/');

  const html = page.locator('html');
  const toggle = page.getByRole('button', { name: /theme:/iu });

  await expect(toggle).toHaveText('Theme: Light');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await toggle.click();
  await expect(toggle).toHaveText('Theme: Dark');
  await expect(html).toHaveAttribute('data-theme', 'dark');
});
