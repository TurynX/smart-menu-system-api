import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthPort } from 'src/auth/domain/ports/auth.port';
import {
  ProductPort,
  ProductEnum,
} from 'src/product/domain/ports/product.port';

@Injectable()
export class UpdateProductUseCase {
  constructor(
    private readonly authPort: AuthPort,
    private readonly productPort: ProductPort,
  ) {}

  async execute(
    productId: string,
    userId: string,
    name?: string,
    price?: number,
    type?: ProductEnum,
  ) {
    const isAdmin = await this.authPort.findUser(userId, undefined);
    if (!isAdmin || isAdmin?.role !== 'admin') {
      throw new ForbiddenException(
        'You are not authorized to update a product',
      );
    }

    const productExists = await this.productPort.findProductById(productId);
    if (!productExists) throw new NotFoundException('Product not found');

    if (productExists.name === name)
      throw new BadRequestException('Product name already exists');

    const product = await this.productPort.updateProduct(
      productExists.id,
      name,
      price,
      type,
    );

    return product;
  }
}
