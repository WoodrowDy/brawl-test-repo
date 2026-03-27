import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Response,
  HttpCode,
  HttpStatus,
  Get,
  UnauthorizedException,
} from '@nestjs/common';
import { Response as ExpressResponse, Request as ExpressRequest } from 'express';
import { Throttle } from '@nestjs/throttler';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * 인증 관련 API 엔드포인트
 * 로그인, 토큰 갱신, 로그아웃 처리
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 사용자 로그인
   * Rate Limiting: 5분간 5회 시도 제한
   */
  @Post('login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  @Throttle(5, 300) // 5분간 5회 제한
  async login(
    @Body() loginDto: LoginDto,
    @Request() req: ExpressRequest & { user: any },
    @Response({ passthrough: true }) res: ExpressResponse,
  ) {
    const result = await this.authService.login(req.user);
    
    // Refresh Token을 httpOnly 쿠키로 설정 (30일)
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30일
    });

    return {
      success: true,
      data: {
        accessToken: result.accessToken,
        user: {
          id: result.user.id,
          email: result.user.email,
          isLocked: result.user.isLocked,
        },
        expiresIn: 30 * 60, // 30분 (초 단위)
      },
      message: '로그인이 완료되었습니다.',
    };
  }

  /**
   * Access Token 갱신
   * Refresh Token을 사용하여 새로운 Access Token 발급
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshToken(
    @Request() req: ExpressRequest,
    @Response({ passthrough: true }) res: ExpressResponse,
  ) {
    const refreshToken = req.cookies?.refreshToken;
    
    if (!refreshToken) {
      throw new UnauthorizedException({
        success: false,
        error: {
          code: 'REFRESH_TOKEN_MISSING',
          message: '인증 정보가 없습니다. 다시 로그인해주세요.',
        },
      });
    }

    const result = await this.authService.refreshToken(refreshToken);
    
    // 새로운 Refresh Token을 쿠키로 설정
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30일
    });

    return {
      success: true,
      data: {
        accessToken: result.accessToken,
        expiresIn: 30 * 60, // 30분 (초 단위)
      },
      message: '토큰이 갱신되었습니다.',
    };
  }

  /**
   * 로그아웃
   * Refresh Token을 무효화하고 쿠키 삭제
   */
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(
    @Request() req: ExpressRequest,
    @Response({ passthrough: true }) res: ExpressResponse,
  ) {
    const refreshToken = req.cookies?.refreshToken;
    
    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }
    
    // Refresh Token 쿠키 삭제
    res.clearCookie('refreshToken');

    return {
      success: true,
      message: '로그아웃이 완료되었습니다.',
    };
  }

  /**
   * 현재 사용자 정보 조회
   * Access Token 검증용
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req: ExpressRequest & { user: any }) {
    return {
      success: true,
      data: {
        id: req.user.id,
        email: req.user.email,
        isLocked: req.user.isLocked,
        lastLoginAt: req.user.lastLoginAt,
      },
    };
  }
}