import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProductsStore } from './useProductsStore';

const apiProduct = {
  id: 1,
  title: 'Backpack',
  price: 109.95,
  image: 'https://example.com/bag.png',
  description: 'Everyday backpack',
  category: 'bags',
  rating: { rate: 4.2, count: 120 },
};

beforeEach(() => {
  useProductsStore.setState({ products: [], isLoading: false, error: null });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useProductsStore fetch and mapping', () => {
  it('fetches products and keeps only Product fields', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([apiProduct]), { status: 200 }),
    );

    await useProductsStore.getState().fetchProducts();

    const state = useProductsStore.getState();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.products).toEqual([
      {
        id: 1,
        title: 'Backpack',
        price: 109.95,
        image: 'https://example.com/bag.png',
        description: 'Everyday backpack',
        category: 'bags',
      },
    ]);
  });

  it('sets error on non-ok response, invalid JSON shape, or network error', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    fetchSpy.mockResolvedValueOnce(new Response('Server error', { status: 500 }));
    await useProductsStore.getState().fetchProducts();
    expect(useProductsStore.getState().error).toContain('500');
    expect(useProductsStore.getState().isLoading).toBe(false);

    fetchSpy.mockResolvedValueOnce(new Response(JSON.stringify({ not: 'array' }), { status: 200 }));
    await useProductsStore.getState().fetchProducts();
    expect(useProductsStore.getState().error).toBe('Invalid products response');

    fetchSpy.mockRejectedValueOnce(new Error('Network down'));
    await useProductsStore.getState().fetchProducts();
    expect(useProductsStore.getState().error).toBe('Network down');
  });
});

describe('useProductsStore guard and retry', () => {
  it('skips duplicate fetch when already loading or products exist', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify([apiProduct]), { status: 200 }));

    await Promise.all([
      useProductsStore.getState().fetchProducts(),
      useProductsStore.getState().fetchProducts(),
    ]);
    await useProductsStore.getState().fetchProducts();

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('allows retry after an error', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    fetchSpy.mockRejectedValueOnce(new Error('Temporary failure'));
    fetchSpy.mockResolvedValueOnce(new Response(JSON.stringify([apiProduct]), { status: 200 }));

    await useProductsStore.getState().fetchProducts();
    expect(useProductsStore.getState().error).toBe('Temporary failure');

    await useProductsStore.getState().fetchProducts();
    const state = useProductsStore.getState();
    expect(state.error).toBeNull();
    expect(state.products).toHaveLength(1);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
