import { useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { loginApi, logoutApi, refreshTokenApi } from '../api/auth.api';
import { LoginRequest, AuthError } from '@brawl-test-repo/shared/types/auth.types';

/**
 * 인증 관련 로직을 처리하는 커스텀 훅
 */
export const useAuth = () => {
  const {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    isLoading,
    error,
    setAuth,
    updateAccessToken,
    setLoading,
    setError,
    logout: logoutStore,
    clearError,
  } = useAuthStore();

  /**
   * 로그인 처리
   */
  const login = useCallback(async (credentials: LoginRequest) => {
    setLoading(true);
    clearError();

    try {
      const response = await loginApi(credentials);
      
      // 로그인 성공 시 상태 업데이트
      setAuth({
        user: response.user,
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
      });

      return { success: true };
    } catch (error) {
      const authError = error as AuthError;
      setError(authError);
      
      return { 
        success: false, 
        error: authError 
      };
    } finally {
      setLoading(false);
    }
  }, [setAuth, setLoading, setError, clearError]);

  /**
   * 로그아웃 처리
   */
  const logout = useCallback(async () => {
    setLoading(true);
    
    try {
      // 서버에 로그아웃 요청 (리프레시 토큰 무효화)
      if (refreshToken) {
        await logoutApi(refreshToken);
      }
    } catch (error) {
      console.warn('로그아웃 API 실패:', error);
    } finally {
      // 클라이언트 상태 초기화
      logoutStore();
      setLoading(false);
    }
  }, [refreshToken, logoutStore, setLoading]);

  /**
   * 토큰 자동 갱신
   */
  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) {
      logout();
      return false;
    }

    try {
      const response = await refreshTokenApi(refreshToken);
      updateAccessToken(response.accessToken);
      return true;
    } catch (error) {
      // 리프레시 토큰도 만료된 경우 로그아웃
      logout();
      return false;
    }
  }, [refreshToken, updateAccessToken, logout]);

  /**
   * 에러 메시지 포맷팅
   */
  const getErrorMessage = useCallback((error: AuthError | null): string => {
    if (!error) return '';

    switch (error.code) {
      case 'INVALID_CREDENTIALS':
        return '이메일 또는 비밀번호가 올바르지 않습니다.';
      case 'ACCOUNT_LOCKED':
        const blockedText = error.blockedUntil 
          ? `계정이 일시적으로 잠겼습니다. ${new Date(error.blockedUntil).toLocaleTimeString()}에 다시 시도해주세요.`
          : '계정이 일시적으로 잠겼습니다. 잠시 후 다시 시도해주세요.';
        return blockedText;
      case 'TOO_MANY_ATTEMPTS':
        const remainingText = error.remainingAttempts 
          ? `로그인 시도 횟수를 초과했습니다. (남은 시도: ${error.remainingAttempts}회)`
          : '로그인 시도 횟수를 초과했습니다.';
        return remainingText;
      case 'NETWORK_ERROR':
        return '네트워크 연결을 확인해주세요.';
      default:
        return error.message || '로그인 중 오류가 발생했습니다.';
    }
  }, []);

  return {
    // 상태
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    error,
    
    // 액션
    login,
    logout,
    refreshAccessToken,
    clearError,
    
    // 유틸리티
    getErrorMessage,
  };
};