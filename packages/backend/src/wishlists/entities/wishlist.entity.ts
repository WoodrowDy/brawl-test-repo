import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Product } from '../../products/entities/product.entity';

@Entity('wishlists')
@Index('idx_user_product', ['userId', 'productId'], { unique: true }) // 중복 방지 및 조회 최적화