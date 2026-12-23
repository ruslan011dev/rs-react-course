import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/useCartStore';
import { CartPage } from './CartPage';

const shirt = {
  id: 1,
  title: 'Cotton Shirt',
  price: 25,
  image: 'https://example.com/shirt.png',
};

const jacket = {
  id: 2,
  title: 'Denim Jacket',
  price: 50,
  image: 'https://example.com/jacket.png',
};

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });
});

describe('CartPage', () => {
  it('renders empty state with link back to catalog', () => {
    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to catalog' })).toHaveAttribute('href', '/');
  });

  it('updates quantity, removes item, and clears cart', async () => {
    const user = userEvent.setup();
    const { addItem } = useCartStore.getState();
    addItem(shirt);
    addItem(jacket);

    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('Items: 2')).toBeInTheDocument();
    expect(screen.getByText('Total: $75.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase Cotton Shirt quantity' }));
    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText('Total: $100.00')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Denim Jacket from cart' }));
    expect(screen.queryByText('Denim Jacket')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear cart' }));
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });
});
