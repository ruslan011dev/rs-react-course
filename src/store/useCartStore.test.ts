import { beforeEach, describe, expect, it } from 'vitest';
import type { CartProduct } from '../types/shop';
import { safeStorage } from '../utils/safeStorage';
import {
  selectCartItems,
  selectItemQuantity,
  selectTotalItems,
  selectTotalPrice,
  useCartStore,
} from './useCartStore';

const shirt: CartProduct = {
  id: 1,
  title: 'Cotton Shirt',
  price: 19.99,
  image: 'https://example.com/shirt.png',
};

const jacket: CartProduct = {
  id: 2,
  title: 'Denim Jacket',
  price: 50,
  image: 'https://example.com/jacket.png',
};

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });
});

describe('useCartStore basic actions', () => {
  it('adds a new item and increments quantity on repeat add', () => {
    const { addItem } = useCartStore.getState();
    addItem(shirt);
    addItem(shirt);

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({ ...shirt, quantity: 2 });
  });

  it('removes an item by id and clears the cart', () => {
    const { addItem, removeItem, clearCart } = useCartStore.getState();
    addItem(shirt);
    addItem(jacket);

    removeItem(shirt.id);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].id).toBe(jacket.id);

    clearCart();
    expect(useCartStore.getState().items).toEqual([]);
  });
});

describe('useCartStore updateQuantity', () => {
  it('updates quantity with floored integer', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem(shirt);
    updateQuantity(shirt.id, 3.8);

    expect(useCartStore.getState().items[0].quantity).toBe(3);
  });

  it('removes item when quantity is 0, negative, fractional < 1, or NaN', () => {
    const { addItem, updateQuantity } = useCartStore.getState();

    addItem(shirt);
    updateQuantity(shirt.id, 0);
    expect(useCartStore.getState().items).toEqual([]);

    addItem(shirt);
    updateQuantity(shirt.id, 0.5);
    expect(useCartStore.getState().items).toEqual([]);

    addItem(shirt);
    updateQuantity(shirt.id, -2);
    expect(useCartStore.getState().items).toEqual([]);

    addItem(shirt);
    updateQuantity(shirt.id, Number.NaN);
    expect(useCartStore.getState().items).toEqual([]);
  });
});

describe('useCartStore selectors', () => {
  it('computes cart items, total count, total price, and item quantity', () => {
    const { addItem, updateQuantity } = useCartStore.getState();
    addItem(shirt);
    updateQuantity(shirt.id, 3);
    addItem(jacket);

    const state = useCartStore.getState();
    expect(selectCartItems(state)).toHaveLength(2);
    expect(selectTotalItems(state)).toBe(4);
    expect(selectTotalPrice(state)).toBe(109.97);
    expect(selectItemQuantity(shirt.id)(state)).toBe(3);
    expect(selectItemQuantity(999)(state)).toBe(0);
  });
});

describe('useCartStore persistence and safeStorage', () => {
  it('persists cart items to localStorage', () => {
    useCartStore.getState().addItem(shirt);

    const raw = localStorage.getItem('mini-shop-cart');
    expect(raw).not.toBeNull();
    expect(raw).toContain('Cotton Shirt');
  });

  it('returns null on corrupted JSON and reads valid JSON in safeStorage', () => {
    localStorage.setItem('broken', '{not-valid-json');
    expect(safeStorage.getItem('broken')).toBeNull();
    expect(safeStorage.getItem('missing')).toBeNull();

    safeStorage.setItem('ok', JSON.stringify({ state: { items: [] } }));
    expect(safeStorage.getItem('ok')).toBe('{"state":{"items":[]}}');

    safeStorage.removeItem('ok');
    expect(safeStorage.getItem('ok')).toBeNull();
  });
});
