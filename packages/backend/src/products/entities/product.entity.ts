import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('products')
@Index('idx_category_price_created', ['category', 'price', 'createdAt']) // 복합 인덱스로 가격 정렬 성능 최적화
@Index('idx_created_at_id', ['createdAt', 'id']) // 최신순 정렬 최적화
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * 상품명
   */
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /**
   * 상품 가격
   */
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  /**
   * 상품 이미지 URL
   */
  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl: string;

  /**
   * 카테고리 (대분류만 MVP 범위)
   */
  @Column({ type: 'varchar', length: 100 })
  category: string;

  /**
   * 상품 설명
   */
  @Column({ type: 'text', nullable: true })
  description: string;

  /**
   * 재고 수량
   */
  @Column({ type: 'int', default: 0 })
  stockQuantity: number;

  /**
   * 상품 상태 (active, inactive, soldout)
   */
  @Column({ type: 'enum', enum: ['active', 'inactive', 'soldout'], default: 'active' })
  status: 'active' | 'inactive' | 'soldout';

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}