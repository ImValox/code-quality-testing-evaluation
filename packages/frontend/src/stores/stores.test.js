import { http, HttpResponse } from 'msw';

import { API_URL, products, TOKEN } from '../test/mocks/fixtures';
import { server } from '../test/mocks/server';
import { useAuthStore } from './authStore';
import { selectCartCount, selectCartTotal, useCartStore } from './cartStore';
import { useProductStore } from './productStore';

describe('authStore', () => {
  it('follows the token stored in localStorage', () => {
    localStorage.setItem('token', TOKEN);
    useAuthStore.getState().syncFromStorage();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    localStorage.removeItem('token');
    useAuthStore.getState().syncFromStorage();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});

describe('cartStore', () => {
  const keyboard = { id: 1, name: 'Keyboard', price: 45 };
  const monitor = { id: 2, name: 'Monitor', price: 199 };

  it('adds items and increments the quantity of an existing item', () => {
    const { addItem } = useCartStore.getState();

    addItem(keyboard);
    addItem(keyboard);
    addItem(monitor);

    const state = useCartStore.getState();
    expect(state.items).toEqual([
      { ...keyboard, quantity: 2 },
      { ...monitor, quantity: 1 }
    ]);
    expect(selectCartCount(state)).toBe(3);
    expect(selectCartTotal(state)).toBe(289);
  });

  it('removes an item and clears the cart', () => {
    const { addItem, clear, removeItem } = useCartStore.getState();
    addItem(keyboard);
    addItem(monitor);

    removeItem(keyboard.id);
    expect(useCartStore.getState().items).toEqual([{ ...monitor, quantity: 1 }]);

    clear();
    expect(useCartStore.getState().items).toEqual([]);
  });
});

describe('productStore', () => {
  beforeEach(() => {
    localStorage.setItem('token', TOKEN);
  });

  it('loads the products from the API', async () => {
    await useProductStore.getState().fetchProducts();

    const state = useProductStore.getState();
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.products.map((product) => product.name)).toEqual(products.map((product) => product.name));
  });

  it('keeps an empty list when the API fails', async () => {
    server.use(http.get(`${API_URL}/products`, () => HttpResponse.json({ error: 'boom' }, { status: 500 })));
    jest.spyOn(console, 'error').mockImplementation(() => {});

    await useProductStore.getState().fetchProducts();

    expect(useProductStore.getState()).toEqual(expect.objectContaining({ loading: false, products: [] }));
  });

  it('resets its state', async () => {
    await useProductStore.getState().fetchProducts();

    useProductStore.getState().reset();

    expect(useProductStore.getState().products).toEqual([]);
  });
});
