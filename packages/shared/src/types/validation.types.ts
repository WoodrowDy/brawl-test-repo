// 유효성 검사 관련 타입 정의

// 필드 유효성 검사 규칙
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  customValidator?: (value: any) => boolean | string;
}

// 폼 유효성 검사 스키마
export interface ValidationSchema {
  [fieldName: string]: ValidationRule;
}

// 유효성 검사 결과
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string[]>;
}

// 로그인 폼 유효성 검사 스키마
export const LOGIN_VALIDATION_SCHEMA: ValidationSchema = {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: {
    required: true,
    minLength: 8,
  }
};

// 에러 메시지 타입
export type ErrorMessage = string;

// 필드 에러 인터페이스
export interface FieldError {
  field: string;
  message: ErrorMessage;
  code?: string;
}

// 폼 상태 인터페이스 (프론트엔드용)
export interface FormState<T = Record<string, any>> {
  values: T;
  errors: Record<keyof T, string[]>;
  touched: Record<keyof T, boolean>;
  isSubmitting: boolean;
  isValid: boolean;
  isDirty: boolean;
}