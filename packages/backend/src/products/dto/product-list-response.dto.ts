/**
 * 상품 목록 응답 DTO
 */
export class ProductDto {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  category: string;
  createdAt: Date;
  isWishlisted?: boolean; // 찜 상태 (로그인 시만 포함)
}

export class PaginationDto {
  currentPage: number;
  totalCount: number;
  hasNextPage: boolean;
  nextCursor?: string; // Cursor 페이지네이션 시만 포함
}

export class ProductListResponse {
  products: ProductDto[];
  pagination: PaginationDto;
}