// 폼 관련 공유 타입 정의
export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
  general?: string;
}

export interface LoginFormState {
  data: LoginFormData;
  errors: LoginFormErrors;
  isSubmitting: boolean;
  isValid: boolean;
}

// SessionStorage 저장용 폼 데이터
export interface StoredFormData {
  data: Partial<LoginFormData>;
  timestamp: number;
  url: string; // 폼이 있던 페이지 URL
}

// 폼 검증 규칙
export interface FormValidationRules {
  email: {
    required: boolean;
    pattern: RegExp;
    maxLength: number;
  };
  password: {
    required: boolean;
    minLength: number;
    maxLength: number;
  };
}

// 접근성 관련
export interface AccessibilityConfig {
  announceErrors: boolean;
  focusOnError: boolean;
  keyboardNavigation: boolean;
  touchTargetMinSize: number; // pixels
}