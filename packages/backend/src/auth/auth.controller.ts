import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  UnauthorizedException,
  BadRequestException
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 사용자 로그인
   * 이메일/비밀번호를 검증하고 JWT 토큰을 발급합니다.
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    try {
      const result = await this.authService.validateUser(loginDto.email, loginDto.password);
      
      if (!result) {
        throw new UnauthorizedException('이메일 또는 비밀번호가 올바르지 않습니다');
      }

      const tokens = await this.authService.generateTokens(result);
      
      return {
        message: '로그인이 완료되었습니다',
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: {
          id: result.id,
          email: result.email,
          name: result.name
        },
        expiresIn: 30 * 60, // 30분 (초 단위)
      };
    } catch (error) {
      if (error.message === 'ACCOUNT_LOCKED') {
        throw new BadRequestException('로그인 시도 횟수가 초과되었습니다. 10분 후에 다시 시도해주세요');
      }
      
      if (error instanceof UnauthorizedException || error instanceof BadRequestException) {
        throw error;
      }
      
      throw new UnauthorizedException('로그인 처리 중 오류가 발생했습니다');
    }
  }

  /**
   * 토큰 갱신
   * 리프레시 토큰을 사용해 새로운 액세스 토큰을 발급합니다.
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    try {
      const result = await this.authService.refreshTokens(refreshTokenDto.refreshToken);
      
      return {
        message: '토큰이 갱신되었습니다',
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        expiresIn: 30 * 60, // 30분 (초 단위)
      };
    } catch (error) {
      throw new UnauthorizedException('유효하지 않은 리프레시 토큰입니다');
    }
  }

  /**
   * 로그아웃
   * 현재 사용자의 토큰을 블랙리스트에 추가하여 무효화합니다.
   */
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Request() req) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      await this.authService.invalidateToken(token);
      
      return {
        message: '로그아웃이 완료되었습니다'
      };
    } catch (error) {
      throw new BadRequestException('로그아웃 처리 중 오류가 발생했습니다');
    }
  }
}