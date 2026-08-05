import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../lib/api';

export type UserRole = 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'HR' | 'EMPLOYEE';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  companyId: string | null;
  companyName: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  fetchProfile: () => Promise<void>;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (token: string, user: User) => {
        localStorage.setItem('token', token);
        set({ user, token, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false });
      },
      fetchProfile: async () => {
        try {
          const res = await api.get('/auth/me', { timeout: 3000 });
          if (res.data?.user) {
            set({ user: { ...get().user!, ...res.data.user }, isAuthenticated: true });
          }
        } catch (error: any) {
          if (error.response?.status === 401) {
            get().logout();
          }
          // Ignore network errors/timeouts so offline/demo mode stays authenticated
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
