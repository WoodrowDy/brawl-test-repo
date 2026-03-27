/**
 * ProductsService.getProducts 메서드 옵션 인터페이스
 */
export interface GetProductsOptions {
  page?: number;
  limit?: number;
  category?: string;
  sort?: 'price_asc' | 'price_desc' | 'latest';
  cursor?: string;
  userId?: number | null;
  includeWishlist?: boolean;
}