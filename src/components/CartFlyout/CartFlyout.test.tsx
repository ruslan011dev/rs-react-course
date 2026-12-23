import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/useCartStore';
import { CartFlyout } from './CartFlyout';

const shirt = {
  id: 1,
  title: 'Cotton Shirt',
  price: 25,
  image: 'https://example.com/shirt.png',
};

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });
});

describe('CartFlyout', () => {
  it('opens and closes empty flyout panel', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CartFlyout />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /cart: 0/iu }));
    const panel = screen.getByRole('complementary', { name: 'Cart summary' });
    expect(within(panel).getByText('Your cart is empty.')).toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: 'Close cart summary' }));
    expect(screen.queryByRole('complementary', { name: 'Cart summary' })).not.toBeInTheDocument();
  });

  it('updates item quantity and clears cart inside flyout', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(shirt);

    render(
      <MemoryRouter>
        <CartFlyout />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /cart: 1/iu }));
    const panel = screen.getByRole('complementary', { name: 'Cart summary' });

    await user.click(
      within(panel).getByRole('button', {
        name: 'Increase Cotton Shirt quantity',
      }),
    );
    expect(screen.getByRole('button', { name: /cart: 2 \(\$50\.00\)/iu })).toBeInTheDocument();

    await user.click(within(panel).getByRole('button', { name: 'Clear' }));
    expect(within(panel).getByText('Your cart is empty.')).toBeInTheDocument();
  });
});
