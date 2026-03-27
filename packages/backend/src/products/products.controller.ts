import { 
  Controller, 
  Get, 
  Query, 
  UseGuards,
  Request,
  BadRequestException
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { ProductsService } from './products.service';
import { GetProductsDto } from './dto/get-products.dto';
import { ProductListResponse } from './dto/product-list-response.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * 상품 목록 조회 API
   * JWT 토큰이 있으면 찜 상태 포함, 없으면 상품만 조회
   */
  @Get()
  @UseGuards(OptionalJwtAuthGuard) // 선택적 JWT 인증 (로그인/비로그인 모두 허용)
  async getProducts(
    @Query() query: GetProductsDto,
    @Request() req: any
  ): Promise<ProductListResponse> {
    try {
      const userId = req.user?.id || null; // JWT에서 사용자 ID 추출 (없으면 null)
      
      // 찜 상태 포함 여부 확인
      const includeWishlist = query.include_wishlist === 'true' && userId !== null;
      
      const result = await this.productsService.getProducts({
        ...query,
        userId,
        includeWishlist
      });

      return result;
    } catch (error) {
      // 일관된 에러 처리 (로그인 기능과 동일한 패턴)
      throw new BadRequestException('상품 목록을 불러오는데 실패했습니다.');
    }
  }
}