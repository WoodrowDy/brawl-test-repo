import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 12; // bcrypt cost factor
  private readonly MAX_LOGIN_ATTEMPTS = 5; // 최대 로그인 시도 횟수
  private readonly LOCK_TIME = 10 * 60 * 1000; // 10분 (밀리초)

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
  ) {}

  /**
   * 사용자 인증 및 로그인 시도 제한 처리
   */
  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findOne({ where: { email } });
    
    if (!user) {
      return null;
    }

    // 계정 잠금 상태 확인
    if (user.locked_until && new Date() < user.locked_until) {
      throw new Error('ACCOUNT_LOCKED');
    }

    // 비밀번호 검증
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    
    if (!isPasswordValid) {
      // 로그인 실패 시 시도 횟수 증가
      await this.handleFailedLogin(user);
      return null;
    }

    // 로그인 성공 시 실패 카운터 리셋 및 로그인 시간 업데이트
    await this.handleSuccessfulLogin(user);
    
    return user;
  }

  /**
   * 로그인 실패 처리 - 시도 횟수 증가 및 계정 잠금
   */
  private async handleFailedLogin(user: User): Promise<void> {
    user.failed_attempts += 1;

    // 최대 시도 횟수 초과 시 계정 잠금
    if (user.failed_attempts >= this.MAX_LOGIN_ATTEMPTS) {
      user.locked_until = new Date(Date.now() + this.LOCK_TIME);
    }

    await this.userRepository.save(user);
  }

  /**
   * 로그인 성공 처리 - 실패 카운터 리셋
   */
  private async handleSuccessfulLogin(user: User): Promise<void> {
    user.failed_attempts = 0;
    user.locked_until = null;
    user.last_login = new Date();
    
    await this.userRepository.save(user);
  }

  /**
   * JWT 토큰 생성 (Access Token + Refresh Token)
   */
  async generateTokens(user: User) {
    const payload = { email: user.email, sub: user.id };

    // Access Token (30분)
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: '30m',
    });

    // Refresh Token (7일)
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
    });

    // Redis에 리프레시 토큰 저장 (7일)
    await this.redisService.set(
      `refresh_token:${user.id}`, 
      refreshToken, 
      7 * 24 * 60 * 60
    );

    return { accessToken, refreshToken };
  }

  /**
   * 리프레시 토큰을 사용한 토큰 갱신
   */
  async refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      // Redis에서 리프레시 토큰 검증
      const storedToken = await this.redisService.get(`refresh_token:${payload.sub}`);
      
      if (!storedToken || storedToken !== refreshToken) {
        throw new UnauthorizedException('유효하지 않은 리프레시 토큰');
      }

      // 사용자 정보 조회
      const user = await this.userRepository.findOne({ where: { id: payload.sub } });
      
      if (!user) {
        throw new UnauthorizedException('사용자를 찾을 수 없습니다');
      }

      // 새로운 토큰 생성
      return await this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException('토큰 갱신에 실패했습니다');
    }
  }

  /**
   * 토큰 블랙리스트 처리 (로그아웃)
   */
  async invalidateToken(token: string): Promise<void> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('JWT_SECRET'),
      });

      // 토큰을 블랙리스트에 추가 (만료시간까지 보관)
      const ttl = payload.exp - Math.floor(Date.now() / 1000);
      await this.redisService.set(`blacklist:${token}`, 'true', ttl);

      // 리프레시 토큰도 제거
      await this.redisService.del(`refresh_token:${payload.sub}`);
    } catch (error) {
      // 이미 만료된 토큰인 경우 무시
    }
  }

  /**
   * 토큰 블랙리스트 확인
   */
  async isTokenBlacklisted(token: string): Promise<boolean> {
    const result = await this.redisService.get(`blacklist:${token}`);
    return !!result;
  }

  /**
   * 비밀번호 해싱
   */
  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, this.SALT_ROUNDS);
  }
}