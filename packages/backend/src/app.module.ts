import { ProductsModule } from './products/products.module';
import { AuthModule } from './auth/auth.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ProductsModule,
    AuthModule,
    ConfigModule.forRoot({ isGlobal: true }),
    // 여기에 기능 모듈을 추가하세요 (Build 시 자동 패치됩니다)
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
