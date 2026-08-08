import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { findUserByCredentials } from '../lib/localDb';

export type UserRole = 'SUPER_ADMIN' | 'COMPANY_ADMIN' | 'HR' | 'EMPLOYEE';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  companyId: string | null;
  companyName: string | null;
  employeeId: string | null;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => User;
  logout: () => void;
}

/** All state is local — this is a frontend-only demo, so "login" just checks
 * seeded credentials in localStorage rather than calling a real auth server. */
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (email: string, password: string) => {
        const record = findUserByCredentials(email, password);
        if (!record) {
          throw new Error('Invalid email or password.');
        }
        const user: User = {
          id: record.id,
          email: record.email,
          role: record.role,
          companyId: record.companyId,
          companyName: record.companyName,
          employeeId: record.employeeId,
        };
        set({ user, isAuthenticated: true });
        return user;
      },
      logout: () => {
        set({ user: null, isAuthenticated: false });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
