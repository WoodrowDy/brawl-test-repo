import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';

/**
 * 인증 서비스
 * JWT 토큰 생성, 사용자 인증, 토큰 관리 등을 담당
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * 사용자 인증 검증 (Local Strategy에서 사용)
   * @param email 이메일
   * @param password 비밀번호
   * @returns 인증된 사용자 정보 또는 null
   */
  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { email },
      select: ['id', 'email', 'password', 'isLocked', 'failedLoginAttempts', 'lockedAt'],
    });

    if (!user) {
      throw new UnauthorizedException({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: '이메일 또는 비밀번호가 일치하지 않습니다.',
        },
      });
    }

    // 계정 잠금 확인
    if (user.isLocked && user.lockedAt) {
      const lockDuration = 30 * 60 * 1000; // 30분
      const lockExpired = Date.now() - user.lockedAt.getTime() > lockDuration;
      
      if (!lockExpired) {
        const remainingTime = Math.ceil(
          (lockDuration - (Date.now() - user.lockedAt.getTime())) / 1000 / 60
        );
        
        throw new ForbiddenException({
          success: false,
          error: {
            code: 'ACCOUNT_LOCKED',
            message: '계정이 잠겨있습니다. 잠시 후 다시 시도해주세요.',
            remainingMinutes: remainingTime,
          },
        });
      } else {
        // 잠금 해제
        await this.userRepository.update(user.id, {
          isLocked: false,
          failedLoginAttempts: 0,
          lockedAt: null,
        });
        user.isLocked = false;
        user.failedLoginAttempts = 0;
      }
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      // 로그인 실패 횟수 증가
      const newFailedAttempts = user.failedLoginAttempts + 1;
      const shouldLock = newFailedAttempts >= 5; // 5회 실패 시 잠금
      
      await this.userRepository.update(user.id, {
        failedLoginAttempts: newFailedAttempts,
        isLocked: shouldLock,
        lockedAt: shouldLock ? new Date() : null,
      });

      if (shouldLock) {
        throw new ForbiddenException({
          success: false,
          error: {
            code: 'ACCOUNT_LOCKED',
            message: '로그인 시도가 5회 실패하여 계정이 30분간 잠겼습니다.',
            remainingMinutes: 30,
          },
        });
      }

      throw new UnauthorizedException({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: '이메일 또는 비밀번호가 일치하지 않습니다.',
          remainingAttempts: 5 - newFailedAttempts,
        },
      });
    }

    // 로그인 성공 시 실패 횟수 초기화
    if (user.failedLoginAttempts > 0) {
      await this.userRepository.update(user.id, {
        failedLoginAttempts: 0,
        lastLoginAt: new Date(),
      });
    }

    const { password: _, ...result } = user;
    return result;
  }

  /**
   * 로그인 처리
   * Access Token과 Refresh Token 생성
   */
  async login(user: any) {
    const payload = { sub: user.id, email: user.email };
    
    // Access Token 생성 (30분)
    const accessToken = this.jwtService.sign(payload);
    
    // Refresh Token 생성 (30일)
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: '30d',
    });

    // 기존 Refresh Token 삭제
    await this.refreshTokenRepository.delete({ user: { id: user.id } });

    // 새 Refresh Token 저장
    const refreshTokenEntity = this.refreshTokenRepository.create({
      token: refreshToken,
      user: { id: user.id },
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30일 후
    });
    
    await this.refreshTokenRepository.save(refreshTokenEntity);

    return {
      accessToken,
      refreshToken,
      user,
    };
  }

  /**
   * Refresh Token으로 Access Token 갱신
   */
  async refreshToken(refreshToken: string) {
    try {
      // Refresh Token 검증
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      // DB에서 Refresh Token 확인
      const tokenEntity = await this.refreshTokenRepository.findOne({
        where: { token: refreshToken },
        relations: ['user'],
      });

      if (!tokenEntity || tokenEntity.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // 새로운 토큰 쌍 생성
      const user = tokenEntity.user;
      const newPayload = { sub: user.id, email: user.email };
      
      const newAccessToken = this.jwtService.sign(newPayload);
      const newRefreshToken = this.jwtService.sign(newPayload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '30d',
      });

      // 새 Refresh Token으로 업데이트
      await this.refreshTokenRepository.update(tokenEntity.id, {
        token: newRefreshToken,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new UnauthorizedException({
        success: false,
        error: {
          code: 'REFRESH_TOKEN_EXPIRED',
          message: '인증 정보가 만료되었습니다. 다시 로그인해주세요.',
        },
      });
    }
  }

  /**
   * 로그아웃 처리
   * Refresh Token 무효화
   */
  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.delete({ token: refreshToken });
  }

  /**
   * JWT payload로 사용자 조회
   * JWT Strategy에서 사용
   */
  async findUserById(userId: number) {
    const user = await this.userRepository.findOne({
      where