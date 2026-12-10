import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { AuthPort } from 'src/auth/domain/ports/auth.port';
import { KitchenPort } from 'src/kitchen/domain/ports/kitchen.port';
import { OrderPort, OrderStatus } from 'src/order/domain/ports/order.port';

@Injectable()
export class UpdateOrderUseCase {
  constructor(
    private readonly orderPort: OrderPort,
    private readonly kitchenPort: KitchenPort,
    private readonly authPort: AuthPort,
  ) {}

  async execute(orderId: string, status: OrderStatus, userId: string) {
    const user = await this.authPort.findUserById(userId);

    if (!user || user.role !== 'admin') {
      throw new ForbiddenException('You are not authorized to retrive orders');
    }
    const order = await this.orderPort.updateOrder(orderId, status);

    if (!order) throw new InternalServerErrorException('Error creating order');

    const orders = await this.orderPort.findAllOrders();

    await this.kitchenPort.updateOrders(orders);

    return order;
  }
}
