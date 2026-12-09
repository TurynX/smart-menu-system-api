import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard } from 'src/auth/infrastructure/guards/auth.guard';
import {
  CreateProductDto,
  GetProductsQueryDto,
  UpdateProductDto,
} from '../dtos/product.dto';
import { CreateProductUsecase } from 'src/product/application/use-cases/create-product.use-case';
import { FindProductByQueryUseCase } from 'src/product/application/use-cases/find-product-by-query';
import { FindAllProductsUseCase } from 'src/product/application/use-cases/find-all-products.use-case';
import { UpdateProductUseCase } from 'src/product/application/use-cases/update-product.use-case';
import { DeleteProductUseCase } from 'src/product/application/use-cases/delete-product.use-case';
import { FindProductByIdUseCase } from 'src/product/application/use-cases/find-product-by-id.use.case';

@UseGuards(AuthGuard)
@Controller('product')
export class ProductController {
  constructor(
    private readonly createProductUseCase: CreateProductUsecase,
    private readonly findProductByIdUseCase: FindProductByIdUseCase,
    private readonly findProductByQueryUseCase: FindProductByQueryUseCase,
    private readonly findAllProductUseCase: FindAllProductsUseCase,
    private readonly updateProductUseCase: UpdateProductUseCase,
    private readonly deleteProductUseCase: DeleteProductUseCase,
  ) {}
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createProduct(@Req() req: Request, @Body() body: CreateProductDto) {
    const userId = req['user'].sub;
    if (!userId) throw new UnauthorizedException('UserId not provided');

    const product = await this.createProductUseCase.execute(
      userId,
      body.name,
      body.price,
      body.type,
    );

    return { message: 'Product created successfully', data: product };
  }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  async findProductsByQuery(@Query() query: GetProductsQueryDto) {
    if (!query.search && !query.category) {
      throw new BadRequestException('Search or category is required');
    }
    const product = await this.findProductByQueryUseCase.execute(
      query.search,
      query.category,
    );

    return { message: 'Product found successfully', data: product };
  }

  @Get('/:productId')
  @HttpCode(HttpStatus.OK)
  async findProductById(@Param('productId') productId: string) {
    const product = await this.findProductByIdUseCase.execute(productId);

    return { message: 'Product found successfully', data: product };
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAllProducts() {
    const product = await this.findAllProductUseCase.execute();

    if (product.length === 0)
      return { message: 'Products not found', data: [] };

    return { message: 'Products found successfully', data: product };
  }

  @Patch('/:productId')
  @HttpCode(HttpStatus.OK)
  async updateProduct(
    @Req() req: Request,
    @Param('productId') productId: string,
    @Body() body: UpdateProductDto,
  ) {
    const userId = req['user'].sub;
    if (!userId) throw new UnauthorizedException('UserId not provided');

    const product = await this.updateProductUseCase.execute(
      productId,
      userId,
      body.name,
      body.price,
      body.type,
    );

    return { message: 'Product updated successfully', data: product };
  }

  @Delete('/:productId')
  @HttpCode(HttpStatus.OK)
  async deleteProduct(
    @Req() req: Request,
    @Param('productId') productId: string,
  ) {
    const userId = req['user'].sub;
    if (!userId) throw new UnauthorizedException('UserId not provided');

    await this.deleteProductUseCase.execute(userId, productId);

    return { message: 'Product deleted successfully' };
  }
}
