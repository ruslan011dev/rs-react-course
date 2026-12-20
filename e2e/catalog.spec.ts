import { expect, test } from '@playwright/test';

const mockCharacter1 = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

const mockCharacter2 = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Earth (Replacement Dimension)' },
};

const mockListResponse = {
  info: {
    count: 3,
    pages: 2,
    next: 'https://rickandmortyapi.com/api/character?page=2',
    prev: null,
  },
  results: [mockCharacter1, mockCharacter2],
};

const mockPage2Response = {
  info: {
    count: 3,
    pages: 2,
    next: null,
    prev: 'https://rickandmortyapi.com/api/character?page=1',
  },
  results: [{ ...mockCharacter2, id: 3, name: 'Summer Smith' }],
};

const mockSearchResponse = {
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [mockCharacter1],
};

test.describe('Character Catalog', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://rickandmortyapi.com/api/character**', async (route) => {
      const url = route.request().url();

      if (url.includes('/api/character/1')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockCharacter1),
        });
        return;
      }

      if (url.includes('page=2')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockPage2Response),
        });
        return;
      }

      if (url.includes('name=rick')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockSearchResponse),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockListResponse),
      });
    });
  });

  test('paginates to page 2 and updates URL', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/page=1/iu);
    await expect(page.getByText(/page 1 of/iu)).toBeVisible();
    await expect(page.getByRole('link', { name: /rick sanchez/iu })).toBeVisible();

    await page.getByRole('button', { name: /next/iu }).click();

    await expect(page).toHaveURL(/page=2/iu);
    await expect(page.getByText(/page 2 of/iu)).toBeVisible();
    await expect(page.getByRole('link', { name: /rick sanchez/iu })).toBeHidden();
  });

  test('opens and closes character details keeping page in URL', async ({ page }) => {
    await page.goto('/');

    const rickLink = page.getByRole('link', { name: /rick sanchez/iu });
    await expect(rickLink).toBeVisible();
    await rickLink.click();

    await expect(page).toHaveURL(/\/character\/1\?page=1/iu);
    await expect(page.getByRole('heading', { name: /character details/iu })).toBeVisible();
    await expect(page.getByRole('heading', { name: /rick sanchez/iu })).toBeVisible();

    const closeLink = page.getByRole('link', { name: /close details/iu });
    await expect(closeLink).toBeVisible();
    await closeLink.click();

    await expect(page).toHaveURL(/\/\?page=1$/iu);
    await expect(page.getByRole('heading', { name: /character details/iu })).toBeHidden();
    await expect(rickLink).toBeVisible();
  });

  test('searches characters and reflects search in URL', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('link', { name: /morty smith/iu })).toBeVisible();

    await page.getByRole('searchbox', { name: /search characters/iu }).fill('rick');
    await page.getByRole('button', { name: /search/iu }).click();

    await expect(page).toHaveURL(/page=1&search=rick/iu);
    await expect(page.getByRole('link', { name: /rick sanchez/iu })).toBeVisible();
    await expect(page.getByRole('link', { name: /morty smith/iu })).toBeHidden();
  });

  test('shows 404 page on unknown route and navigates back to catalog', async ({ page }) => {
    await page.goto('/some-unknown-route');

    await expect(page.getByRole('heading', { name: /404 — page not found/iu })).toBeVisible();

    await page.getByRole('link', { name: /back to catalog/iu }).click();

    await expect(page).toHaveURL(/\/\?page=1$/iu);
    await expect(page.getByRole('link', { name: /rick sanchez/iu })).toBeVisible();
  });
});
