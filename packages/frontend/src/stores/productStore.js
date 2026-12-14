import { create } from 'zustand';

import { getProducts } from '../services/api';

const initialState = { error: null, loading: false, pagination: null, products: [] };

export const useProductStore = create((set) => ({
  ...initialState,
  fetchProducts: async (params) => {
    set({ error: null, loading: true });
    try {
      const { pagination, products } = await getProducts(params);
      set({ loading: false, pagination, products });
    } catch {
      set({ error: 'Failed to load products', loading: false });
    }
  },
  reset: () => set(initialState)
}));
