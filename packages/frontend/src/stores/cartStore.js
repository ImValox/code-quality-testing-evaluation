import { create } from 'zustand';

const initialState = { items: [] };

export const useCartStore = create((set) => ({
  ...initialState,
  addItem: (product) =>
    set((state) => {
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        return {
          items: state.items.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
        };
      }
      return { items: [...state.items, { ...product, quantity: 1 }] };
    }),
  clear: () => set(initialState),
  removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) }))
}));

export const selectCartCount = (state) => state.items.reduce((total, item) => total + item.quantity, 0);

export const selectCartTotal = (state) => state.items.reduce((total, item) => total + item.price * item.quantity, 0);
