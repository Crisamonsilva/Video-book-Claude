import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { authApi } from '@/lib/api';
import type { User, LoginRequest, RegisterRequest, AuthStore } from '@/types';

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,

      login: async (credentials: LoginRequest) => {
        set({ loading: true });
        try {
          // Mock login for demo purposes (since backend might not be running)
          if (credentials.email === 'demo@book2video.com' && credentials.password === 'demo123') {
            const mockUser: User = {
              id: '1',
              email: credentials.email,
              full_name: 'Demo User',
              subscription_tier: 'pro',
              created_at: new Date().toISOString(),
            };
            
            const mockToken = 'mock-jwt-token-' + Date.now();
            
            set({
              user: mockUser,
              token: mockToken,
              isAuthenticated: true,
              loading: false,
            });

            if (typeof window !== 'undefined') {
              localStorage.setItem('book2video_token', mockToken);
              localStorage.setItem('book2video_user', JSON.stringify(mockUser));
            }
            
            return;
          }
          
          // Try real API call
          const response = await authApi.login(credentials);
          
          set({
            user: response.user,
            token: response.access_token,
            isAuthenticated: true,
            loading: false,
          });

          if (typeof window !== 'undefined') {
            localStorage.setItem('book2video_token', response.access_token);
            localStorage.setItem('book2video_user', JSON.stringify(response.user));
          }
        } catch (error) {
          // If API fails, provide helpful message
          set({ loading: false });
          console.error('Login error:', error);
          
          // For demo purposes, show instructions
          const demoError = new Error('Use demo@book2video.com / demo123 for demo login');
          throw demoError;
        }
      },

      register: async (data: RegisterRequest) => {
        set({ loading: true });
        try {
          const user = await authApi.register(data);
          
          // After registration, automatically log in
          await get().login({
            email: data.email,
            password: data.password,
          });
        } catch (error) {
          set({ loading: false });
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
        });

        // Clear localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('book2video_token');
          localStorage.removeItem('book2video_user');
        }
      },

      refreshUser: async () => {
        if (!get().token) return;
        
        try {
          const user = await authApi.me();
          set({ user });
          
          if (typeof window !== 'undefined') {
            localStorage.setItem('book2video_user', JSON.stringify(user));
          }
        } catch (error) {
          // If refresh fails, logout
          get().logout();
          throw error;
        }
      },
    }),
    {
      name: 'book2video-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // Initialize from localStorage on app start
        if (typeof window !== 'undefined' && state) {
          const token = localStorage.getItem('book2video_token');
          const userStr = localStorage.getItem('book2video_user');
          
          if (token && userStr) {
            try {
              const user = JSON.parse(userStr);
              state.token = token;
              state.user = user;
              state.isAuthenticated = true;
            } catch (error) {
              // Clear invalid data
              localStorage.removeItem('book2video_token');
              localStorage.removeItem('book2video_user');
            }
          }
        }
      },
    }
  )
);