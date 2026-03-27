// UI 상태 및 컴포넌트 관련 공유 타입
export interface LoadingState {
  isLoading: boolean;
  message?: string;
}

export interface NotificationState {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number; // milliseconds
  autoClose?: boolean;
}

// 토큰 만료 경고 모달 관련
export interface TokenExpiryWarningProps {
  isOpen: boolean;
  expiresIn: number; // seconds
  onExtendSession: () => void;
  onLogout: () => void;
  onClose: () => void;
}

// 에러 모달/토스트 관련
export interface ErrorDisplayProps {
  error: ApiErrorResponse;
  onRetry?: () => void;
  onClose: () => void;
  showRetry?: boolean;
}

// 계정 잠금 안내 컴포넌트
export interface AccountLockedDisplayProps {
  lockedUntil: Date;
  remainingTime: number;
  maxAttempts: number;
  onClose: () => void;
}

// Rate Limit 안내 컴포넌트
export interface RateLimitDisplayProps {
  retryAfter: number; // seconds
  limit: number;
  onClose: () => void;
}

// 버튼 상태
export interface ButtonState {
  disabled: boolean;
  loading: boolean;
  text: string;
  ariaLabel?: string;
}