import axios, { AxiosResponse } from 'axios';
import { 
  LoginRequest, 
  LoginResponse, 
  RefreshTokenRequest, 
  RefreshTokenResponse 
} from '@brawl-test-repo/shared/types/auth.types';

// API 베이스 URL 설정
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// 인증 API 클라이언트 인스턴스
const authApiClient = axios.create({
  baseURL: `${API_BASE_URL}/auth`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * 로그인 API 호출
 * @param credentials - 이메일과 비밀번호
 * @returns Promise<LoginResponse>
 */
export const loginApi = async (credentials: LoginRequest): Promise<LoginResponse> => {
  try {
    const response: AxiosResponse<LoginResponse> = await authApiClient.post('/login', credentials);
    return response.data;
  } catch (error) {
    // axios 에러 처리 및 구조화된 에러 응답
    if (axios.isAxiosError(error) && error.response?.data) {
      throw error.response.data;
    }
    throw {
      code: 'NETWORK_ERROR',
      message: '네트워크 연결을 확인해주세요.',
    };
  }
};

/**
 * 토큰 갱신 API 호출
 * @param refreshToken - 리프레시 토큰
 * @returns Promise<RefreshTokenResponse>
 */
export const refreshTokenApi = async (refreshToken: string): Promise<RefreshTokenResponse> => {
  try {
    const response: AxiosResponse<RefreshTokenResponse> = await authApiClient.post('/refresh', {
      refreshToken,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data) {
      throw error.response.data;
    }
    throw {
      code: 'REFRESH_FAILED',
      message: '토큰 갱신에 실패했습니다. 다시 로그인해주세요.',
    };
  }
};

/**
 * 로그아웃 API 호출
 * @param refreshToken - 무효화할 리프레시 토큰
 */
export const logoutApi = async (refreshToken: string): Promise<void> => {
  try {
    await authApiClient.post('/logout', { refreshToken });
  } catch (error) {
    // 로그아웃은 실패해도 클라이언트에서 토큰 정리
    console.warn('로그아웃 API 호출 실패:', error);
  }
};