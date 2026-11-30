import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { OrderPort, OrderStatus } from 'src/order/domain/ports/order.port';

@Injectable()
export class UpdateOrderUseCase {
  constructor(private readonly orderPort: OrderPort) {}

  async execute(orderId: string, status: OrderStatus) {
    const order = await this.orderPort.updateOrder(orderId, status);

    if (!order) throw new InternalServerErrorException('Error creating order');

    return order;
  }
}
