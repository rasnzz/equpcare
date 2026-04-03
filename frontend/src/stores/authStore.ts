import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: number;
  username: string;
  role: string;
}

interface ExtendedUser extends User {
  email?: string;
  full_name?: string;
}

interface AuthState {
  token: string | null;
  user: ExtendedUser | null;
  isAuthenticated: boolean;
  login: (token: string, user: ExtendedUser) => void;
  logout: () => void;
  setToken: (token: string | null) => void;
  checkAuthStatus: () => void;
  updateUser: (userData: Partial<ExtendedUser>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      login: (token, user) => set({ token, user, isAuthenticated: true }),
      logout: () => set({ token: null, user: null, isAuthenticated: false }),
      setToken: (token) => set({ token, isAuthenticated: !!token }),
       checkAuthStatus: () => {
        const token = localStorage.getItem('access_token');
        if (token) {
          // Just initialize state with the token - actual validation happens on API calls
          set({ token, isAuthenticated: !!token });
        } else {
          // No token in storage
          set({ token: null, user: null, isAuthenticated: false });
        }
      },
      updateUser: (userData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null
        }));
      }
    }),
    {
      name: 'auth-storage', // name of item in localStorage
    }
  )
);