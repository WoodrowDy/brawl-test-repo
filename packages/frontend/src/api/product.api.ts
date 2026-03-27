import axios from 'axios';
import { Product } from '@brawl-and-build/shared';

// Axios 인스턴스 생성 (baseURL 설정)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
});

// JWT 토큰 자동 추가 인터셉터
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 응답 인터셉터 (토큰 만료 처리)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      // 인증 스토어에서 로그아웃 처리
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
    return Promise.reject(error);
  }
);

export interface GetProductsParams {
  category?: string;
  sort: 'price_asc' | 'price_desc' | 'created_at_desc';
  page: number;
  limit: number;
  include_wishlist?: boolean;
}

export interface GetProductsResponse {
  products: Product[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  hasMore: boolean;
}

// 상품 목록 조회 - cursor 페이지네이션 런타임 자동 전환 지원
export const getProducts = async (params: GetProductsParams) => {
  const response = await api.get<GetProductsResponse>('/products', {
    params: {
      category: params.category,
      sort: params