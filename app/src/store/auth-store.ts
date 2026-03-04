import { create } from "zustand";
import { api } from "@/lib/api";

interface AuthState {
  user: any | null;
  loading: boolean;
  initialized: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,

  login: async (email, password) => {
    set({ loading: true });
    try {
      await api.login(email, password);
      const user = await api.me();
      set({ user, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  register: async (email, password, fullName) => {
    set({ loading: true });
    try {
      await api.register(email, password, fullName);
      const user = await api.me();
      set({ user, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  logout: () => {
    api.logout();
    set({ user: null });
  },

  checkAuth: async () => {
    const token = api.getToken();
    if (!token) {
      set({ initialized: true });
      return;
    }
    try {
      const user = await api.me();
      set({ user, initialized: true });
    } catch {
      api.logout();
      set({ user: null, initialized: true });
    }
  },
}));
