import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from 'src/auth/infrastructure/guards/auth.guard';
import { CreateOrderUseCase } from 'src/order/application/use-cases/create-order.use-case';
import { CreateOrderDto, UpdateOrderDto } from '../dtos/order.dto';
import { FindAllOrdersUseCase } from 'src/order/application/use-cases/find-all-orders.use-case';
import { UpdateOrderUseCase } from 'src/order/application/use-cases/update-order.use-case';

@UseGuards(AuthGuard)
@Controller('order')
export class OrderController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly findAllOrdersUseCase: FindAllOrdersUseCase,
    private readonly updateOrderUseCase: UpdateOrderUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Req() req: Request, @Body() body: CreateOrderDto) {
    const { sessionId, products } = body;
    const userId = req['user'].sub;
    const order = await this.createOrderUseCase.execute(
      sessionId,
      userId,
      products,
    );

    return { message: 'Order created successfully', data: order };
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAllOrder(@Req() req: Request) {
    const payload = req['user'];
    if (payload.role !== 'admin') {
      throw new ForbiddenException('You are not authorized');
    }
    const order = await this.findAllOrdersUseCase.execute();

    return { message: 'Orders retrieved successfully', data: order };
  }

  @Patch(':orderId')
  @HttpCode(HttpStatus.CREATED)
  async updateOrder(
    @Req() req: Request,
    @Param('orderId') orderId: string,
    @Body() body: UpdateOrderDto,
  ) {
    const user = req['user'];
    if (user.role !== 'admin') {
      throw new ForbiddenException('You are not authorized');
    }

    const order = await this.updateOrderUseCase.execute(orderId, body.status);

    return { message: 'Order updated successfully', data: order };
  }
}
