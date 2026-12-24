import { expect, test } from '@playwright/test';
import { stubProductsApi } from './mockProducts';

test('renders mini-shop heading', async ({ page }) => {
  await stubProductsApi(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /mini-shop/iu })).toBeVisible();
});
