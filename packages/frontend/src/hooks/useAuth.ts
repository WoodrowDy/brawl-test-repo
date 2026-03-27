import { useState, useEffect } from 'react';
import { LoginRequest, User, AuthError } from '@brawl-and-build/shared';
import { authApi } from '../api/auth.api';
import { useAuthStore } from '../stores/authStore';

// 인증 관련 커스텀 훅
export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    accessToken,
    setUser,
    setTokens,
    logout: storeLogout
  } = useAuthStore();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);

  // 앱 시작 시 토큰 유효성 검사
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const userData = await authApi.validateToken();
          setUser(userData);
        } catch (error) {
          // 토큰이 유효하지 않으면 정리
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          storeLogout();
        }
      }
    };

    initAuth();
  }, [setUser, storeLogout]);

  // 로그인 처리
  const login = async (credentials: LoginRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authApi.login(credentials);
      
      // 토큰을 localStorage에 저장 (토큰 만료 시간 계산을 위해)
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      localStorage.setItem('tokenIssuedAt', Date.now().toString());
      localStorage.setItem('tokenExpiresIn', response.expiresIn.toString());

      // 상태 업데이트
      setTokens(response.accessToken, response.refreshToken);
      setUser(response.user);

    } catch (err: any) {
      const authError: AuthError = err.response?.data?.error || {
        code: 'UNKNOWN_ERROR',
        message: '로그인 중 오류가 발생했습니다.'
      };
      setError(authError);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // 로그아웃 처리
  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('로그아웃 API 오류:', error);
    } finally {
      // 클라이언트 측 정리
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('tokenIssuedAt');
      localStorage.removeItem('tokenExpiresIn');
      sessionStorage