import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { OrderPort } from 'src/order/domain/ports/order.port';

@Injectable()
export class CreateOrderUseCase {
  constructor(private readonly orderPort: OrderPort) {}

  async execute(
    sessionId: string,
    userId: string,
    products: [string, number][],
  ) {
    const order = await this.orderPort.createOrder(userId, sessionId, products);

    if (!order) throw new InternalServerErrorException('Error creating order');

    return order;
  }
}
