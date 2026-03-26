import React, { useState, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { LoginRequest } from '@brawl-test-repo/shared/types/auth.types';

interface LoginFormProps {
  onSuccess?: () => void;
  className?: string;
}

/**
 * 로그인 폼 컴포넌트
 * - 이메일/비밀번호 입력
 * - 유효성 검사 및 에러 처리
 * - 접근성 고려 (aria-live, 스크린리더 지원)
 */
export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess, className = '' }) => {
  const { login, isLoading, error, getErrorMessage, clearError } = useAuth();
  
  const [formData, setFormData] = useState<LoginRequest>({
    email: '',
    password: '',
  });
  
  const [fieldErrors, setFieldErrors] = useState<Partial<LoginRequest>>({});

  /**
   * 입력값 변경 처리
   */
  const handleInputChange = useCallback((field: keyof LoginRequest, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // 입력 시 해당 필드 에러 클리어
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: undefined }));
    }
    
    // 전역 에러 클리어
    if (error) {
      clearError();
    }
  }, [fieldErrors, error, clearError]);

  /**
   * 클라이언트 사이드 유효성 검사
   */
  const validateForm = useCallback((): boolean => {
    const errors: Partial<LoginRequest> = {};
    
    if (!formData.email.trim()) {
      errors.email = '이메일을 입력해주세요.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = '올바른 이메일 형식을 입력해주세요.';
    }
    
    if (!formData.password.trim()) {
      errors.password = '비밀번호를 입력해주세요.';
    } else if (formData.password.length < 6) {
      errors.password = '비밀번호는 최소 6자 이상이어야 합니다.';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  /**
   * 폼 제출 처리
   */
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const result = await login(formData);
    
    if (result.success) {
      onSuccess?.();
    }
  }, [formData, validateForm, login, onSuccess]);

  // 에러 메시지 생성 (서버 에러 + 필드 에러)
  const errorMessage = getErrorMessage(error);
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  return (
    <div className={`login-form ${className}`}>
      {/* 스크린리더용 제목 */}
      <h2 className="sr-only">로그인</h2>
      
      {/* 에러 메시지 영역 (aria-live로 동적 업데이트 알림) */}
      {errorMessage && (