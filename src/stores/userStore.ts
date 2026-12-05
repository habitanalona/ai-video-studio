import { create } from 'zustand';
import type { AuthState, UserProfile } from '../types/user.types';

interface UserStoreState extends AuthState {
  setUser: (user: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateCredits: (remainingCredits: number) => void;
  deductLocalCredits: (amount: number) => boolean;
  clearUser: () => void;
}

export const useUserStore = create<UserStoreState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: Boolean(user),
      isLoading: false,
      error: null,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false }),

  updateCredits: (remainingCredits) =>
    set((state) => ({
      user: state.user
        ? {
            ...state.user,
            credits: Math.max(0, remainingCredits),
            updatedAt: new Date().toISOString(),
          }
        : null,
    })),

  deductLocalCredits: (amount) => {
    const currentUser = get().user;
    if (!currentUser || !currentUser.isPro || currentUser.credits < amount) {
      return false;
    }
    set({
      user: {
        ...currentUser,
        credits: currentUser.credits - amount,
        updatedAt: new Date().toISOString(),
      },
    });
    return true;
  },

  clearUser: () =>
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    }),
}));
