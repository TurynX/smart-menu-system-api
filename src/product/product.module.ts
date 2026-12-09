import { Module } from '@nestjs/common';
import { CreateProductUsecase } from './application/use-cases/create-product.use-case';
import { ProductRepository } from './infrastructure/repositories/product.repository';
import { ProductPort } from './domain/ports/product.port';
import { AuthModule } from 'src/auth/auth.module';
import { ProductController } from './infrastructure/controllers/product.controller';
import { PrismaService } from 'src/lib/repository/prisma.service';
import { FindProductByQueryUseCase } from './application/use-cases/find-product-by-query';
import { FindAllProductsUseCase } from './application/use-cases/find-all-products.use-case';
import { UpdateProductUseCase } from './application/use-cases/update-product.use-case';
import { DeleteProductUseCase } from './application/use-cases/delete-product.use-case';
import { FindProductByIdUseCase } from './application/use-cases/find-product-by-id.use.case';

@Module({
  imports: [AuthModule],
  providers: [
    PrismaService,
    { useClass: ProductRepository, provide: ProductPort },
    CreateProductUsecase,
    FindProductByIdUseCase,
    FindProductByQueryUseCase,
    FindAllProductsUseCase,
    UpdateProductUseCase,
    DeleteProductUseCase,
  ],
  controllers: [ProductController],
  exports: [ProductPort],
})
export class ProductModule {}
