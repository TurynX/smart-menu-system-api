import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { KitchenPort } from 'src/kitchen/domain/ports/kitchen.port';
import { OrderPort, OrderStatus } from 'src/order/domain/ports/order.port';

@Injectable()
export class UpdateOrderUseCase {
  constructor(
    private readonly orderPort: OrderPort,
    private readonly kitchenPort: KitchenPort,
  ) {}

  async execute(orderId: string, status: OrderStatus) {
    const order = await this.orderPort.updateOrder(orderId, status);

    if (!order) throw new InternalServerErrorException('Error creating order');

    const orders = await this.orderPort.findAllOrders();

    await this.kitchenPort.updateOrders(orders);

    return order;
  }
}
