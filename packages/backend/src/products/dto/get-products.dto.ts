import { IsOptional, IsString, IsNumberString, IsIn, IsEnum } from 'class-validator';
import { Transform } from 'class-transformer';

export class GetProductsDto {
  /**
   * 페이지 번호 (1부터 시작)
   */
  @IsOptional()
  @IsNumberString()
  @Transform(({ value }) => parseInt(value))
  page?: number;

  /**
   * 페이지당 아이템 수 (기본값: 20)
   */
  @IsOptional()
  @IsNumberString()
  @Transform(({ value }) => parseInt(value))
  limit?: number;

  /**
   * 카테고리 필터 (대분류만 MVP 범위)
   */
  @IsOptional()
  @IsString()
  category?: string;

  /**
   * 정렬 옵션 (3가지: 가격 오름차순/내림차순, 최신순)
   */
  @IsOptional()
  @IsIn(['price_asc', 'price_desc', 'latest'])
  sort?: 'price_asc' | 'price_desc' | 'latest';

  /**
   * Cursor 페이지네이션용 (10만건 이상에서 자동 적용)
   */
  @IsOptional()
  @IsString()
  cursor?: string;

  /**
   * 찜 상태 포함 여부 (JWT 토큰 필요)
   */
  @IsOptional()
  @IsString()
  include_wishlist?: string;
}