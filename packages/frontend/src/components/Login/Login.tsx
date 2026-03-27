import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { LoginForm } from './LoginForm';
import { useAuth } from '../../hooks/useAuth';
import { useTokenExpiry } from '../../hooks/useTokenExpiry';
import { TokenExpiryModal } from '../Common/TokenExpiryModal';
import './Login.css';

// 메인 로그인 페이지 컴포넌트
export const Login: React.FC = () => {
  const { isAuthenticated, login, isLoading, error } = useAuth();
  const { showExpiryWarning, timeRemaining, extendSession, dismissWarning } = useTokenExpiry();
  const [sessionData, setSessionData] = useState<any>(null);

  // 세션 복원 데이터 확인
  useEffect(() => {
    const savedData = sessionStorage.getItem('login_form_data');
    if (savedData) {
      try {
        setSessionData(JSON.parse(savedData));
      } catch (error) {
        console.error('세션 데이터 복원 실패:', error);
        sessionStorage.removeItem('login_form_data');
      }
    }
  }, []);

  // 이미 로그인된 사용자는 대시보드로 리다이렉트
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLoginSuccess = () => {
    // 로그인 성공 시 세션 데이터 삭제
    sessionStorage.removeItem('login_form_data');
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        <div className="login-header">
          <h1>로그인</h1>
          <p>계정에 로그인하여 서비스를 이용하세요</p>
        </div>

        <LoginForm
          onSubmit={login}
          onSuccess={handleLoginSuccess}
          isLoading={isLoading}
          error={error}
          initialData={sessionData}
        />

        {/* 토큰 만료 경고 모달 */}
        {showExpiryWarning && (
          <TokenExpiryModal
            timeRemaining={timeRemaining}
            onExtend={extendSession}
            onDismiss={dismissWarning}
          />
        )}
      </div>
    </div>
  );
};