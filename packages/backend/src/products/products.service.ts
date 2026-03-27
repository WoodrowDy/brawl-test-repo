import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Product } from './entities/product.entity';
import { Wishlist } from '../wishlists/entities/wishlist.entity';
import { GetProductsOptions } from './dto/get-products-options.interface';
import { ProductListResponse } from './dto/product-list-response.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Wishlist)
    private readonly wishlistRepository: Repository<Wishlist>
  ) {}

  /**
   * 상품 목록 조회 서비스
   * 로그인/비로그인 사용자별 최적화된 쿼리 실행
   */
  async getProducts(options: GetProductsOptions): Promise<ProductListResponse> {
    const {
      page = 1,
      limit = 20,
      category,
      sort = 'latest',
      cursor,
      userId,
      includeWishlist = false
    } = options;

    // 기본 쿼리 빌더 생성
    let queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .select([
        'product.id',
        'product.name',
        'product.price',
        'product.imageUrl',
        'product.category',
        'product.createdAt'
      ]);

    // 찜 상태 포함 시 LEFT JOIN (로그인 사용자만)
    if (includeWishlist && userId) {
      queryBuilder = queryBuilder
        .leftJoin(
          'wishlist',
          'w',
          'w.productId = product.id AND w.userId = :userId',
          { userId }
        )
        .addSelect('CASE WHEN w.id IS NOT NULL THEN true ELSE false END', 'isWishlisted');
    }

    // 카테고리 필터 적용
    if (category) {
      queryBuilder = queryBuilder.andWhere('product.category = :category', { category });
    }

    // 정렬 조건 적용 (복합 인덱스 활용)
    queryBuilder = this.applySortOrder(queryBuilder, sort);

    // cursor 페이지네이션 vs offset 페이지네이션 자동 전환
    const totalCount = await queryBuilder.getCount();
    const shouldUseCursor = totalCount > 100000; // 10만건 이상 시 cursor 사용

    if (shouldUseCursor && cursor) {
      queryBuilder = this.applyCursorPagination(queryBuilder, cursor, sort);
    } else {
      // 일반 offset 페이지네이션
      const offset = (page - 1) * limit;
      queryBuilder = queryBuilder.skip(offset).take(limit);
    }

    // 쿼리 실행
    const products = await queryBuilder.getRawMany();

    // 다음 페이지 cursor 계산 (cursor 페이지네이션 사용 시)
    let nextCursor = null;
    if (shouldUseCursor && products.length === limit) {
      const lastProduct = products[products.length - 1];
      nextCursor = this.generateCursor(lastProduct, sort);
    }

    // 응답 데이터 변환
    const transformedProducts = products.map(product => ({
      id: product.product_id,
      name: product.product_name,
      price: product.product_price,
      imageUrl: product.product_imageUrl,
      category: product.product_category,
      createdAt: product.product_createdAt,
      isWishlisted: includeWishlist ? Boolean(product.isWishlisted) : undefined
    }));

    return {
      products: transformedProducts,
      pagination: {
        currentPage: page,
        totalCount,
        hasNextPage: shouldUseCursor 
          ? nextCursor !== null 
          : (page * limit) < totalCount,
        nextCursor: shouldUseCursor ? nextCursor : undefined
      }
    };
  }

  /**
   * 정렬 조건 적용 (복합 인덱스 최적화)
   */
  private applySortOrder(
    queryBuilder: SelectQueryBuilder<Product>,
    sort: string
  ): SelectQueryBuilder<Product> {
    switch (sort) {
      case 'price_asc':
        return queryBuilder
          .orderBy('product.category', 'ASC')
          .addOrderBy('product.price', 'ASC')
          .addOrderBy('product.createdAt', 'DESC');
      
      case 'price_desc':
        return queryBuilder
          .orderBy('product.category', 'ASC')
          .addOrderBy('product.price', 'DESC')
          .addOrderBy('product.createdAt', 'DESC');
      
      case 'latest':
      default:
        return queryBuilder
          .orderBy('product.createdAt', 'DESC')
          .addOrderBy('product.id', 'DESC'); // 동시간 생성 상품 정렬 보장
    }
  }

  /**
   * Cursor 페이지네이션 조건 적용
   */
  private applyCursorPagination(
    queryBuilder: SelectQueryBuilder<Product>,
    cursor: string,
    sort: string
  ): SelectQueryBuilder<Product> {
    const cursorData = this.decodeCursor(cursor);
    
    switch (sort) {
      case 'price_asc':
        return queryBuilder.andWhere(
          '(product.price > :cursorPrice OR (product.price = :cursorPrice AND product.id > :cursorId))',
          { cursorPrice: cursorData.price, cursorId: cursorData.id }
        );
      
      case 'price_desc':
        return queryBuilder.andWhere(
          '(product.price < :cursorPrice OR (product.price = :cursorPrice AND product.id > :cursorId))',
          { cursorPrice: cursorData.price, cursorId: cursorData.id }
        );
      
      case 'latest':
      default:
        return queryBuilder.andWhere(
          '(product.createdAt < :cursorCreatedAt OR (product.createdAt = :cursorCreatedAt AND product.id < :cursorId))',
          { cursorCreatedAt: cursorData.createdAt, cursorId: cursorData.id }
        );
    }
  }

  /**
   * Cursor 생성 (Base64 인코딩)
   */
  private generateCursor(product: any, sort: string): string {
    const cursorData = {
      id: product.product_id,
      createdAt: product.product_createdAt,
      price: product.product_price
    };
    
    return Buffer.from(JSON.stringify(cursorData)).toString('base64');
  }

  /**
   * Cursor 디코딩
   */
  private decodeCursor(cursor: string): any {
    try {
      const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
      return JSON.parse(decoded);
    } catch (error) {
      throw new Error('Invalid cursor format');
    }
  }
}