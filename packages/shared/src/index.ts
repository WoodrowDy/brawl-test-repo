// 모든 공유 타입을 re-export하는 엔트리포인트

// 상품 관련 타입
export * from './types/product.types';

// API 응답 래퍼 타입
export * from './types/api-response.types';

// 인증 관련 타입
export * from './types/auth.types';

// 상수 및 유틸리티 타입
export const API_CONFIG = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  CURSOR_PAGINATION_THRESHOLD: 100000, // 10만건 이상에서 cursor 전환
} as const;

export const MOBILE_TOUCH_TARGET_SIZE = 44; // 44px 터치 영역

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  NOT_FOUND: 'NOT_FOUND',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
} as const;

export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES];