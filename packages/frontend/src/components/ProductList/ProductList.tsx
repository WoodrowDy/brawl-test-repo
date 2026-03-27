import React, { useState, useEffect } from 'react';
import { useProductList } from '../../hooks/useProductList';
import { ProductListForm } from './ProductListForm';
import { Product } from '@brawl-and-build/shared';
import './ProductList.css';

export const ProductList: React.FC = () => {
  const [filters, setFilters] = useState({
    category: '',
    sort: 'created_at_desc' as 'price_asc' | 'price_desc' | 'created_at_desc',
    page: 1
  });

  const {
    products,
    loading,
    error,
    hasMore,
    totalPages,
    loadProducts,
    toggleWishlist
  } = useProductList();

  // 초기 로드
  useEffect(() => {
    loadProducts(filters);
  }, [filters]);

  // 찜 토글 핸들러
  const handleWishlistToggle = async (productId: string, isWished: boolean) => {
    try {
      await toggleWishlist(productId, !isWished);
    } catch (err) {
      // 에러는 커스텀 훅에서 처리
    }
  };

  // 페이지네이션 핸들러
  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  // 필터 변경 핸들러
  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters({ ...newFilters, page: 1 }); // 필터 변경 시 첫 페이지로 리셋
  };

  return (
    <div className="product-list">
      {/* 에러 알림 - 로그인 기능과 동일한 인라인 패턴 */}
      {error && (
        <div className="error-alert" role="alert">
          <span className="error-icon">⚠️</span>
          {error}
        </div>
      )}

      {/* 필터 및 정렬 폼 */}
      <ProductListForm
        filters={filters}
        onFiltersChange={handleFiltersChange}
        loading={loading}
      />

      {/* 상품 목록 */}
      <div className="product-grid">
        {loading && products.length === 0 ? (
          <div className="loading-skeleton">
            {/* 스켈레톤 로딩 UI */}
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="product-skeleton">
                <div className="skeleton-image"></div>
                <div className="skeleton-text"></div>
                <div className="skeleton-price"></div>
              </div>
            ))}
          </div>
        ) : (
          products.map((product: Product) => (
            <div key={product.id} className="product-card">
              <div className="product-image-container">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="product-image"
                  loading="lazy"
                />
                {/* 찜 버튼 - 모바일 44px 터치 영역 확보 */}
                <button
                  className={`wishlist-btn ${product.isWished ? 'wished' : ''}`}
                  onClick={() => handleWishlistToggle(product.id, product.isWished)}
                  aria-label={product.isWished ? '찜 해제' : '찜 추가'}
                >
                  <span className="wishlist-icon">
                    {product.isWished ? '❤️' : '🤍'}
                  </span>
                </button>
              </div>
              
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-price">
                  {product.price.toLocaleString()}원
                </p>
                <p className="product-category">{product.category}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => handlePageChange(filters.page - 1)}
            disabled={filters.page === 1 || loading}
            aria-label="이전 페이지"
          >
            이전
          </button>
          
          <div className="pagination-numbers">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = Math.max(1, filters.page - 2) + i;
              if (page > totalPages) return null;
              
              return (
                <button
                  key={page}
                  className={`pagination-number ${page === filters.page ? 'active' : ''}`}
                  onClick={() => handlePageChange(page)}
                  disabled={loading}
                >
                  {page}
                </button>
              );
            })}
          </div>
          
          <button
            className="pagination-btn"
            onClick={() => handlePageChange(filters.page + 1)}
            disabled={filters.page === totalPages || loading}
            aria-label="다음 페이지"
          >
            다음
          </button>
        </div>
      )}
    </div>
  );
};