import { create } from 'zustand';
import type { Product } from '../types/shop';
import { toProduct } from '../utils/toProduct';

export interface ProductsState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  fetchProducts: () => Promise<void>;
}

const PRODUCTS_API_URL = 'https://fakestoreapi.com/products';

export const useProductsStore = create<ProductsState>()((set, get) => ({
  products: [],
  isLoading: false,
  error: null,
  fetchProducts: async () => {
    const { isLoading, products } = get();
    if (isLoading || products.length > 0) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const response = await fetch(PRODUCTS_API_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch products (${response.status})`);
      }
      const rawData: unknown = await response.json();
      if (!Array.isArray(rawData)) {
        throw new TypeError('Invalid products response');
      }
      set({
        products: rawData.map((item) => toProduct(item)),
        isLoading: false,
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to load products',
        isLoading: false,
      });
    }
  },
}));
