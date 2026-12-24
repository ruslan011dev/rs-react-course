import type { Page } from '@playwright/test';

const PLACEHOLDER_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3C/svg%3E";

export const mockProducts = [
  {
    id: 1,
    title: 'Cotton Shirt',
    price: 25,
    image: PLACEHOLDER_IMAGE,
    description: 'Soft cotton shirt',
    category: 'clothing',
    rating: { rate: 4.5, count: 10 },
  },
  {
    id: 2,
    title: 'Denim Jacket',
    price: 50,
    image: PLACEHOLDER_IMAGE,
    description: 'Classic denim jacket',
    category: 'clothing',
    rating: { rate: 4.8, count: 25 },
  },
];

export async function stubProductsApi(page: Page): Promise<void> {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockProducts),
    });
  });
}
