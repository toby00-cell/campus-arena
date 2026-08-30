import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface PublicUser {
  id: string;
  username: string;
  email: string;
  university_name: string;
  university_short_name: string;
  rating: number;
}

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: PublicUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<void>;
  setUser: (user: PublicUser) => void;
  setToken: (token: string) => void;
}

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user_data';

export const useAuthStore = create<AuthState>((set: any, get: any) => ({
  token: null,
  refreshToken: null,
  user: null,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      await SecureStore.setItemAsync(TOKEN_KEY, data.access_token);
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, data.refresh_token);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(data.user));

      set({
        token: data.access_token,
        refreshToken: data.refresh_token,
        user: data.user,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    set({ token: null, refreshToken: null, user: null });
  },

  refreshTokens: async () => {
    const refreshToken = get().refreshToken;
    if (!refreshToken) {
      throw new Error('No refresh token');
    }

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Refresh failed');
      }

      await SecureStore.setItemAsync(TOKEN_KEY, data.access_token);
      set({ token: data.access_token });
    } catch (error) {
      await get().logout();
      throw error;
    }
  },

  setUser: (user: PublicUser) => set({ user }),
  setToken: (token: string) => set({ token }),
}));

// Initialize store from secure storage
export const initializeAuth = async () => {
  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    const userStr = await SecureStore.getItemAsync(USER_KEY);

    if (token && refreshToken && userStr) {
      useAuthStore.setState({
        token,
        refreshToken,
        user: JSON.parse(userStr),
      });
    }
  } catch (error) {
    console.error('Failed to initialize auth:', error);
  }
};
