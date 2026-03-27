import React, { useState, useEffect, useRef } from 'react';
import { LoginRequest, AuthError } from '@brawl-and-build/shared';

interface LoginFormProps {
  onSubmit: (data: LoginRequest) => Promise<void>;
  onSuccess: () => void;
  isLoading: boolean;
  error: AuthError | null;
  initialData?: Partial<LoginRequest>;
}

// 로그인 폼 컴포넌트 - 접근성과 UX에 중점
export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  onSuccess,
  isLoading,
  error,
  initialData
}) => {
  const [formData, setFormData] = useState<LoginRequest>({
    email: initialData?.email || '',
    password: initialData?.password || ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // 폼 데이터 세션 저장
  useEffect(() => {
    if (formData.email || formData.password) {
      sessionStorage.setItem('login_form_data', JSON.stringify({
        email: formData.email,
        password: '' // 보안상 비밀번호는 저장하지 않음
      }));
    }
  }, [formData.email]);

  // 에러 발생 시 해당 필드로 포커스 이동
  useEffect(() => {
    if (error) {
      if (error.code === 'INVALID_EMAIL') {
        emailRef.current?.focus();
      } else if (error.code === 'INVALID_PASSWORD') {
        passwordRef.current?.focus();
      }
    }
  }, [error]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // 실시간 유효성 검사
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.email) {
      errors.email = '이메일을 입력해주세요';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = '올바른 이메일 형식을 입력해주세요';
    }

    if (!formData.password) {
      errors.password = '비밀번호를 입력해주세요';
    } else if (formData.password.length < 6) {
      errors.password = '비밀번호는 최소 6자 이상이어야 합니다';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit(formData);
      onSuccess();
    } catch (error) {
      // 에러는 useAuth 훅에서 처리
      console.error('로그인 실패:', error);
    }
  };

  // 키보드 접근성 - Enter로 폼 제출
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSubmit(e as any);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="login-form" noValidate>
      {/* 이메일 입력 필드 */}
      <div className="form-group">
        <label htmlFor="email" className="form-label">
          이메일
        </label>
        <input
          ref={emailRef}
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className={`form-input ${fieldErrors.email || (error?.code === 'INVALID_EMAIL') ? 'error' : ''}`}
          placeholder="이메일을 입력하세요"
          disabled={isLoading}
          autoComplete="email"
          aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          aria-invalid={!!fieldErrors.email || error?.code === 'INVALID_EMAIL'}
        />
        {fieldErrors.email && (
          <span id="email-error" className="error-message" role="alert">
            {fieldErrors.email}
          </span>
        )}
      </div>

      {/* 비밀번호 입력 필드 */}
      <div className="form-group">
        <label htmlFor="password" className="form-label">
          비밀번호
        </label>
        <div className="password-input-wrapper">
          <input
            ref={passwordRef}
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            className={`form-input ${fieldErrors.password || (error?.code === 'INVALID_PASSWORD') ? 'error' : ''}`}
            placeholder="비밀번호를 입력하세요"
            disabled={isLoading}
            autoComplete="current-password"
            aria-describedby={fieldErrors.password ? 'password-error' : undefined}
            aria-invalid={!!fieldErrors.password || error?.code === 'INVALID_PASSWORD'}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            disabled={isLoading}
            aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
          >
            {showPassword ? '숨기기' : '보기'}
          </button>
        </div>
        {fieldErrors.password && (
          <span id="password-error" className="error-message" role="alert">
            {fieldErrors.password}
          </span>
        )}
      </div>

      {/* 전역 에러 메시지 */}
      {error && !fieldErrors.email && !fieldErrors.password && (
        <div className="global-error" role="alert">
          {error.code === 'ACCOUNT_LOCKED' && error.details?.remainingTime && (
            <div>
              <p>계정이 잠겨있습니다.</p>
              <p>남은 시간: {Math.ceil(error.details.remainingTime / 60)}분</p>
            </div>
          )}
          {error.code === 'RATE_LIMIT_EXCEEDED' && (
            <p>너무 많은 시도가 있었습니다. 잠시 후 다시 시도해주세요.</p>
          )}
          {error.code === 'INVALID_CREDENTIALS' && (
            <p>이메일 또는 비밀번호가 올바르지 않습니다.</p>
          )}
          {!['ACCOUNT_LOCKED', 'RATE_LIMIT_EXCEEDED', 'INVALID_CREDENTIALS'].includes(error.code) && (
            <p>{error.message}</p>
          )}
        </div>
      )}

      {/* 제출 버튼 - 큰 터치 영역 */}
      <button
        type="submit"
        className="login-button"
        disabled={isLoading || !formData.email || !formData.password}
        aria-describedby={isLoading ? 'loading-status' : undefined}
      >
        {isLoading ? '로그인 중...' : '로그인'}
      </button>

      {/* 스크린 리더용 로딩 상태 */}
      {isLoading && (
        <span id="loading-status" className="sr-only" aria-live="polite">
          로그인을 처리하고 있습니다. 잠시만 기다려주세요.
        </span>
      )}
    </form>
  );
};