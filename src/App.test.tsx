import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { App } from './App';
import { useProductsStore } from './store/useProductsStore';

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the starting heading', () => {
    useProductsStore.setState({ products: [], isLoading: false, error: null });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), { status: 200 }),
    );

    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
