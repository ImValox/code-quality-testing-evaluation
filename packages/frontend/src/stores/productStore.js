import { create } from 'zustand';

import { getProducts } from '../services/api';

const initialState = { error: null, loading: false, products: [] };

export const useProductStore = create((set) => ({
  ...initialState,
  fetchProducts: async () => {
    set({ error: null, loading: true });
    try {
      const products = await getProducts();
      set({ loading: false, products });
    } catch {
      set({ error: 'Failed to load products', loading: false });
    }
  },
  reset: () => set(initialState)
}));
