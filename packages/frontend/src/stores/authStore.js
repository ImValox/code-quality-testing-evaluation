import { create } from 'zustand';

const hasToken = () => !!localStorage.getItem('token');

// Le token reste dans le localStorage (services/api.js) ; le store expose l'état de connexion aux composants.
export const useAuthStore = create((set) => ({
  isAuthenticated: hasToken(),
  syncFromStorage: () => set({ isAuthenticated: hasToken() })
}));
