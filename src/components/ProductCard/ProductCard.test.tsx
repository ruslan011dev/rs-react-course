import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/useCartStore';
import type { Product } from '../../types/shop';
import { ProductCard } from './ProductCard';

const sampleProduct: Product = {
  id: 1,
  title: 'Cotton Shirt',
  price: 25,
  image: 'https://example.com/shirt.png',
  description: 'Soft cotton shirt',
  category: 'clothing',
};

describe('ProductCard', () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.setState({ items: [] });
  });

  it('adds item and updates quantity controls', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={sampleProduct} />);

    expect(screen.getByText('Cotton Shirt')).toBeInTheDocument();
    expect(screen.getByText('$25.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(screen.getByText('1 in cart')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase Cotton Shirt quantity' }));
    expect(screen.getByText('2 in cart')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Decrease Cotton Shirt quantity' }));
    await user.click(screen.getByRole('button', { name: 'Decrease Cotton Shirt quantity' }));
    expect(screen.getByRole('button', { name: 'Add to cart' })).toBeInTheDocument();
  });
});
