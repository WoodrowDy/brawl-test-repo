import React from 'react';

interface ProductListFormProps {
  filters: {
    category: string;
    sort: 'price_asc' | 'price_desc' | 'created_at_desc';
    page: number;
  };
  onFiltersChange: (filters: ProductListFormProps['filters']) => void;
  loading: boolean;
}

export const ProductListForm: React.FC<ProductListFormProps> = ({
  filters,
  onFiltersChange,
  loading
}) => {
  // 카테고리 변경 핸들러
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFiltersChange({
      ...filters,
      category: e.target.value
    });
  };

  // 정렬 변경 핸들러
  const handleSortChange = (sort: typeof filters.sort) => {
    onFiltersChange({
      ...filters,
      sort
    });
  };

  // 가격 정렬 토글 핸들러
  const togglePriceSort = () => {
    const newSort = filters.sort === 'price_asc' ? 'price_desc' : 'price_asc';
    handleSortChange(newSort);
  };

  return (
    <div className="product-list-form">
      {/* 카테고리 필터 */}
      <div className="filter-section">
        <label htmlFor="category-select" className="filter-label">
          카테고리
        </label>
        <select
          id="category-select"
          value={filters.category}
          onChange={handleCategoryChange}
          disabled={loading}
          className="category-select"
        >
          <option value="">전체</option>
          <option value="electronics">전자제품</option>
          <option value="clothing">의류</option>
          <option value="books">도서</option>
          <option value="home">홈&리빙</option>
          <option value="sports">스포츠</option>
        </select>
      </div>

      {/* 정렬 옵션 - 2단 구조 (모바일 44px 터치 영역 확보) */}
      <div className="sort-section">
        {/* 1단: 가격 정렬 토글 */}
        <div className="price-sort-row">
          <button
            className={`sort-btn price-toggle ${
              filters.sort.startsWith('price') ? 'active' : ''
            }`}
            onClick={togglePriceSort}
            disabled={loading}
            aria-label={
              filters.sort === 'price_asc' 
                ? '가격 내림차순으로 변경' 
                : '가격 오름차순으로 변경'
            }
          >
            <span className="sort-text">가격</span>
            <span className="sort-arrow">
              {filters.sort === 'price_asc' ? '↑' : '↓'}
            </span>
          </button>
        </div>

        {/* 2단: 최신순 */}
        <div className="date-sort-row">
          <button
            className={`sort-btn ${
              filters.sort === 'created_at_desc' ? 'active' : ''
            }`}
            onClick={() => handleSortChange('created_at_desc')}
            disabled={loading}
          >
            <span className="sort-text">최신순</span>
          </button>
        </div>
      </div>
    </div>
  );
};