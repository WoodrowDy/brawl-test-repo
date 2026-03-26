import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshTokenDto {
  @IsString({ message: '유효한 리프레시 토큰을 입력해주세요' })
  @IsNotEmpty({ message: '리프레시 토큰이 필요합니다' })
  refreshToken: string;
}