import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';

/**
 * 인증 모듈
 * JWT 기반 로그인, Refresh Token 관리를 담당
 */
@Module({
  imports: [
    // User 및 RefreshToken 엔티티를 TypeORM에 등록
    TypeOrmModule.forFeature([User, RefreshToken]),
    
    // Passport 설정 - local, jwt 전략 사용
    PassportModule.register({ defaultStrategy: 'jwt' }),
    
    // JWT 모듈 설정 - Access Token용
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '30m', // Access Token 30분
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, LocalStrategy],
  exports: [AuthService, JwtStrategy, PassportModule],
})
export class AuthModule {}