import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCartStore } from '../../store/useCartStore';
import { useProductsStore } from '../../store/useProductsStore';
import { CatalogPage } from './CatalogPage';

const apiProducts = [
  {
    id: 1,
    title: 'Cotton Shirt',
    price: 25,
    image: 'https://example.com/shirt.png',
    description: 'Soft cotton shirt',
    category: 'clothing',
    rating: { rate: 4.5, count: 10 },
  },
];

describe('CatalogPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [] });
    useProductsStore.setState({ products: [], isLoading: false, error: null });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows loading state and then renders product list', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(apiProducts), { status: 200 }),
    );

    render(<CatalogPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading products...');
    expect(await screen.findByText('Cotton Shirt')).toBeInTheDocument();
  });

  it('shows error state and loads products on Retry', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Network down'))
      .mockResolvedValueOnce(new Response(JSON.stringify(apiProducts), { status: 200 }));

    render(<CatalogPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Cotton Shirt')).toBeInTheDocument();
  });
});
