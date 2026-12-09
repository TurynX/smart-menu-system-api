import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductEntity } from 'src/product/domain/entities/product.entity';
import { ProductPort } from 'src/product/domain/ports/product.port';

@Injectable()
export class FindProductByIdUseCase {
  constructor(private readonly productPort: ProductPort) {}

  async execute(id: string): Promise<ProductEntity> {
    const product = await this.productPort.findProductById(id);
    if (!product) throw new NotFoundException('Product not found');

    return product;
  }
}
