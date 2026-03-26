// 공통 API 응답 타입 정의

// 기본 API 응답 구조
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
  requestId: string;
}

// 성공 응답 인터페이스
export interface ApiSuccessResponse<T = any> extends ApiResponse<T> {
  success: true;
  data: T;
}

// 에러 응답 인터페이스
export interface ApiErrorResponse extends ApiResponse {
  success: false;
  error: ApiError;
}

// API 에러 구조
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  field?: string; // 특정 필드 관련 에러인 경우
}

// HTTP 상태 코드별 에러 타입
export interface ValidationError extends ApiError {
  code: 'VALIDATION_ERROR';
  details: {
    field: string;
    value: any;
    constraints: string[];
  }[];
}

export interface AuthenticationError extends ApiError {
  code: 'AUTHENTICATION_ERROR';
  details?: {
    attemptCount?: number;
    blockedUntil?: string;
    remainingTime?: number;
  };
}

export interface AuthorizationError extends ApiError {
  code: 'AUTHORIZATION_ERROR';
}

export interface NotFoundError extends ApiError {
  code: 'NOT_FOUND';
}

export interface RateLimitError extends ApiError {
  code: 'RATE_LIMIT_EXCEEDED';
  details: {
    limit: number;
    remaining: number;
    resetTime: string;
  };
}

export interface ServerError extends ApiError {
  code: 'INTERNAL_SERVER_ERROR';
}

// 페이지네이션 응답 타입
export interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// 페이지네이션 요청 파라미터
export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

// API 요청 상태 (프론트엔드용)
export interface RequestState<T = any> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  lastFetch: string | null;
}

// 토큰 관련 유틸리티 타입
export interface TokenInfo {
  token: string;
  expiresAt: number;
  isValid: boolean;
  isExpired: boolean;
  timeUntilExpiry: number; // 밀리초
}

// API 엔드포인트 상수
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me'
  }
} as const;

// HTTP 메소드 타입
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

// API 요청 설정
export interface ApiRequestConfig {
  method: HttpMethod;
  url: string;
  data?: any;
  params?: Record<string, any>;
  headers?: Record<string, string>;
  timeout?: number;
  withCredentials?: boolean;
}