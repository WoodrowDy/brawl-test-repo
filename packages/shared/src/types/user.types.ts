// 사용자 관련 확장 타입 정의

import { User } from './auth.types';

// 사용자 프로필 업데이트 요청
export interface UpdateUserProfileRequest {
  name?: string;
  email?: string;
}

// 사용자 프로필 응답
export interface UserProfile extends User {
  lastLoginAt: string | null;
  loginCount: number;
  isEmailVerified: boolean;
}

// 사용자 설정 인터페이스
export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    push: boolean;
  };
}

// 사용자 상태 열거형
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  BLOCKED = 'BLOCKED',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION'
}

// 확장된 사용자 정보 (관리자용)
export interface ExtendedUser extends User {
  status: UserStatus;
  lastLoginAt: string | null;
  loginCount: number;
  failedLoginAttempts: number;
  blockedUntil: string | null;
  settings: UserSettings;
}