// 상품 관련 공유 타입 정의

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductWithWishlist extends Product {
  isWishlisted: boolean;
}

export interface ProductListItem {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  category: string;
  createdAt: string;
  isWishlisted?: boolean;
}

// 정렬 옵션
export enum ProductSortOption {
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  LATEST = 'latest'
}

// 카테고리 (대분류만 MVP 범위)
export enum ProductCategory {
  ELECTRONICS = 'electronics',
  FASHION = 'fashion',
  HOME = 'home',
  BOOKS = 'books',
  SPORTS = 'sports'
}

// 상품 목록 조회 요청 파라미터
export interface ProductListParams {
  page?: number;
  limit?: number;
  category?: ProductCategory;
  sort?: ProductSortOption;
  include_wishlist?: boolean;
  cursor?: string; // cursor 페이지네이션용
}

// 페이지네이션 정보
export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasNext: boolean;
  hasPrev: boolean;
  nextCursor?: string; // cursor 페이지네이션용
}

// 상품 목록 조회 응답
export interface ProductListResponse {
  products: ProductListItem[];
  pagination: PaginationInfo;
}

// 상품 상세 조회 응답
export interface ProductDetailResponse {
  product: ProductWithWishlist;
}

// 찜 상태 변경 요청
export interface WishlistToggleRequest {
  productId: string;
}

// 찜 상태 변경 응답
export interface WishlistToggleResponse {
  productId: string;
  isWishlisted: boolean;
}