import { useState, useCallback } from 'react';
import { Product } from '@brawl-and-build/shared';
import * as productApi from '../api/product.api';
import { useAuthStore } from '../stores/authStore';

interface ProductListState {
  products: Product[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  totalPages: number;
  currentPage: number;
}

interface ProductFilters {
  category: string;
  sort: 'price_asc' | 'price_desc' | 'created_at_desc';
  page: number;
}

export const useProductList = () => {
  const [state, setState] = useState<ProductListState>({
    products: [],
    loading: false,
    error: null,
    hasMore: false,
    totalPages: 1,
    currentPage: 1
  });

  const { isAuthenticated } = useAuthStore();

  // 상품 목록 로드
  const loadProducts = useCallback(async (filters: ProductFilters) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // JWT 토큰 존재 여부에 따른 찜 상태 포함 여부 결정
      const includeWishlist = isAuthenticated;
      
      const response = await productApi.getProducts({
        category: filters.category || undefined,
        sort: filters.sort,
        page: filters.page,
        limit: 20, // 20개 단위 페이지네이션
        include_wishlist: includeWishlist
      });

      setState(prev => ({
        ...prev,
        products: response.data.products,
        loading: false,
        hasMore: response.data.hasMore,
        totalPages: response.data.totalPages,
        currentPage: filters.page
      }));
    } catch (error: any) {
      // 로그인 기능과 동일한 에러 처리 패턴
      let errorMessage = '상품을 불러오는 중 오류가 발생했습니다.';
      
      if (error.response?.status === 401) {
        errorMessage = '로그인이 필요합니다.';
      } else if (error.response?.status >= 500) {
        errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
      } else if (!navigator.onLine) {
        errorMessage = '네트워크 연결을 확인해주세요.';
      }

      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage
      }));
    }
  }, [isAuthenticated]);

  // 찜 상태 토글
  const toggleWishlist = useCallback(async (productId: string, isWished: boolean) => {
    if (!isAuthenticated) {
      setState(prev => ({
        ...prev,
        error: '찜 기능을 사용하려면 로그인이 필요합니다.'
      }));
      return;
    }

    try {
      if (isWished) {
        await productApi.addToWishlist(productId);
      } else {
        await productApi.removeFromWishlist(productId);
      }

      // 찜 상태 업데이트
      setState(prev => ({
        ...prev,
        products: prev.products.map(product =>
          product.id === productId
            ? { ...product, isWished }
            : product
        ),
        error: null
      }));
    } catch (error: any) {
      let errorMessage = '찜 처리 중 오류가 발생했습니다.';
      
      if (error.response?.status === 401) {
        errorMessage = '로그인이 만료되었습니다. 다시 로그인해주세요.';
      }

      setState(prev => ({
        ...prev,
        error: errorMessage
      }));
    }
  }, [isAuthenticated]);

  return {
    ...state,
    loadProducts,
    toggleWishlist
  };
};