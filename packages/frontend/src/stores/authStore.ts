import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AuthState, User, AuthError } from '@brawl-test-repo/shared/types/auth.types';

interface AuthActions {
  setAuth: (data: { user: User; accessToken: string; refreshToken: string }) => void;
  updateAccessToken: (accessToken: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: AuthError | null) => void;
  logout: () => void;
  clearError: () => void;
}

type AuthStore = AuthState & AuthActions;

/**
 * 인증 상태 관리를 위한 Zustand 스토어
 * localStorage에 토큰 정보 영속화
 */
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // 초기 상태
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // 로그인 성공 시 인증 정보 설정
      setAuth: ({ user, accessToken, refreshToken }) => {
        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          error: null,
        });
      },

      // Access Token 갱신
      updateAccessToken: (accessToken) => {
        set({ accessToken });
      },

      // 로딩 상태 설정
      setLoading: (isLoading) => {
        set({ isLoading });
      },

      // 에러 상태 설정
      setError: (error) => {
        set({ error, isLoading: false });
      },

      // 로그아웃 - 모든 인증 정보 초기화
      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          error: null,
          isLoading: false,
        });
      },

      // 에러 상태 클리어
      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      // 민감한 정보는 저장하지 않거나 암호화 고려
      partialize: (state) => ({
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);