import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductEntity } from 'src/product/domain/entities/product.entity';
import {
  ProductEnum,
  ProductPort,
} from 'src/product/domain/ports/product.port';

@Injectable()
export class FindProductByQueryUseCase {
  constructor(private readonly productPort: ProductPort) {}

  async execute(name?: string, type?: ProductEnum): Promise<ProductEntity[]> {
    const products = await this.productPort.findProductByFilters(name, type);
    if (!products) throw new NotFoundException('No products found');

    return products;
  }
}
