// 공통 API 응답 래퍼 타입

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
}

// 페이지네이션이 포함된 응답
export interface PaginatedApiResponse<T = any> extends ApiResponse<T> {
  data: T;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrev: boolean;
    nextCursor?: string;
  };
}

// HTTP 상태 코드별 에러 타입
export interface ValidationError {
  field: string;
  message: string;
}

export interface BadRequestError extends ApiErrorResponse {
  error: {
    code: 'VALIDATION_ERROR' | 'INVALID_REQUEST';
    message: string;
    details: ValidationError[];
  };
}

export interface UnauthorizedError extends ApiErrorResponse {
  error: {
    code: 'UNAUTHORIZED' | 'TOKEN_EXPIRED' | 'TOKEN_INVALID';
    message: string;
  };
}

export interface NotFoundError extends ApiErrorResponse {
  error: {
    code: 'NOT_FOUND';
    message: string;
  };
}

export interface InternalServerError extends ApiErrorResponse {
  error: {
    code: 'INTERNAL_SERVER_ERROR';
    message: string;
  };
}

// API 에러 유니온 타입
export type ApiError = BadRequestError | UnauthorizedError | NotFoundError | InternalServerError;